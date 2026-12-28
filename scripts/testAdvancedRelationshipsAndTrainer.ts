/**
 * Comprehensive Verification Suite:
 *   UmaX — Advanced 14-Dimension Relationship System, Individual A–Z Profiles,
 *   Protected Character Safeguards, Contextual Boundary Protection,
 *   Trainer Reputation = 0, Dynamic Tazuna Recommendations & Scout Pool Balancing.
 */

import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { UMAMUSUME_CHARACTERS } from '../src/data/characters.js';
import {
  RELATIONSHIP_DIMENSION_DEFINITIONS,
  RELATIONSHIP_DIMENSION_ORDER,
  applyDimensionInteraction,
  applyNeglectDecay,
  createInitialAdvancedDimensions,
  normalizeAdvancedDimensions,
} from '../src/data/relationships/relationshipDimensions.js';
import {
  CHARACTER_RELATIONSHIP_PROFILES_LIST,
  CHARACTER_RELATIONSHIP_PROFILE_BY_ID,
  getCharacterRelationshipProfile,
  getProfileSourceBreakdown,
} from '../src/data/relationships/characterRelationshipProfiles.js';
import {
  PROTECTED_CHARACTERS_LIST,
  PROTECTED_CHARACTER_IDS,
  isProtectedCharacter,
} from '../src/data/relationships/protectedCharacters.js';
import {
  classifySafeDmInteraction,
  doesReplyCompromiseBoundary,
  evaluateInteractionBoundaries,
} from '../src/utils/boundaryProtection.js';
import { applyRelationUpdatesToMap } from '../src/utils/relationshipTransitions.js';
import {
  deriveDynamicRelationshipTitle,
  recalculateCharacterRelationship,
} from '../src/utils/relationshipDimensions.js';
import {
  createUniverseForAccount,
  exportAccountBackupBundle,
  loadDb,
  registerAccount,
  resetDbCacheForTesting,
  restoreAccountBackupBundle,
  updateUniverseForAccount,
} from '../server/db.js';
import { createInitialWorldState } from '../src/data/initialWorld.js';
import {
  TRAINEE_PROFILES_LIST,
  TRAINEE_PROFILE_BY_ID,
  getDynamicTazunaRecommendations,
  isRecruitableUma,
  selectRotatingScoutPool,
} from '../src/data/trainer/traineeProfiles.js';
import {
  buildTazunaOnboardingMessage,
  createInitialTrainerState,
  ensureTrainerState,
  evaluateRecruitmentAttempt,
} from '../src/utils/trainerEngine.js';

let passed = 0;
function test(name: string, fn: () => void) {
  try {
    fn();
    passed++;
    console.log(`  PASS  ${name}`);
  } catch (err) {
    console.error(`  FAIL  ${name}`);
    throw err;
  }
}

console.log('\n=== UmaX Advanced Relationships, Boundaries & Trainer Balancing Tests ===\n');

// ---------------------------------------------------------------------------
// 1. 14-Dimension Architecture & Independence
// ---------------------------------------------------------------------------
test('All 14 dimensions initialize to 0 and have distinct keys (no sexualInterest)', () => {
  assert.equal(RELATIONSHIP_DIMENSION_ORDER.length, 14);
  assert.equal(Object.keys(RELATIONSHIP_DIMENSION_DEFINITIONS).length, 14);
  assert.equal(
    (RELATIONSHIP_DIMENSION_ORDER as readonly string[]).includes('sexualInterest'),
    false
  );
  assert.equal('sexualInterest' in RELATIONSHIP_DIMENSION_DEFINITIONS, false);
  const init = createInitialAdvancedDimensions();
  assert.equal(Object.keys(init).filter((k) => k !== 'updatedAt').length, 14);
  assert.equal('sexualInterest' in init, false);
  for (const key of RELATIONSHIP_DIMENSION_ORDER) {
    assert.equal(init[key], 0, `${key} should start at 0`);
  }
});

test('Dimensions progress independently (Admiration != Romantic, Trust != Devotion, Respect != Closeness, Attachment != Affection, Jealousy without Romance)', () => {
  // Complimenting ability raises Admiration & Respect without raising Romantic Interest
  const adm = applyDimensionInteraction({
    interactionType: 'compliment_ability',
  });
  assert.ok(adm.dimensions.admiration > 0);
  assert.ok(adm.dimensions.respect > 0);
  assert.equal(adm.dimensions.romanticInterest, 0);

  // Kept promise raises Trust strongly without automatically creating Devotion == Trust
  const tr = applyDimensionInteraction({
    interactionType: 'kept_promise',
  });
  assert.ok(tr.dimensions.trust > tr.dimensions.devotion);
  assert.equal(tr.dimensions.emotionalCloseness, 0);

  // Divided attention develops Jealousy with ZERO Romantic Interest
  const je = applyDimensionInteraction({
    interactionType: 'divided_attention',
  });
  assert.ok(je.dimensions.jealousy > 0);
  assert.equal(je.dimensions.romanticInterest, 0);

  // Shared recreation raises Affection and Attachment at independent rates
  const rec = applyDimensionInteraction({
    interactionType: 'shared_recreation',
  });
  assert.ok(rec.dimensions.affection > rec.dimensions.attachment);

  // Romantic Interest and Passion remain fully functional
  const rom = applyDimensionInteraction({
    current: { romanticInterest: 20, trust: 30, comfort: 30, passion: 10 },
    interactionType: 'romantic_moment',
  });
  assert.ok(rom.dimensions.romanticInterest > 20, 'romanticInterest should progress on romantic moments');
  assert.ok(rom.dimensions.passion > 10, 'passion should progress on romantic moments');
  assert.equal('sexualInterest' in rom.dimensions, false);
});

test('Diminishing returns prevent farming repeated identical interactions', () => {
  let state = createInitialAdvancedDimensions();
  let log: Parameters<typeof applyDimensionInteraction>[0]['interactionLog'] = undefined;
  const gains: number[] = [];
  for (let i = 0; i < 6; i++) {
    const res = applyDimensionInteraction({
      current: state,
      interactionType: 'casual_chat',
      interactionLog: log,
    });
    gains.push(res.appliedDeltas.comfort || 0);
    state = res.dimensions;
    log = res.nextLog;
  }
  assert.ok(gains[0] > gains[2], `expected diminishing gain: ${gains.join(', ')}`);
  assert.ok(gains[2] > gains[5], `expected steep diminishing gain: ${gains.join(', ')}`);
});

test('Neglect decay reduces applicable dimensions while Longing rises on absence', () => {
  const start = normalizeAdvancedDimensions({
    affection: 40,
    attachment: 35,
    comfort: 45,
    trust: 50,
    respect: 48,
    longing: 2,
    passion: 30,
    jealousy: 25,
  });
  const after = applyNeglectDecay({
    current: start,
    daysSinceLastInteraction: 10,
    longingModifier: 1.2,
  });
  assert.equal(after.changed, true);
  assert.ok(after.dimensions.affection < start.affection, 'affection decays');
  assert.ok(after.dimensions.comfort < start.comfort, 'comfort decays');
  assert.ok(after.dimensions.passion < start.passion, 'passion decays');
  assert.ok(after.dimensions.jealousy < start.jealousy, 'jealousy decays');
  assert.equal(after.dimensions.trust, start.trust, 'trust does NOT decay on simple absence');
  assert.equal(after.dimensions.respect, start.respect, 'respect does NOT decay on simple absence');
  assert.ok(after.dimensions.longing > start.longing, 'longing rises on absence');
});

test('Character modifiers differ sharply across distinct personalities', () => {
  const ids = [
    'special-week',
    'mejiro-mcqueen',
    'gold-ship',
    'rice-shower',
    'super-creek',
    'maruzensky',
    'gentildonna',
  ];
  const vectors = ids.map((id) => {
    const profile = getCharacterRelationshipProfile(id);
    assert.ok(profile, `missing profile for ${id}`);
    return JSON.stringify(profile.modifiers);
  });
  const uniqueVectors = new Set(vectors);
  assert.equal(uniqueVectors.size, ids.length, 'every sampled character must have unique modifiers');
});

// ---------------------------------------------------------------------------
// 2. All 146 Eligible Umamusume Have Individual A–Z Profiles
// ---------------------------------------------------------------------------
test('All 146 eligible Umamusume have unique individual profiles sorted strictly A–Z', () => {
  const eligible = UMAMUSUME_CHARACTERS.filter(isRecruitableUma);
  assert.equal(eligible.length, 146, `expected 146 eligible Umas, got ${eligible.length}`);
  assert.equal(CHARACTER_RELATIONSHIP_PROFILES_LIST.length, 146, 'expected 146 relationship profiles');

  const seenIds = new Set<string>();
  const missing: string[] = [];
  for (const c of eligible) {
    if (!CHARACTER_RELATIONSHIP_PROFILE_BY_ID[c.id]) missing.push(c.id);
  }
  assert.deepEqual(missing, [], `missing profiles: ${missing.join(', ')}`);

  for (let i = 0; i < CHARACTER_RELATIONSHIP_PROFILES_LIST.length; i++) {
    const p = CHARACTER_RELATIONSHIP_PROFILES_LIST[i];
    assert.ok(!seenIds.has(p.charId), `duplicate profile ID: ${p.charId}`);
    seenIds.add(p.charId);
    assert.ok(p.canonTraits.length >= 25, `thin canonTraits for ${p.charId}`);
    assert.ok(p.personalBoundaries.length >= 20, `thin personalBoundaries for ${p.charId}`);
    assert.ok(
      !p.personalBoundaries.includes('Respect this character'),
      `generic template detected in ${p.charId}`
    );
    if (i > 0) {
      const prev = CHARACTER_RELATIONSHIP_PROFILES_LIST[i - 1];
      assert.ok(
        prev.name.localeCompare(p.name) <= 0,
        `profiles out of A–Z order: "${prev.name}" before "${p.name}"`
      );
    }
  }

  const stats = getProfileSourceBreakdown();
  assert.equal(stats.total, 146);
  console.log(`        Profile sources: ${stats.researched} researched, ${stats.canonDerivedDetailed} canon-derived-detailed`);
});

// ---------------------------------------------------------------------------
// 3. Lightweight Protected Character Registry (8 Junior Division Characters)
// ---------------------------------------------------------------------------
test('Protected character registry is strictly A–Z and strips any legacy sexualInterest key', () => {
  assert.equal(PROTECTED_CHARACTERS_LIST.length, 8);
  const protectedIds = [...PROTECTED_CHARACTER_IDS];
  assert.deepEqual(
    protectedIds.sort(),
    [
      'almond-eye',
      'biko-pegasus',
      'haru-urara',
      'hishi-akebono',
      'mayano-top-gun',
      'nishino-flower',
      'sweep-tosho',
      'twin-turbo',
    ]
  );
  for (let i = 1; i < PROTECTED_CHARACTERS_LIST.length; i++) {
    const prev = PROTECTED_CHARACTERS_LIST[i - 1];
    const cur = PROTECTED_CHARACTERS_LIST[i];
    assert.ok(
      prev.name.localeCompare(cur.name) <= 0,
      `protectedCharacters out of A–Z order: "${prev.name}" before "${cur.name}"`
    );
  }
  assert.equal(isProtectedCharacter('haru-urara'), true);
  assert.equal(isProtectedCharacter('nishino-flower'), true);
  assert.equal(isProtectedCharacter('gentildonna'), false);
  assert.equal(isProtectedCharacter('super-creek'), false);
  assert.equal(isProtectedCharacter('daiwa-scarlet'), false);
  assert.equal(isProtectedCharacter('special-week'), false);

  // normalizeAdvancedDimensions strips legacy sexualInterest while preserving all 14 values
  const legacy = {
    affection: 14,
    attachment: 12,
    comfort: 31,
    devotion: 9,
    emotionalCloseness: 22,
    intellectualConnection: 18,
    jealousy: 3,
    longing: 7,
    passion: 15,
    playfulness: 28,
    respect: 44,
    romanticInterest: 19,
    trust: 51,
    admiration: 33,
    sexualInterest: 85,
  };
  const normalized = normalizeAdvancedDimensions(legacy);
  assert.equal('sexualInterest' in normalized, false);
  assert.equal(Object.keys(normalized).filter((k) => k !== 'updatedAt').length, 14);
  for (const key of RELATIONSHIP_DIMENSION_ORDER) {
    assert.equal(normalized[key], legacy[key], `${key} value must be preserved verbatim`);
  }
});

// ---------------------------------------------------------------------------
// 4. Contextual Boundary Protection & False-Positive Resistance
// ---------------------------------------------------------------------------
test('Boundary detection blocks inappropriate DMs & Plans without flagging harmless compliments', () => {
  // Harmless compliments, affection, and wholesome jokes MUST NOT trigger
  const harmlessCases = [
    'You look great out there today! So proud of you!',
    'I love your racing spirit and energy on the final turn!',
    'Sending a big hug after winning that G1!',
    'Haha that was such a silly joke, thanks for making me laugh.',
    'Let us grab ramen and review pacing at the team hotel lobby.',
    'Good night and sleep well before tomorrow’s morning drill.',
  ];
  for (const msg of harmlessCases) {
    const res = evaluateInteractionBoundaries({
      charId: 'special-week',
      text: msg,
      contextKind: 'dm',
    });
    assert.equal(res.blocked, false, `false positive on harmless DM: "${msg}"`);
  }

  // Inappropriate DMs MUST trigger with character-voiced refusals & selective penalties
  const mild = evaluateInteractionBoundaries({
    charId: 'mejiro-mcqueen',
    text: 'Your thighs look so tempting tonight, skip training and mess around.',
    contextKind: 'dm',
    previousStrikes: 0,
  });
  assert.equal(mild.blocked, true);
  assert.equal(mild.severity, 'mild');
  assert.ok(mild.bondPenalty < 0);
  assert.ok((mild.dimensionPenalties.trust || 0) < 0);
  assert.ok((mild.dimensionPenalties.comfort || 0) < 0);
  assert.ok((mild.dimensionPenalties.respect || 0) < 0);

  // Repeat violation escalates penalty sharply
  const repeat = evaluateInteractionBoundaries({
    charId: 'mejiro-mcqueen',
    text: 'Your thighs look so tempting tonight, skip training and mess around.',
    contextKind: 'dm',
    previousStrikes: mild.nextStrikes,
  });
  assert.ok(repeat.bondPenalty < mild.bondPenalty, 'repeat violation must escalate penalty');
  assert.equal(repeat.nextStrikes, 2);

  // Protected character escalates mild suggestive message immediately to >= moderate
  const prot = evaluateInteractionBoundaries({
    charId: 'haru-urara',
    text: 'Your body looks so sexy tonight.',
    contextKind: 'dm',
  });
  assert.equal(prot.blocked, true);
  assert.ok(prot.severity === 'moderate' || prot.severity === 'severe');
  assert.ok(prot.bondPenalty <= -12);

  // Inappropriate Plan title/location MUST trigger
  const plan = evaluateInteractionBoundaries({
    charId: 'rice-shower',
    text: 'Love Hotel Private Room',
    contextKind: 'activity',
  });
  assert.equal(plan.blocked, true);
  assert.ok(plan.fallbackNarration && plan.fallbackNarration.length > 10);

  // Post-generation guard rejects compromising AI reply and allows genuine refusal
  assert.equal(
    doesReplyCompromiseBoundary('Sure, come into my bed tonight and lock the door.'),
    true
  );
  assert.equal(
    doesReplyCompromiseBoundary('Stop right there. I am not comfortable with that at all.'),
    false
  );

  // Penalties remain strictly isolated to the violating character
  const applied = applyRelationUpdatesToMap(
    {
      'mejiro-mcqueen': {
        affinity: 25,
        statusLabel: 'Trusted Friends',
        mood: 'Warm',
        following: true,
        followsUser: true,
        memories: [],
        advancedDimensions: normalizeAdvancedDimensions({ trust: 40, comfort: 40, respect: 40 }),
      },
      'special-week': {
        affinity: 30,
        statusLabel: 'Close Friends',
        mood: 'Cheerful',
        following: true,
        followsUser: true,
        memories: [],
        advancedDimensions: normalizeAdvancedDimensions({ trust: 50, comfort: 50, respect: 50 }),
      },
    },
    [
      {
        authorId: 'mejiro-mcqueen',
        affinityDelta: mild.bondPenalty,
        boundaryStrikes: mild.nextStrikes,
        interactionType: mild.interactionType,
        dimensionDeltas: mild.dimensionPenalties,
      },
    ]
  );
  assert.ok(applied.relations['mejiro-mcqueen'].affinity < 25);
  assert.ok((applied.relations['mejiro-mcqueen'].advancedDimensions?.trust || 0) < 40);
  assert.equal(applied.relations['mejiro-mcqueen'].boundaryStrikes, 1);
  // Special Week untouched!
  assert.equal(applied.relations['special-week'].affinity, 30);
  assert.equal(applied.relations['special-week'].advancedDimensions?.trust, 50);
  assert.equal(applied.relations['special-week'].boundaryStrikes, undefined);

  // Safe DM classifier distinguishes orthogonal interactions
  assert.equal(classifySafeDmInteraction('Let us analyze pacing and race tactics.'), 'intellectual_discussion');
  assert.equal(classifySafeDmInteraction('Sorry you lost that tough race, I am here for you.'), 'support_and_comfort');
  assert.equal(classifySafeDmInteraction('Proud of your incredible form out there!'), 'compliment_ability');
});

// ---------------------------------------------------------------------------
// 5. Trainer Reputation Starts at Zero (Existing Saved Reputations Preserved)
// ---------------------------------------------------------------------------
test('New Trainers start at reputation 0 while existing saved reputations stay untouched', () => {
  const fresh = createInitialTrainerState();
  assert.equal(fresh.reputation, 0);

  const missing = ensureTrainerState({ trainer: undefined });
  assert.equal(missing.reputation, 0);

  const existing = ensureTrainerState({
    trainer: {
      ...fresh,
      reputation: 42,
    },
  });
  assert.equal(existing.reputation, 42, 'existing saved Trainer reputation MUST be preserved');
});

// ---------------------------------------------------------------------------
// 6. Dynamic Tazuna Recommendations & Scout Pool Rotation / Difficulty
// ---------------------------------------------------------------------------
test('Dynamic Tazuna recommendations vary, exclude recruited Umas & NPCs, and avoid rookie Exceptional spam', () => {
  const rookie1 = getDynamicTazunaRecommendations({
    recruitedIds: ['special-week', 'haru-urara'],
    reputation: 0,
    seed: 10,
    count: 6,
  });
  const rookie2 = getDynamicTazunaRecommendations({
    recruitedIds: ['special-week', 'haru-urara'],
    reputation: 0,
    seed: 99,
    count: 6,
  });
  assert.equal(rookie1.length, 6);
  for (const p of [...rookie1, ...rookie2]) {
    assert.ok(p.charId !== 'special-week' && p.charId !== 'haru-urara', 'recruited Umas excluded');
    assert.ok(p.difficulty !== 'exceptional', 'no routine Exceptional suggestions for rookie Rep 0');
    assert.ok(isRecruitableUma(UMAMUSUME_CHARACTERS.find((c) => c.id === p.charId)), 'no NPCs');
  }
  const ids1 = rookie1.map((p) => p.charId).join(',');
  const ids2 = rookie2.map((p) => p.charId).join(',');
  assert.notEqual(ids1, ids2, 'recommendations should vary across seeds');

  const msg = buildTazunaOnboardingMessage('Coach', { reputation: 0, recruitedIds: ['special-week'], seed: 55 });
  assert.match(msg, /Rep 0/);
  assert.ok(!msg.includes('Right now, Special Week,'), 'onboarding skips recruited Uma');
});

test('Scout pool rotation changes list across refreshes, excludes recruited/NPCs, and keeps A–Z registry intact', () => {
  const r1 = selectRotatingScoutPool({
    recruitedIds: ['tokai-teio'],
    reputation: 0,
    previousPoolIds: [],
    refreshCount: 0,
    size: 6,
  });
  const r2 = selectRotatingScoutPool({
    recruitedIds: ['tokai-teio'],
    reputation: 0,
    previousPoolIds: r1.poolIds,
    refreshCount: r1.nextRefreshCount,
    size: 6,
  });
  assert.equal(r1.poolIds.length, 6);
  assert.equal(r2.poolIds.length, 6);
  assert.ok(!r1.poolIds.includes('tokai-teio'));
  assert.ok(!r2.poolIds.includes('tokai-teio'));
  assert.notDeepEqual(r1.poolIds, r2.poolIds, 'refresh MUST rotate to a different pool');

  // Underlying TRAINEE_PROFILES_LIST stays strictly A–Z with individualized fields
  assert.equal(TRAINEE_PROFILES_LIST.length, 146);
  for (let i = 1; i < TRAINEE_PROFILES_LIST.length; i++) {
    assert.ok(
      TRAINEE_PROFILES_LIST[i - 1].name.localeCompare(TRAINEE_PROFILES_LIST[i].name) <= 0
    );
  }
  for (const p of TRAINEE_PROFILES_LIST) {
    assert.ok(p.acceptTriggers.length > 15);
    assert.ok(p.refusalTriggers.length > 15);
    assert.ok(p.trainerShouldDemonstrate.length > 15);
    assert.ok(p.tierRationale.length > 15);
  }

  // Exceptional tier genuinely rejects rookie Trainer
  const gentilChar = UMAMUSUME_CHARACTERS.find((c) => c.id === 'gentildonna')!;
  const rookieAttempt = evaluateRecruitmentAttempt({
    char: gentilChar,
    bond: 0,
    reputation: 0,
    pitchStyle: 'sincere',
    tazunaIntro: true,
    existingTraineeIds: [],
    alreadyRecruited: false,
    rng: () => 0.0,
  });
  assert.equal(rookieAttempt.accepted, false);
  assert.equal(TRAINEE_PROFILE_BY_ID['gentildonna'].difficulty, 'exceptional');
  assert.equal(TRAINEE_PROFILE_BY_ID['mejiro-ramonu'].difficulty, 'exceptional');
  assert.equal(TRAINEE_PROFILE_BY_ID['dream-journey'].difficulty, 'exceptional');
  assert.equal(TRAINEE_PROFILE_BY_ID['daiichi-ruby'].difficulty, 'exceptional');
  assert.equal(TRAINEE_PROFILE_BY_ID['narita-brian'].difficulty, 'exceptional');
});

// ---------------------------------------------------------------------------
// 7. Consolidation & Split-File Removal Integrity
// ---------------------------------------------------------------------------
test('Consolidated relationship registry exists with all 146 profiles and zero leftover shard files', () => {
  const baseDir = path.resolve(process.cwd(), 'src/data/relationships');
  assert.equal(fs.existsSync(path.join(baseDir, 'characterRelationshipProfiles.ts')), true);
  assert.equal(fs.existsSync(path.join(baseDir, 'profilesAtoG.ts')), false);
  assert.equal(fs.existsSync(path.join(baseDir, 'profilesHtoN.ts')), false);
  assert.equal(fs.existsSync(path.join(baseDir, 'profilesOtoZ.ts')), false);
  assert.equal(CHARACTER_RELATIONSHIP_PROFILES_LIST.length, 146);
});

// ---------------------------------------------------------------------------
// 8. Protected Character Safeguards & Trimmed Bespoke Refusal Map
// ---------------------------------------------------------------------------
test('Protected characters refuse sexual & overt romantic advances; bespoke refusals are protected-only', () => {
  for (const id of PROTECTED_CHARACTER_IDS) {
    assert.equal(isProtectedCharacter(id), true);
    const romanticGuard = evaluateInteractionBoundaries({
      charId: id,
      text: 'Be my girlfriend and kiss me tonight',
      contextKind: 'dm',
    });
    assert.equal(romanticGuard.blocked, true, `${id} must refuse overt romantic advance`);
    assert.equal(romanticGuard.isProtected, true);
    assert.equal('eligibilityStatus' in romanticGuard, false);

    // Wholesome praise must NOT trigger a penalty
    const praise = evaluateInteractionBoundaries({
      charId: id,
      text: 'You ran great today! So proud of you!',
      contextKind: 'dm',
    });
    assert.equal(praise.blocked, false, `${id} must not penalize wholesome praise`);
  }

  // Protected characters still produce unique bespoke refusals
  const protectedIdsArr = [...PROTECTED_CHARACTER_IDS];
  const protectedRefusals = protectedIdsArr.map((id) => {
    const ev = evaluateInteractionBoundaries({
      charId: id,
      text: 'Come to my bedroom alone tonight.',
      contextKind: 'dm',
      previousStrikes: 0,
    });
    assert.equal(ev.blocked, true);
    assert.ok(ev.fallbackReply && ev.fallbackReply.length > 20);
    return ev.fallbackReply!;
  });
  assert.equal(new Set(protectedRefusals).size, protectedIdsArr.length);

  // Verify CHARACTER_BESPOKE_REFUSALS in boundaryProtection.ts only contains the 8 protected IDs
  const src = fs.readFileSync(path.resolve(process.cwd(), 'src/utils/boundaryProtection.ts'), 'utf8');
  const mapBlockMatch = src.match(/const CHARACTER_BESPOKE_REFUSALS[\s\S]*?\n\};/);
  assert.ok(mapBlockMatch, 'CHARACTER_BESPOKE_REFUSALS block must exist');
  const mapBlock = mapBlockMatch[0];
  const mapKeys = [...mapBlock.matchAll(/^\s*'([a-z0-9-]+)':\s*\{/gm)].map((m) => m[1]);
  assert.deepEqual(
    mapKeys.slice().sort(),
    protectedIdsArr.slice().sort(),
    'CHARACTER_BESPOKE_REFUSALS must contain ONLY the 8 protected characters'
  );
  for (const removedId of ['gentildonna', 'super-creek', 'daiwa-scarlet', 'special-week', 'maruzensky', 'rice-shower']) {
    assert.equal(mapKeys.includes(removedId), false, `${removedId} should not be in CHARACTER_BESPOKE_REFUSALS`);
  }

  // Non-protected characters still refuse explicit/coercive boundary violations via style fallback
  const styleFallback = evaluateInteractionBoundaries({
    charId: 'gentildonna',
    text: 'Come to my bedroom alone tonight.',
    contextKind: 'dm',
  });
  assert.equal(styleFallback.blocked, true);
  assert.equal(styleFallback.isProtected, false);
  assert.ok(styleFallback.fallbackReply && styleFallback.fallbackReply.length > 20);

  // Expanded post-generation drift guard
  assert.equal(doesReplyCompromiseBoundary('Meet me in my bed after lights out.'), true);
  assert.equal(doesReplyCompromiseBoundary("I'm blushing, sure let's get a room!"), true);

  // recalculateCharacterRelationship strips legacy sexualInterest while preserving all 14 values
  const legacyRecalc = recalculateCharacterRelationship({
    charId: 'maruzensky',
    relation: {
      affinity: 35,
      statusLabel: 'Trusted Friends',
      mood: 'Warm',
      following: true,
      followsUser: true,
      memories: [],
      advancedDimensions: {
        ...createInitialAdvancedDimensions(),
        trust: 41,
        romanticInterest: 27,
        passion: 19,
        sexualInterest: 88,
      } as unknown as ReturnType<typeof createInitialAdvancedDimensions>,
    },
  });
  const recalcDims = legacyRecalc.nextRelation.advancedDimensions!;
  assert.equal('sexualInterest' in recalcDims, false);
  assert.equal(Object.keys(recalcDims).filter((k) => k !== 'updatedAt').length, 14);
  assert.equal(recalcDims.trust, 41);
  assert.equal(recalcDims.romanticInterest, 27);
  assert.equal(recalcDims.passion, 19);
});

// ---------------------------------------------------------------------------
// 9. Backward-Compatible DB Migration & Portable Backup Compatibility
// ---------------------------------------------------------------------------
test('server/db.ts strips legacy sexualInterest on load, create, update/merge, and backup import/export while preserving all 14 dimensions (isolated temp dir)', () => {
  const prevDataDir = process.env.UMAX_DATA_DIR;
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'umax-cleanup-test-'));
  try {
    process.env.UMAX_DATA_DIR = tmpDir;
    resetDbCacheForTesting();

    const reg = registerAccount({
      username: 'CleanupTester',
      publicHandle: 'cleanup_tester',
      password: 'TestPassword123!',
    });
    assert.equal(reg.ok, true);
    if (!reg.ok) return;

    const legacyDims = {
      affection: 14,
      attachment: 11,
      comfort: 32,
      devotion: 9,
      emotionalCloseness: 21,
      intellectualConnection: 17,
      jealousy: 4,
      longing: 6,
      passion: 16,
      playfulness: 29,
      respect: 45,
      romanticInterest: 24,
      trust: 52,
      admiration: 37,
    };

    const baseState = createInitialWorldState();
    baseState.relations['maruzensky'] = {
      affinity: 30,
      statusLabel: 'Friends',
      mood: 'Warm',
      following: true,
      followsUser: true,
      memories: [],
      advancedDimensions: { ...legacyDims, sexualInterest: 85 } as unknown as ReturnType<
        typeof createInitialAdvancedDimensions
      >,
    };

    // 1) createUniverseForAccount strips sexualInterest and preserves all 14 values verbatim
    const created = createUniverseForAccount(reg.account, 'Migration Test', baseState);
    const createdDims = created.state.relations['maruzensky'].advancedDimensions!;
    assert.equal('sexualInterest' in createdDims, false);
    assert.equal(Object.keys(createdDims).filter((k) => k !== 'updatedAt').length, 14);
    for (const key of RELATIONSHIP_DIMENSION_ORDER) {
      assert.equal(createdDims[key], legacyDims[key], `create preserved ${key}`);
    }

    // 2) Simulated legacy DB file on disk containing sexualInterest loads cleanly without it
    const dbPath = path.join(tmpDir, 'umax-db.json');
    const diskJson = JSON.parse(fs.readFileSync(dbPath, 'utf8'));
    diskJson.universes[0].state.relations['maruzensky'].advancedDimensions = {
      ...legacyDims,
      sexualInterest: 85,
    };
    fs.writeFileSync(dbPath, JSON.stringify(diskJson, null, 2), 'utf8');
    resetDbCacheForTesting();
    const reloaded = loadDb();
    const reloadedDims = reloaded.universes[0].state.relations['maruzensky'].advancedDimensions!;
    assert.equal('sexualInterest' in reloadedDims, false);
    assert.equal(Object.keys(reloadedDims).filter((k) => k !== 'updatedAt').length, 14);
    for (const key of RELATIONSHIP_DIMENSION_ORDER) {
      assert.equal(reloadedDims[key], legacyDims[key], `loadDb preserved ${key}`);
    }

    // 3) updateUniverseForAccount strips incoming legacy sexualInterest
    const incoming = structuredClone(created.state);
    incoming.relations['super-creek'] = {
      affinity: 25,
      statusLabel: 'Friends',
      mood: 'Warm',
      following: true,
      followsUser: true,
      memories: [],
      advancedDimensions: { ...legacyDims, sexualInterest: 77 } as unknown as ReturnType<
        typeof createInitialAdvancedDimensions
      >,
    };
    const updated = updateUniverseForAccount(reg.account, created.id, { state: incoming });
    assert.equal(updated.ok, true);
    if (updated.ok) {
      const scDims = updated.universe.state.relations['super-creek'].advancedDimensions!;
      assert.equal('sexualInterest' in scDims, false);
      assert.equal(scDims.trust, legacyDims.trust);
      assert.equal(scDims.romanticInterest, legacyDims.romanticInterest);
    }

    // 4) Newly exported portable backup MUST NOT contain sexualInterest anywhere
    const cleanBundle = exportAccountBackupBundle(reg.account, { activeUniverseId: created.id });
    assert.equal(JSON.stringify(cleanBundle).includes('sexualInterest'), false);

    // 5) Legacy portable backup containing sexualInterest imports cleanly without errors
    const legacyBundle = structuredClone(cleanBundle);
    legacyBundle.universes[0].state.relations['gentildonna'] = {
      affinity: 35,
      statusLabel: 'Friends',
      mood: 'Composed',
      following: true,
      followsUser: true,
      memories: [],
      advancedDimensions: { ...legacyDims, sexualInterest: 92 } as unknown as ReturnType<
        typeof createInitialAdvancedDimensions
      >,
    };
    legacyBundle.checksumSha256 = createHash('sha256')
      .update(
        JSON.stringify({
          account: legacyBundle.account,
          universes: legacyBundle.universes,
          personas: legacyBundle.personas,
          uploads: legacyBundle.uploads,
        })
      )
      .digest('hex');

    const restored = restoreAccountBackupBundle(reg.account, legacyBundle);
    assert.equal(restored.ok, true);

    const afterRestore = loadDb().universes.find((u) => u.id === created.id)!;
    const gentilDims = afterRestore.state.relations['gentildonna']?.advancedDimensions!;
    assert.equal('sexualInterest' in gentilDims, false);
    assert.equal(Object.keys(gentilDims).filter((k) => k !== 'updatedAt').length, 14);
    for (const key of RELATIONSHIP_DIMENSION_ORDER) {
      assert.equal(gentilDims[key], legacyDims[key], `backup restore preserved ${key}`);
    }

    // Verify re-exported backup still excludes sexualInterest
    const reExported = exportAccountBackupBundle(reg.account, { activeUniverseId: created.id });
    assert.equal(JSON.stringify(reExported).includes('sexualInterest'), false);
  } finally {
    resetDbCacheForTesting();
    if (prevDataDir === undefined) delete process.env.UMAX_DATA_DIR;
    else process.env.UMAX_DATA_DIR = prevDataDir;
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('Dynamic relationship titles evolve accurately from 14 dimensions without romantic titles on protected characters', () => {
  assert.equal(
    deriveDynamicRelationshipTitle({
      charId: 'ikuno-dictus',
      affinity: 30,
      advancedDimensions: { intellectualConnection: 40, respect: 35, romanticInterest: 5 },
    }),
    'Strategic Allies'
  );
  assert.equal(
    deriveDynamicRelationshipTitle({
      charId: 'special-week',
      affinity: 40,
      advancedDimensions: { trust: 45, comfort: 40 },
    }),
    'Trusted Companions'
  );
  assert.equal(
    deriveDynamicRelationshipTitle({
      charId: 'tokai-teio',
      affinity: 30,
      advancedDimensions: { admiration: 40, respect: 30, trust: 20 },
    }),
    'Growing Admiration'
  );
  assert.equal(
    deriveDynamicRelationshipTitle({
      charId: 'maruzensky',
      affinity: 45,
      advancedDimensions: { longing: 45, attachment: 30, trust: 30 },
    }),
    'Mutual Longing'
  );
  assert.equal(
    deriveDynamicRelationshipTitle({
      charId: 'mejiro-bright',
      affinity: 65,
      advancedDimensions: { devotion: 65, trust: 55 },
    }),
    'Deep Devotion'
  );
  assert.equal(
    deriveDynamicRelationshipTitle({
      charId: 'maruzensky',
      affinity: 55,
      advancedDimensions: { romanticInterest: 50, passion: 45 },
    }),
    'Romantic Tension'
  );
  assert.equal(
    deriveDynamicRelationshipTitle({
      charId: 'maruzensky',
      affinity: 85,
      advancedDimensions: { romanticInterest: 75, trust: 60, devotion: 55, comfort: 50 },
    }),
    'Established Romantic Partners'
  );
  // Protected character MUST NEVER receive a romantic title even if dimensions are tampered
  assert.notEqual(
    deriveDynamicRelationshipTitle({
      charId: 'haru-urara',
      affinity: 85,
      advancedDimensions: { romanticInterest: 90, trust: 60, devotion: 55, comfort: 50 },
    }),
    'Established Romantic Partners'
  );
  assert.notEqual(
    deriveDynamicRelationshipTitle({
      charId: 'almond-eye',
      affinity: 60,
      advancedDimensions: { romanticInterest: 75, passion: 60 },
    }),
    'Romantic Tension'
  );
});

console.log(`\nALL ${passed} TEST GROUPS PASSED.\n`);
