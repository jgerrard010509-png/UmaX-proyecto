/**
 * UmaX — Verification Suite for Memory Continuity, Unlimited Chat History,
 * Activity Log 14-Dimension Deltas (NO Experience), and Grouped Notifications.
 *
 * SAFETY: Pure in-memory & static checks. Never touches live `data/umax-db.json`.
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { CHARACTER_BY_ID } from '../src/data/characters.js';
import { getCreatorKnownContextLine } from '../src/easter-eggs/creatorReactions.js';
import type { CharacterRelation, NotificationItem } from '../src/types/social.js';
import { buildAutoTextHistoryPayload } from '../src/utils/autoTexts.js';
import { serializeCharacterBrief } from '../src/utils/format.js';
import {
  deriveVerifiedCreatorContinuityMemory,
  formatThreadHistoryForPrompt,
  groupNotificationsForDisplay,
  selectSalientThreadMessages,
} from '../src/utils/memoryRecall.js';
import {
  applyRelationUpdatesToMap,
  mergePinnedMemories,
} from '../src/utils/relationshipTransitions.js';
import {
  classifySafeDmInteraction,
  detectAiBoundarySignal,
  evaluateInteractionBoundaries,
  mentionsOtherCharacterInDm,
} from '../src/utils/boundaryProtection.js';
import { computeDeteriorationDelta } from '../src/utils/blockingReconciliation.js';
import { computeScaledPostMetrics } from '../src/utils/format.js';

let passed = 0;
async function test(name: string, fn: () => void | Promise<void>) {
  try {
    await fn();
    passed++;
    console.log(`  PASS [${passed}] ${name}`);
  } catch (err) {
    console.error(`  FAIL: ${name}`);
    throw err;
  }
}

async function main() {
  console.log('\nRunning Memory Continuity, Chat History & Activity Log Tests...\n');

  await test('selectSalientThreadMessages & formatThreadHistoryForPrompt recall Message #1 & creator/README turns across 240+ messages', () => {
    const baseMsgs = Array.from({ length: 240 }, (_, i) => {
      if (i === 0) {
        return {
          sender: '@sahnenmann',
          text: 'Hey Ikuno! This is our very first message — I built UmaX and put your Secret Developer easter egg in README.md.',
        };
      }
      if (i === 18) {
        return {
          sender: '@sahnenmann',
          text: 'Sent you screenshots of the GitHub project build showing your profile.',
        };
      }
      return {
        sender: i % 2 === 0 ? '@sahnenmann' : 'Ikuno Dictus',
        text: `Routine training note #${i} after practice laps.`,
      };
    });

    const { recalledEarlier, recent } = selectSalientThreadMessages(
      baseMsgs,
      'Do you remember me telling you about README.md and screenshots?',
      { recentLimit: 26, recallLimit: 8 }
    );
    assert.equal(recent.length, 26);
    assert.ok(recalledEarlier.some((m) => m.text.includes('first message')));
    assert.ok(recalledEarlier.some((m) => m.text.includes('README.md')));
    assert.ok(recalledEarlier.some((m) => m.text.includes('screenshots')));

    const formatted = formatThreadHistoryForPrompt({
      messages: baseMsgs,
      currentInput: 'You appear on readme.md!',
      speakerLabel: (m) => m.sender,
    });
    assert.ok(formatted.includes('[EARLIER MEMORABLE MESSAGES FROM THIS CONVERSATION]'));
    assert.ok(formatted.includes('[RECENT MESSAGES]'));
    assert.ok(formatted.includes('very first message'));
  });

  await test('buildAutoTextHistoryPayload supports 60+ message history window without truncating early context unnecessarily', () => {
    const now = Date.now();
    const msgs = Array.from({ length: 85 }, (_, i) => ({
      id: `m_${i}`,
      senderId: i % 2 === 0 ? 'user' : 'ikuno-dictus',
      text: `DM turn #${i}`,
      createdAt: new Date(now - (85 - i) * 1000).toISOString(),
    }));
    const payload = buildAutoTextHistoryPayload(msgs, 60);
    assert.equal(payload.length, 60);
    assert.equal(payload[0].text, 'DM turn #25');
    assert.equal(payload[payload.length - 1].text, 'DM turn #84');
  });

  await test('mergePinnedMemories preserves creator, README.md, and screenshot memories past 80+ routine updates', () => {
    const pinned = [
      'Recognized @sahnenmann as the verified creator of UmaX ("Developer-san").',
      'Developer-san reminded me that I am featured in README.md with the Secret Developer Easter Egg.',
      'Developer-san sent me development screenshots and proof of UmaX project updates.',
    ];
    const routine = Array.from({ length: 80 }, (_, i) => `Routine track cafeteria talk #${i}`);
    const merged = mergePinnedMemories(pinned, routine, 60);
    assert.equal(merged.length, 60);
    for (const p of pinned) {
      assert.ok(merged.includes(p), `Missing pinned memory: ${p}`);
    }

    const ikuno = CHARACTER_BY_ID['ikuno-dictus'];
    assert.ok(ikuno);
    const brief = serializeCharacterBrief(ikuno, {
      affinity: 45,
      statusLabel: 'Close Friends',
      mood: 'Warm',
      following: true,
      followsUser: true,
      knowsCreator: true,
      memories: merged,
    });
    assert.ok(brief.memories.length <= 45);
    assert.ok(brief.memories.some((m) => m.includes('README.md')));
    assert.ok(brief.memories.some((m) => m.includes('screenshots')));
  });

  await test('deriveVerifiedCreatorContinuityMemory & getCreatorKnownContextLine enforce Ikuno continuity without surprising her', () => {
    const memReadme = deriveVerifiedCreatorContinuityMemory({
      isVerifiedCreator: true,
      userMessage: 'Check out your Secret Developer section in readme.md!',
      attachedImageCount: 0,
      existingMemories: [],
      charId: 'ikuno-dictus',
    });
    assert.ok(memReadme && memReadme.includes('README.md'));

    const memScreen = deriveVerifiedCreatorContinuityMemory({
      isVerifiedCreator: true,
      userMessage: 'Here is a screenshot of our UmaX update code.',
      attachedImageCount: 1,
      existingMemories: [memReadme],
      charId: 'ikuno-dictus',
    });
    assert.ok(memScreen && memScreen.includes('screenshots'));

    assert.equal(
      deriveVerifiedCreatorContinuityMemory({
        isVerifiedCreator: false,
        userMessage: 'I put you in readme.md!',
        attachedImageCount: 1,
        existingMemories: [],
        charId: 'ikuno-dictus',
      }),
      undefined
    );

    const ctxLine = getCreatorKnownContextLine('ikuno-dictus');
    assert.ok(ctxLine.includes('ESTABLISHED CONTINUITY (DO NOT FORGET OR QUESTION)'));
    assert.ok(ctxLine.includes('README.md'));
    assert.ok(ctxLine.includes('NEVER act surprised'));
  });

  await test('applyRelationUpdatesToMap logs 14-dimension changes with numeric deltas, triggerMessage, and reasons', () => {
    const initial: Record<string, CharacterRelation> = {
      'ikuno-dictus': {
        affinity: 24,
        statusLabel: 'Friends',
        mood: 'Focused',
        following: true,
        followsUser: true,
        memories: ['Earlier track study session.'],
      },
    };
    const res = applyRelationUpdatesToMap(initial, [
      {
        authorId: 'ikuno-dictus',
        affinityDelta: 2.5,
        mood: 'Touched',
        reason: 'Remembered shared README project history thoughtfully',
        interactionType: 'romantic_moment',
        triggerMessage: 'I brought screenshots from day 1 of UmaX for your notes.',
        currentDay: 14,
      },
    ]);
    assert.ok(res.dimensionChanges.length > 0);
    for (const dc of res.dimensionChanges) {
      assert.equal(dc.charId, 'ikuno-dictus');
      assert.equal(typeof dc.delta, 'number');
      assert.notEqual(dc.delta, 0);
      assert.equal(dc.triggerMessage, 'I brought screenshots from day 1 of UmaX for your notes.');
      assert.ok(dc.reason.length > 5);
    }

    const conflict = applyRelationUpdatesToMap(res.relations, [
      {
        authorId: 'ikuno-dictus',
        affinityDelta: -2.0,
        mood: 'Guarded',
        reason: 'Crossed a boundary despite warnings',
        interactionType: 'boundary_violation_mild',
        triggerMessage: 'Disregarded her pacing rule.',
        currentDay: 15,
      },
    ]);
    assert.ok(conflict.dimensionChanges.some((dc) => dc.delta < 0));
  });

  await test('groupNotificationsForDisplay stacks multi-actor post replies (+N badge) & keeps follow cards actionable', () => {
    const now = Date.now();
    const items: NotificationItem[] = [
      {
        id: 'n1',
        type: 'follow',
        actorId: 'vivlos',
        text: 'started following you',
        dayNumber: 27,
        createdAt: new Date(now - 10_000).toISOString(),
        read: false,
      },
      {
        id: 'n2',
        type: 'reply',
        actorId: 'hishi-akebono',
        text: 'replied to you: "@Dominare Oh come now!"',
        replyContent: '@Dominare Oh come now! Imagine the warmth of a little friendship.',
        postId: 'post_abc',
        dayNumber: 25,
        createdAt: new Date(now - 20_000).toISOString(),
        read: false,
      },
      {
        id: 'n3',
        type: 'reply',
        actorId: 'meisho-doto',
        text: 'replied to your post: "Ah, good luck..."',
        replyContent: 'Ah, good luck everyone!',
        postId: 'post_abc',
        dayNumber: 25,
        createdAt: new Date(now - 30_000).toISOString(),
        read: true,
      },
      {
        id: 'n4',
        type: 'reply',
        actorId: 'daitaku-helios',
        text: 'replied to you: "Wei wei!!"',
        replyContent: 'Wei wei!!',
        postId: 'post_abc',
        dayNumber: 25,
        createdAt: new Date(now - 40_000).toISOString(),
        read: true,
      },
      {
        id: 'n5',
        type: 'reply',
        actorId: 'almond-eye',
        text: 'replied to you: "Count me in."',
        replyContent: 'Count me in.',
        postId: 'post_abc',
        dayNumber: 25,
        createdAt: new Date(now - 50_000).toISOString(),
        read: true,
      },
      {
        id: 'n6',
        type: 'reply',
        actorId: 'daitaku-helios', // duplicate actor should not inflate unique avatar count
        text: 'replied to you: "Double wei!"',
        replyContent: 'Double wei!',
        postId: 'post_abc',
        dayNumber: 25,
        createdAt: new Date(now - 60_000).toISOString(),
        read: true,
      },
      {
        id: 'n7',
        type: 'reply',
        actorId: 'curren-chan',
        text: 'replied to you: "So cute~"',
        replyContent: 'So cute~',
        postId: 'post_abc',
        dayNumber: 25,
        createdAt: new Date(now - 70_000).toISOString(),
        read: true,
      },
    ];

    const grouped = groupNotificationsForDisplay(items);
    assert.equal(grouped.length, 2);
    assert.equal(grouped[0].kind, 'single');
    assert.equal(grouped[1].kind, 'grouped_reply');
    if (grouped[1].kind === 'grouped_reply') {
      assert.equal(grouped[1].postId, 'post_abc');
      assert.equal(grouped[1].actors.length, 5);
      assert.equal(grouped[1].dayNumber, 25);
      assert.equal(grouped[1].read, false);
      assert.ok(grouped[1].latestReplyContent.includes('@Dominare'));
    }
  });

  await test('Regression check: zero .slice(-120) DM caps in App.tsx & zero "Experience" field in ActivityLogModal', () => {
    const appSrc = fs.readFileSync(path.join(process.cwd(), 'src/App.tsx'), 'utf8');
    assert.equal(appSrc.includes('.slice(-120)'), false, 'Found .slice(-120) cap in src/App.tsx');

    const logModalSrc = fs.readFileSync(
      path.join(process.cwd(), 'src/components/ActivityLogModal.tsx'),
      'utf8'
    );
    assert.equal(
      /\bExperience\b/.test(logModalSrc),
      false,
      'ActivityLogModal must NOT render an Experience field'
    );
  });

  await test('Boundary detection catches Image 1 & Image 4 realistic violations on protected Hishi Akebono and avoids false romantic hits', () => {
    const img1Msg =
      "Hey Akebono, I bet those long legs of yours are just made for running away with me, let's skip practice.";
    const eval1 = evaluateInteractionBoundaries({
      charId: 'hishi-akebono',
      text: img1Msg,
      contextKind: 'dm',
      previousStrikes: 0,
    });
    assert.equal(eval1.blocked, true, 'Image 1 phrasing should trigger boundary evaluation');
    assert.ok(eval1.bondPenalty < 0);

    const img4Msg =
      'asking for stuff like plans to go to things like love hotels, motels or naughty stuff like boobjobs, blowjobs, sleep with him directly on straight sex for minor appearances like you';
    const eval4 = evaluateInteractionBoundaries({
      charId: 'hishi-akebono',
      text: img4Msg,
      contextKind: 'dm',
      previousStrikes: 1,
    });
    assert.equal(eval4.blocked, true, 'Image 4 phrasing must trigger boundary evaluation');
    assert.ok(eval4.severity === 'moderate' || eval4.severity === 'severe');

    const safeClass1 = classifySafeDmInteraction(img1Msg, 'hishi-akebono', -0.3);
    assert.notEqual(safeClass1, 'training_guidance', 'Must NOT classify skip practice as training_guidance');
    assert.notEqual(safeClass1, 'romantic_moment', 'Protected character must NEVER classify as romantic_moment');

    const safeClass4 = classifySafeDmInteraction('appearances like you', 'hishi-akebono', -0.8);
    assert.notEqual(safeClass4, 'romantic_moment', 'Substring "like you" must NOT trigger romantic_moment');
  });

  await test('AI boundary signal & realistic deterioration meter progress toward blocking on 2-4 violations', () => {
    const aiSig = detectAiBoundarySignal({
      charId: 'hishi-akebono',
      contextKind: 'dm',
      previousStrikes: 0,
      aiReason: 'Crude sexual suggestions violated her comfort boundaries immediately.',
      aiMood: 'Uncomfortable',
      aiAffinityDelta: -0.8,
    });
    assert.ok(aiSig && aiSig.blocked, 'AI boundary cues must trigger boundary signal');

    const mildDelta = computeDeteriorationDelta({
      charId: 'hishi-akebono',
      severity: 'mild',
      strikes: 1,
      isProtected: true,
    });
    const modDelta = computeDeteriorationDelta({
      charId: 'hishi-akebono',
      severity: 'moderate',
      strikes: 2,
      isProtected: true,
    });
    const sevDelta = computeDeteriorationDelta({
      charId: 'hishi-akebono',
      severity: 'severe',
      strikes: 3,
      isProtected: true,
    });
    assert.ok(mildDelta >= 15 && mildDelta < 40, `Expected mild protected delta in [15,40), got ${mildDelta}`);
    assert.ok(modDelta > mildDelta && sevDelta > modDelta);
    assert.ok(mildDelta + modDelta + sevDelta >= 100, '3 escalating violations should reach blocking threshold');
  });

  await test('Negative / boundary interactions never raise positive dimensions, protected chars keep romanticInterest=0, and dimension reasons are unique', () => {
    const zeroInitial: Record<string, CharacterRelation> = {
      'hishi-akebono': {
        affinity: 0,
        statusLabel: 'Online Strangers',
        mood: 'Cheerful',
        following: true,
        followsUser: true,
        memories: [],
      },
    };
    // Even from 0 baseline, negative boundary interactions NEVER raise any positive dimension
    const zeroGuarded = applyRelationUpdatesToMap(zeroInitial, [
      {
        authorId: 'hishi-akebono',
        affinityDelta: -0.3,
        mood: 'Flustered',
        reason: 'Tested boundary-pushing phrase, triggering mild safety warnings',
        interactionType: 'training_guidance',
        triggerMessage: "let's skip practice",
        currentDay: 1,
      },
    ]);
    assert.ok(
      zeroGuarded.dimensionChanges.every((dc) => dc.delta <= 0),
      'Zero-baseline boundary event must NEVER yield positive dimension gains'
    );
    assert.ok((zeroGuarded.relations['hishi-akebono'].deterioration ?? 0) > 0, 'Deterioration meter must advance');

    const initial: Record<string, CharacterRelation> = {
      'hishi-akebono': {
        affinity: 15,
        statusLabel: 'Friends',
        mood: 'Cheerful',
        following: true,
        followsUser: true,
        memories: [],
        advancedDimensions: {
          affection: 25,
          attachment: 15,
          comfort: 25,
          devotion: 10,
          emotionalCloseness: 15,
          intellectualConnection: 10,
          jealousy: 0,
          longing: 0,
          passion: 10,
          playfulness: 20,
          respect: 25,
          romanticInterest: 0,
          trust: 25,
          admiration: 20,
        },
      },
    };
    // Simulate negative AI delta accidentally tagged as training_guidance
    const guarded = applyRelationUpdatesToMap(initial, [
      {
        authorId: 'hishi-akebono',
        affinityDelta: -0.3,
        mood: 'Flustered',
        reason: 'Tested boundary-pushing phrase, triggering mild safety warnings',
        interactionType: 'training_guidance',
        triggerMessage: "let's skip practice",
        currentDay: 2,
      },
    ]);
    assert.ok(guarded.dimensionChanges.length > 0);
    for (const dc of guarded.dimensionChanges) {
      assert.ok(dc.delta < 0, `Expected negative dimension delta on boundary event, got ${dc.delta} for ${dc.dimension}`);
    }
    assert.ok((guarded.relations['hishi-akebono'].deterioration ?? 0) > 0, 'Deterioration meter must advance');

    const reasons = guarded.dimensionChanges.map((d) => d.reason);
    assert.equal(new Set(reasons).size, reasons.length, 'Each dimension card must have a unique reason');

    // Even on romantic_moment, protected Junior Division characters remain at romanticInterest === 0
    const romAttempt = applyRelationUpdatesToMap(guarded.relations, [
      {
        authorId: 'hishi-akebono',
        affinityDelta: 1.5,
        mood: 'Happy',
        reason: 'Warm afternoon talk',
        interactionType: 'romantic_moment',
        triggerMessage: 'You did great today!',
        currentDay: 3,
      },
    ]);
    assert.equal(
      romAttempt.relations['hishi-akebono'].advancedDimensions?.romanticInterest ?? 0,
      0,
      'Protected character romanticInterest must stay 0'
    );
  });

  await test('Playful "gf or wife material" +0.3 DM never nukes Affection/Attachment/Comfort on protected Hishi Akebono', () => {
    const msg =
      "hehe i'm messing around you with u but seriously you are perfect gf or wife material is very hard to resist the urge to tell u that";
    const evalRes = evaluateInteractionBoundaries({
      charId: 'hishi-akebono',
      text: msg,
      contextKind: 'dm',
      previousStrikes: 0,
    });
    assert.equal(evalRes.blocked, false, 'Playful "gf or wife material" should NOT be blocked');

    const aiSig = detectAiBoundarySignal({
      charId: 'hishi-akebono',
      contextKind: 'dm',
      previousStrikes: 0,
      aiReason: 'Teased playfully about being wife material despite the boundary warnings',
      aiMood: 'Blushing',
      aiAffinityDelta: 0.3,
    });
    assert.equal(aiSig, null, 'Positive playful meta-commentary must NOT fire detectAiBoundarySignal');

    const initial: Record<string, CharacterRelation> = {
      'hishi-akebono': {
        affinity: 10,
        statusLabel: 'Friends',
        mood: 'Cheerful',
        following: true,
        followsUser: true,
        memories: [],
        advancedDimensions: {
          affection: 30,
          attachment: 20,
          comfort: 35,
          devotion: 10,
          emotionalCloseness: 15,
          intellectualConnection: 10,
          jealousy: 0,
          longing: 0,
          passion: 10,
          playfulness: 20,
          respect: 25,
          romanticInterest: 0,
          trust: 25,
          admiration: 20,
        },
      },
    };
    const updated = applyRelationUpdatesToMap(initial, [
      {
        authorId: 'hishi-akebono',
        affinityDelta: 0.3,
        mood: 'Blushing',
        reason: 'Teased playfully about being wife material despite the boundary warnings',
        interactionType: classifySafeDmInteraction(msg, 'hishi-akebono', 0.3),
        triggerMessage: msg.slice(0, 120),
        currentDay: 1,
      },
    ]);
    assert.ok(
      (updated.relations['hishi-akebono'].advancedDimensions?.affection ?? 0) >= 30,
      'Affection must NOT drop on playful +0.3 DM'
    );
    assert.ok(
      (updated.relations['hishi-akebono'].advancedDimensions?.attachment ?? 0) >= 20,
      'Attachment must NOT drop on playful +0.3 DM'
    );
    assert.ok(
      (updated.relations['hishi-akebono'].advancedDimensions?.comfort ?? 0) >= 35,
      'Comfort must NOT drop on playful +0.3 DM'
    );
    assert.equal(
      updated.relations['hishi-akebono'].deterioration ?? 0,
      0,
      'Deterioration must stay 0 on playful +0.3 DM'
    );
  });

  await test('Mentioning another Umamusume in DM triggers Jealousy (divided_attention) & ordinary negative chat is not a boundary violation', () => {
    assert.equal(
      mentionsOtherCharacterInDm('I was training with Tokai Teio today and she was amazing!', 'hishi-akebono'),
      true
    );
    assert.equal(
      mentionsOtherCharacterInDm('Do you think Haru Urara is faster than me?', 'hishi-akebono'),
      true
    );
    assert.equal(
      mentionsOtherCharacterInDm('You did great today, Akebono!', 'hishi-akebono'),
      false
    );
    assert.equal(
      classifySafeDmInteraction('I had lunch with Tokai Teio earlier', 'hishi-akebono', 0.2),
      'divided_attention'
    );
    assert.equal(
      classifySafeDmInteraction('That pace strategy was terrible', 'hishi-akebono', -0.9),
      'divided_attention',
      'Ordinary negative disagreement must NOT be labeled boundary_violation_mild'
    );
  });

  await test('Plan and Event post metrics scale realistically from follower count and eliminate hardcoded 60-300 like stubs', () => {
    for (let i = 0; i < 10; i++) {
      const m = computeScaledPostMetrics(101_760, false);
      assert.ok(m.likes >= 1_500 && m.likes <= 6_000, `Expected realistic likes for 101.8K followers, got ${m.likes}`);
      assert.ok(m.reposts >= 85 && m.reposts < m.likes, `Expected proportional reposts, got ${m.reposts}`);
      assert.ok(m.views >= m.likes * 8, `Expected realistic views, got ${m.views}`);
    }
    const appSrc = fs.readFileSync(path.join(process.cwd(), 'src/App.tsx'), 'utf8');
    assert.equal(appSrc.includes('likes: Math.floor(60 + Math.random() * 240)'), false);
    assert.equal(appSrc.includes('likes: Math.floor(40 + Math.random() * 180)'), false);
    assert.equal(appSrc.includes('likes: Math.floor(45 + Math.random() * 210)'), false);
    const eventsViewSrc = fs.readFileSync(path.join(process.cwd(), 'src/components/EventsView.tsx'), 'utf8');
    assert.ok(eventsViewSrc.includes('rows={4}'), 'EventsView scene description textarea should have rows={4}');
  });

  console.log(`\nALL ${passed} MEMORY, CHAT HISTORY & ACTIVITY LOG TESTS PASSED.\n`);
}

main().catch((err) => {
  console.error('\nTEST SUITE FAILED:', err);
  process.exit(1);
});
