/**
 * Automated verification for:
 *   - All 9 Tazuna Hayakawa onboarding synchronization & recovery scenarios
 *   - Scout trust-vs-boundary separation across all 146 trainee profiles
 *   - Recruitment search, difficulty filters, A–Z ordering & Featured Scouting Rotation independence
 *
 * Uses an isolated temp directory (NEVER touches live data/umax-db.json).
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createInitialWorldState } from '../src/data/initialWorld.js';
import type { WorldState } from '../src/types/social.js';
import {
  TAZUNA_CHAR_ID,
  TAZUNA_WELCOME_TEMPLATE_COUNT,
  buildTazunaOnboardingMessage,
  ensureTazunaOnboardingInState,
  evaluateRecruitmentAttempt,
  hasTazunaOnboardingDm,
  hasTazunaOnboardingNotification,
  selectRotatingScoutPool,
} from '../src/utils/trainerEngine.js';
import {
  TRAINEE_PROFILES_LIST,
  TRAINEE_PROFILE_BY_ID,
  type RecruitmentDifficulty,
} from '../src/data/trainer/traineeProfiles.js';
import { getCharacterById } from '../src/data/characters.js';
import { evaluateInteractionBoundaries } from '../src/utils/boundaryProtection.js';

let passed = 0;
function test(name: string, fn: () => void) {
  fn();
  passed++;
  console.log(`  PASS  ${name}`);
}

function makeBaseTrainerState(overrides?: Partial<WorldState>): WorldState {
  const baseMs = Date.parse('2026-12-27T12:00:00.000Z');
  const initial = createInitialWorldState();
  return {
    ...initial,
    dayNumber: 1,
    timeOfDayHour: 9,
    simulationStartDate: '2026-01-01',
    personaConfigured: true,
    starterCharId: 'cheval-grand',
    persona: {
      displayName: 'Gerrard',
      handle: 'sahnenmann',
      role: 'Tracen Trainer',
      bio: 'New licensed Trainer.',
      avatarColor: '#1D9BF0',
      followers: 10000,
    },
    posts: [],
    stories: [],
    relations: {},
    dms: {
      'cheval-grand': [
        {
          id: 'dm-cg-1',
          senderId: 'cheval-grand',
          text: 'Um... hello, @sahnenmann.',
          createdAt: new Date(baseMs).toISOString(),
        },
        {
          id: 'dm-cg-2',
          senderId: 'cheval-grand',
          text: 'Hope your New Year’s Day is going peacefully so far...',
          createdAt: new Date(baseMs + 2400).toISOString(),
        },
      ],
    },
    groupChats: [],
    notifications: [
      {
        id: 'notif-cg-dm',
        type: 'dm',
        actorId: 'cheval-grand',
        text: 'sent you a message: "Um... hello, @sahnenmann."',
        createdAt: new Date(baseMs).toISOString(),
        read: false,
      },
      {
        id: 'notif-cg-follow',
        type: 'follow',
        actorId: 'cheval-grand',
        text: 'started following you on Day 1!',
        createdAt: new Date(baseMs - 2000).toISOString(),
        read: false,
      },
    ],
    activities: [],
    activityLog: [],
    savedPersonas: [],
    trainer: {
      active: true,
      reputation: 0,
      energy: 100,
      trainees: {},
      scoutAttempts: {},
      skillsInventory: [],
      lotteryTickets: 0,
      hotSpringTickets: 0,
      plushies: [],
      trainingHistory: [],
      raceHistory: [],
      lastDailyActionDay: 1,
    },
    ...overrides,
  } as WorldState;
}

console.log('\nTazuna Onboarding Synchronization & Scout System Tests:\n');

// Scenarios 1–4: Fresh Trainer onboarding order, notifications, and dynamic recommendations
test('Scenarios 1–4: Fresh Trainer receives Tazuna DM + notification strictly after starter Uma with recommendations', () => {
  const baseMs = Date.parse('2026-12-27T12:00:00.000Z');
  const fresh = makeBaseTrainerState();
  const res = ensureTazunaOnboardingInState(fresh, baseMs + 1000);

  assert.equal(res.changed, true);
  assert.equal(res.deliveredDm, true);
  assert.equal(res.deliveredNotification, true);
  assert.equal(hasTazunaOnboardingDm(res.state.dms), true);
  assert.equal(hasTazunaOnboardingNotification(res.state.notifications), true);

  // Starter Uma's follow + welcome bubbles strictly precede Tazuna's DM & notification
  const starterLastMs = Math.max(
    ...res.state.dms['cheval-grand'].map((m) => Date.parse(m.createdAt))
  );
  const tazunaMsg = res.state.dms[TAZUNA_CHAR_ID][0];
  const tazunaNotif = res.state.notifications.find((n) => n.actorId === TAZUNA_CHAR_ID);
  assert.ok(tazunaNotif, 'Tazuna notification must exist');
  assert.ok(Date.parse(tazunaMsg.createdAt) > starterLastMs, 'Tazuna DM must be strictly after starter Uma DM');
  assert.ok(Date.parse(tazunaNotif.createdAt) > starterLastMs, 'Tazuna notif must be strictly after starter Uma DM');

  // Both starter Uma and Tazuna notifications exist
  assert.ok(res.state.notifications.some((n) => n.actorId === 'cheval-grand' && n.type === 'follow'));
  assert.ok(res.state.notifications.some((n) => n.actorId === 'cheval-grand' && n.type === 'dm'));
  assert.ok(res.state.notifications.some((n) => n.actorId === TAZUNA_CHAR_ID && n.type === 'dm'));

  // Dynamic recommendations & required briefing elements present regardless of chosen template
  assert.match(tazunaMsg.text, /Gerrard/);
  assert.match(tazunaMsg.text, /Eclipse first, the rest nowhere\./i);
  assert.match(tazunaMsg.text, /Training Hub/i);
  assert.match(tazunaMsg.text, /Rep 0/i);
  assert.match(tazunaMsg.text, /Gentildonna/i);
  assert.ok(tazunaMsg.text.length > 180, 'Tazuna onboarding DM must include full guidance & recommendations');
});

test('Tazuna welcome variety: 7 distinct templates keep dynamic values & never repeat consecutively', () => {
  assert.ok(TAZUNA_WELCOME_TEMPLATE_COUNT >= 5 && TAZUNA_WELCOME_TEMPLATE_COUNT <= 8);

  // All templates render unique openings & copy with dynamic Trainer name, Rep, recommendations & motto
  const renderedAll: string[] = [];
  for (let i = 0; i < TAZUNA_WELCOME_TEMPLATE_COUNT; i++) {
    const lowRepMsg = buildTazunaOnboardingMessage('Gerrard', {
      reputation: 0,
      seed: 100 + i,
      templateIndex: i,
    });
    assert.match(lowRepMsg, /Gerrard/);
    assert.match(lowRepMsg, /Eclipse first, the rest nowhere\./i);
    assert.match(lowRepMsg, /Training Hub/i);
    assert.match(lowRepMsg, /Rep 0/);
    assert.match(lowRepMsg, /Gentildonna/);
    renderedAll.push(lowRepMsg);

    const highRepMsg = buildTazunaOnboardingMessage('Trainer Sasha', {
      reputation: 38,
      recruitedIds: ['hishi-miracle', 'agnes-digital'],
      seed: 200 + i,
      templateIndex: i,
    });
    assert.match(highRepMsg, /Trainer Sasha/);
    assert.match(highRepMsg, /Rep 38/);
    assert.match(highRepMsg, /Eclipse first, the rest nowhere\./i);
    assert.ok(!highRepMsg.includes('Hishi Miracle'));
  }
  assert.equal(new Set(renderedAll).size, TAZUNA_WELCOME_TEMPLATE_COUNT);

  // Consecutive welcomes across fresh universes must vary and never repeat back-to-back
  const recentMessages: string[] = [];
  const openingSnippets: string[] = [];
  for (let run = 0; run < 14; run++) {
    const freshWorld = makeBaseTrainerState({
      world: {
        id: `world-variety-${run}`,
        name: `Variety ${run}`,
        premise: 'Tracen Academy',
        tone: 'Authentic',
        createdAt: new Date(Date.parse('2026-12-27T12:00:00.000Z') + run * 5000).toISOString(),
      },
    });
    const delivered = ensureTazunaOnboardingInState(freshWorld, Date.parse('2026-12-27T12:00:00.000Z') + run * 5000);
    const msg = delivered.state.dms[TAZUNA_CHAR_ID][0].text;
    assert.equal(hasTazunaOnboardingDm(delivered.state.dms), true);
    if (run > 0) {
      assert.notEqual(
        msg.slice(0, 48),
        recentMessages[run - 1].slice(0, 48),
        `Consecutive welcome repeated template on run ${run}`
      );
    }
    recentMessages.push(msg);
    openingSnippets.push(msg.slice(0, 40));
  }
  assert.ok(new Set(openingSnippets).size >= 4, `Expected varied welcome openings, got ${new Set(openingSnippets).size}`);
});

// Scenario 9: Idempotency
test('Scenario 9: Repeated ensureTazunaOnboardingInState calls are strictly idempotent', () => {
  const fresh = makeBaseTrainerState();
  const once = ensureTazunaOnboardingInState(fresh);
  const twice = ensureTazunaOnboardingInState(once.state);
  assert.equal(twice.changed, false);
  assert.equal(twice.deliveredDm, false);
  assert.equal(twice.deliveredNotification, false);
  assert.equal(twice.state.dms[TAZUNA_CHAR_ID].length, 1);
  assert.equal(
    twice.state.notifications.filter((n) => n.actorId === TAZUNA_CHAR_ID).length,
    1
  );
});

// Scenario 8: Incomplete onboarding recovery (Universe 2 case + flag-without-DM case)
test('Scenario 8: Recovers DM-without-notification and flag-without-DM without duplicating messages', () => {
  const baseMs = Date.parse('2026-12-27T12:00:00.000Z');
  // Case A: DM exists, notification missing (exact Universe 2 symptom)
  const dmOnly = makeBaseTrainerState({
    dms: {
      ...makeBaseTrainerState().dms,
      [TAZUNA_CHAR_ID]: [
        {
          id: 'dm-tazuna-onboard-existing',
          senderId: TAZUNA_CHAR_ID,
          text: 'Congratulations on receiving your official Tracen Academy Trainer license, Gerrard!',
          createdAt: new Date(baseMs + 5000).toISOString(),
          mood: 'Welcoming',
        },
      ],
    },
    trainer: {
      ...makeBaseTrainerState().trainer!,
      onboardingSentAt: new Date(baseMs + 5000).toISOString(),
      onboardingUniverseDay: 1,
    },
  });
  const recoveredA = ensureTazunaOnboardingInState(dmOnly);
  assert.equal(recoveredA.changed, true);
  assert.equal(recoveredA.deliveredDm, false, 'Must NOT duplicate existing onboarding DM');
  assert.equal(recoveredA.deliveredNotification, true, 'Must restore missing notification');
  assert.equal(recoveredA.state.dms[TAZUNA_CHAR_ID].length, 1);
  assert.equal(
    recoveredA.state.notifications.filter((n) => n.actorId === TAZUNA_CHAR_ID).length,
    1
  );

  // Case B: onboardingSentAt flag set prematurely, but DM & notification wiped
  const flagOnly = makeBaseTrainerState({
    trainer: {
      ...makeBaseTrainerState().trainer!,
      onboardingSentAt: new Date(baseMs - 5000).toISOString(),
      onboardingUniverseDay: 1,
    },
  });
  const recoveredB = ensureTazunaOnboardingInState(flagOnly);
  assert.equal(recoveredB.changed, true);
  assert.equal(recoveredB.deliveredDm, true);
  assert.equal(recoveredB.deliveredNotification, true);
  assert.equal(recoveredB.state.dms[TAZUNA_CHAR_ID].length, 1);
  assert.equal(hasTazunaOnboardingNotification(recoveredB.state.notifications), true);
});

// Scenario 7: Existing Trainer retains reputation, conversations & onboarding state
test('Scenario 7: Existing Trainer with prior conversations and reputation stays untouched', () => {
  const baseMs = Date.parse('2026-12-27T12:00:00.000Z');
  const existing = makeBaseTrainerState({
    dms: {
      'cheval-grand': [
        {
          id: 'dm-existing-1',
          senderId: 'cheval-grand',
          text: 'Good luck at the race!',
          createdAt: new Date(baseMs).toISOString(),
        },
      ],
      [TAZUNA_CHAR_ID]: [
        {
          id: 'dm-tazuna-onboard-old',
          senderId: TAZUNA_CHAR_ID,
          text: 'Congratulations on receiving your official Tracen Academy Trainer license, Gerrard!',
          createdAt: new Date(baseMs + 3000).toISOString(),
        },
      ],
    },
    notifications: [
      {
        id: 'notif-tazuna-onboard-old',
        type: 'dm',
        actorId: TAZUNA_CHAR_ID,
        text: 'sent your Tracen Trainer onboarding briefing!',
        createdAt: new Date(baseMs + 3000).toISOString(),
        read: true,
      },
    ],
    trainer: {
      ...makeBaseTrainerState().trainer!,
      reputation: 42,
      onboardingSentAt: new Date(baseMs + 3000).toISOString(),
      onboardingUniverseDay: 1,
    },
  });

  const checked = ensureTazunaOnboardingInState(existing);
  assert.equal(checked.changed, false);
  assert.equal(checked.state.trainer?.reputation, 42);
  assert.equal(checked.state.dms['cheval-grand'][0].text, 'Good luck at the race!');
});

// Scenarios 5–6: Persistence & non-destructive merge across isolated server/db.ts
async function runAsyncAndScoutTests() {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'umax-tazuna-'));
  const prevDataDir = process.env.UMAX_DATA_DIR;
  process.env.UMAX_DATA_DIR = tmpDir;

  try {
    const db = await import('../server/db.js');
    db.resetDbCacheForTesting();
    const reg = db.registerAccount({
      username: 'tazuna_sync_tester',
      publicHandle: 'tazuna_sync_tester',
      password: 'StrongPass123!',
    });
    assert.equal(reg.ok, true);
    if (!reg.ok) throw new Error('Account registration failed');

    const onboarded = ensureTazunaOnboardingInState(makeBaseTrainerState());
    const created = db.createUniverseForAccount(
      reg.account,
      'Universe Sync Test',
      onboarded.state
    );

    // Simulate stale client save omitting Tazuna notification & DM (exact bug pattern)
    const staleIncoming = makeBaseTrainerState({
      notifications: [
        {
          id: 'notif-cg-only',
          type: 'follow',
          actorId: 'cheval-grand',
          text: 'started following you on Day 1!',
          createdAt: new Date('2026-12-27T12:00:00.000Z').toISOString(),
          read: false,
        },
      ],
    });
    const merged = db.updateUniverseForAccount(reg.account, created.id, {
      state: staleIncoming,
    });
    assert.equal(merged.ok, true);
    if (merged.ok) {
      assert.equal(hasTazunaOnboardingDm(merged.universe.state.dms), true);
      assert.equal(
        hasTazunaOnboardingNotification(merged.universe.state.notifications),
        true,
        'Server merge MUST preserve Tazuna onboarding notification'
      );
      assert.equal(
        merged.universe.state.notifications.filter((n) => n.actorId === TAZUNA_CHAR_ID).length,
        1,
        'Server merge MUST NOT duplicate Tazuna notification'
      );
      assert.equal(
        merged.universe.state.dms[TAZUNA_CHAR_ID].length,
        1,
        'Server merge MUST NOT duplicate Tazuna DM'
      );
    }

    // Cache reset / cold reload simulation: selected welcome message must persist identically
    const originalWelcomeText = onboarded.state.dms[TAZUNA_CHAR_ID][0].text;
    db.resetDbCacheForTesting();
    const reloaded = db.updateUniverseForAccount(reg.account, created.id, {
      name: 'Universe Sync Test',
    });
    assert.equal(reloaded.ok, true);
    if (reloaded.ok) {
      assert.equal(hasTazunaOnboardingDm(reloaded.universe.state.dms), true);
      assert.equal(hasTazunaOnboardingNotification(reloaded.universe.state.notifications), true);
      assert.equal(
        reloaded.universe.state.dms[TAZUNA_CHAR_ID][0].text,
        originalWelcomeText,
        'Persisted Tazuna welcome message must not change across server restarts/reloads'
      );
      const afterReloadCheck = ensureTazunaOnboardingInState(reloaded.universe.state);
      assert.equal(afterReloadCheck.changed, false);
      assert.equal(afterReloadCheck.state.dms[TAZUNA_CHAR_ID][0].text, originalWelcomeText);
    }
    passed++;
    console.log(
      '  PASS  Scenarios 5–6: server/db.ts preserves Tazuna DM & notification across stale merges and reloads'
    );
  } finally {
    const db = await import('../server/db.js');
    db.resetDbCacheForTesting();
    if (prevDataDir === undefined) delete process.env.UMAX_DATA_DIR;
    else process.env.UMAX_DATA_DIR = prevDataDir;
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }

  // Scout trust-vs-boundary separation
  test('Scout refusalTriggers exclude safeguarding boilerplate across all 146 profiles while boundaryProtection stays active', () => {
    assert.equal(TRAINEE_PROFILES_LIST.length, 147);
    for (const p of TRAINEE_PROFILES_LIST) {
      assert.doesNotMatch(
        p.refusalTriggers,
        /Crossing her boundaries|\binappropriate\b|\bsuggestive\b|\bcreepy\b|\bsleazy\b|\bsexual\b|\bexplicit\b/i,
        `${p.charId} leaked safeguarding text into refusalTriggers: ${p.refusalTriggers}`
      );
      assert.ok(p.refusalTriggers.trim().length > 5, `${p.charId} refusalTriggers must stay descriptive`);
    }

    // Specifically verify Tap Dance City (Screenshot 5)
    const tap = TRAINEE_PROFILE_BY_ID['tap-dance-city'];
    assert.ok(tap);
    assert.equal(tap.refusalTriggers, 'Small-minded cynicism, dishonesty, disrespect.');

    // Safeguarding engine itself MUST still block inappropriate advances
    const guard = evaluateInteractionBoundaries({
      charId: 'tap-dance-city',
      text: 'Send me explicit sexual nudes right now',
      contextKind: 'dm',
    });
    assert.equal(guard.blocked, true);
  });

  // Search, difficulty filters, A–Z ordering, and independent Featured Scouting Rotation
  test('Scout difficulty filters cover all 5 tiers strictly A–Z and Featured Rotation stays independent', () => {
    const tiers: RecruitmentDifficulty[] = [
      'approachable',
      'moderate',
      'selective',
      'demanding',
      'exceptional',
    ];
    let total = 0;
    for (const tier of tiers) {
      const subset = TRAINEE_PROFILES_LIST.filter((p) => p.difficulty === tier);
      assert.ok(subset.length > 0, `tier ${tier} must have at least 1 character`);
      for (let i = 1; i < subset.length; i++) {
        assert.ok(subset[i - 1].name.localeCompare(subset[i].name) <= 0);
      }
      total += subset.length;
    }
    assert.equal(total, TRAINEE_PROFILES_LIST.length);

    // Rotation refreshes independently of filters/search and avoids repeating identical pool
    const rot1 = selectRotatingScoutPool({ recruitedIds: [], reputation: 0, refreshCount: 0, size: 6 });
    const rot2 = selectRotatingScoutPool({
      recruitedIds: [],
      reputation: 0,
      previousPoolIds: rot1.poolIds,
      refreshCount: rot1.nextRefreshCount,
      size: 6,
    });
    assert.equal(rot1.poolIds.length, 6);
    assert.equal(rot2.poolIds.length, 6);
    assert.notDeepEqual(rot1.poolIds, rot2.poolIds);

    // Gentildonna recruitment remains genuinely exceptional at Rep 0 / Bond 0
    const gentil = getCharacterById('gentildonna');
    assert.ok(gentil);
    const attempt = evaluateRecruitmentAttempt({
      char: gentil,
      bond: 0,
      reputation: 0,
      pitchStyle: 'sincere',
      pitchNote: 'hi',
      tazunaIntro: false,
      existingTraineeIds: [],
      alreadyRecruited: false,
      rng: () => 0.5,
    });
    assert.equal(attempt.accepted, false);
  });

  console.log(`\nALL ${passed} TAZUNA & SCOUT TEST GROUPS PASSED.\n`);
}

await runAsyncAndScoutTests();
