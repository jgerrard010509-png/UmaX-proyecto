import assert from 'node:assert/strict';

import { JRA_RACE_CALENDAR } from '../src/data/racesLorebook.js';
import {
  HISTORICAL_CAREER_RECORDS,
  HISTORICAL_G1_WINNERS,
  getHistoricalCareerByCharId,
  getHistoricalWinnersForRace,
} from '../src/data/historicalRaceRecords.js';
import {
  JAPANESE_OFFICIAL_RACE_TROPHIES,
  getOfficialRaceTrophy,
} from '../src/data/trainer/raceTrophies.js';
import type { RaceDayOutcome, WorldState } from '../src/types/social.js';
import { generatePostRaceSocialWave } from '../src/utils/dynamicSocialFeed.js';
import { buildRaceBroadcastPlan, sampleRaceFrame } from '../src/utils/raceSimulationTimeline.js';
import { DEFAULT_SIMULATION_START_DATE } from '../src/utils/simulationCalendar.js';
import { buildVictoryCeremonyPlan } from '../src/utils/victoryCeremony.js';
import { createTraineeRecord, ensureTrainerState } from '../src/utils/trainerEngine.js';

function makeOutcome(overrides: Partial<RaceDayOutcome> = {}): RaceDayOutcome {
  const baseOrder = [
    { name: 'Daring Heart', charId: 'daring-heart', isMob: false, runningStyle: 'Pace' as const, estimatedScore: 220, finishPosition: 1 },
    { name: 'Air Messiah', charId: 'air-messiah', isMob: false, runningStyle: 'Late' as const, estimatedScore: 214, finishPosition: 2 },
    { name: 'Rhein Kraft', charId: 'rhein-kraft', isMob: false, runningStyle: 'Front' as const, estimatedScore: 209, finishPosition: 3 },
    { name: 'Cesario', charId: 'cesario', isMob: false, runningStyle: 'End' as const, estimatedScore: 204, finishPosition: 4 },
    { name: 'Oguri Cap', charId: 'oguri-cap', isMob: false, runningStyle: 'Late' as const, estimatedScore: 199, finishPosition: 5 },
    { name: 'Vodka', charId: 'vodka', isMob: false, runningStyle: 'Late' as const, estimatedScore: 194, finishPosition: 6 },
    { name: 'Daiwa Scarlet', charId: 'daiwa-scarlet', isMob: false, runningStyle: 'Front' as const, estimatedScore: 189, finishPosition: 7 },
    { name: 'Tokai Teio', charId: 'tokai-teio', isMob: false, runningStyle: 'Pace' as const, estimatedScore: 183, finishPosition: 8 },
    { name: 'Mejiro McQueen', charId: 'mejiro-mcqueen', isMob: false, runningStyle: 'Pace' as const, estimatedScore: 177, finishPosition: 9 },
    { name: 'Gold Ship', charId: 'gold-ship', isMob: false, runningStyle: 'End' as const, estimatedScore: 170, finishPosition: 10 },
    { name: 'Haru Urara', charId: 'haru-urara', isMob: false, runningStyle: 'Late' as const, estimatedScore: 162, finishPosition: 11 },
    { name: 'Sakura Bakushin O', charId: 'sakura-bakushin-o', isMob: false, runningStyle: 'Front' as const, estimatedScore: 155, finishPosition: 12 },
  ];
  return {
    raceId: 'japan-cup',
    raceName: 'Japan Cup',
    grade: 'G1',
    gradeLabel: 'G1',
    country: 'Japan',
    racetrack: 'Tokyo',
    surface: 'Turf',
    distance: '2400m',
    distanceMeters: 2400,
    distanceCategory: 'Medium',
    isInternational: false,
    charId: 'daring-heart',
    finishPosition: 1,
    fieldSize: baseOrder.length,
    status: 'won',
    score: 220,
    staminaSufficient: true,
    triggeredSkills: [],
    rushedPenalty: false,
    gutsDuelTriggered: false,
    suitabilitySummary: 'Turf A · Mile A',
    encouragementChoice: 'calm',
    reactionText: 'Won cleanly!',
    statGain: { speed: 4 },
    skillPointsGain: 35,
    energyCost: 15,
    bondDelta: 3,
    reputationDelta: 5,
    recordedAt: '2027-01-01T10:00:00.000Z',
    fullFieldOrder: baseOrder,
    fieldPreview: baseOrder,
    simDateKey: '2027-01-01',
    ...overrides,
  };
}

function run() {
  console.log('Running Trophy, Historical G1 Audit, Social Deduplication & Runner Spacing tests...');

  // 1) Official GameTora trophies: Japanese G1/G2/G3 only; 4 unmapped stay undefined; Debut/OP/Pre-OP/Intl never show trophies
  const gradedJp = JRA_RACE_CALENDAR.filter(
    (r) => (r.country || 'Japan') === 'Japan' && (r.grade === 'G1' || r.grade === 'G2' || r.grade === 'G3')
  );
  const unmappedExpected = new Set([
    'kokura-himba-stakes',
    'breeders-gold-cup',
    'nippon-tv-hai',
    'jbc-nisai-yushun',
  ]);
  assert.equal(Object.keys(JAPANESE_OFFICIAL_RACE_TROPHIES).length, 134, 'Expected 134 verified Japanese race trophy mappings');
  for (const r of gradedJp) {
    const trophy = getOfficialRaceTrophy(r.id, r.grade, r.country || 'Japan');
    if (unmappedExpected.has(r.id)) {
      assert.equal(trophy, undefined, `Unmapped race ${r.id} must remain undefined`);
    } else {
      assert.ok(trophy, `Expected official trophy mapping for ${r.id} (${r.grade})`);
      assert.match(trophy.url, /^https:\/\/media\.gametora\.com\/umamusume\/races\/trophies\/(race|course)\/\d+\.png$/);
    }
  }
  assert.equal(getOfficialRaceTrophy('make-debut-turf', 'Debut', 'Japan'), undefined);
  assert.equal(getOfficialRaceTrophy('some-op', 'OP', 'Japan'), undefined);
  assert.equal(getOfficialRaceTrophy('some-pre-op', 'Pre-OP', 'Japan'), undefined);
  assert.equal(getOfficialRaceTrophy('japan-cup', 'G1', 'France'), undefined);

  // Check victory ceremony plan flags
  const g1Plan = buildRaceBroadcastPlan(makeOutcome({ raceId: 'japan-cup', raceName: 'Japan Cup', grade: 'G1', country: 'Japan' }));
  const g1Ceremony = buildVictoryCeremonyPlan(g1Plan);
  assert.equal(g1Ceremony.hasOfficialTrophyArt, true);
  assert.ok(g1Ceremony.trophyImageUrl?.includes('media.gametora.com/umamusume/races/trophies/'));

  const debutPlan = buildRaceBroadcastPlan(makeOutcome({ raceId: 'make-debut-turf', raceName: 'Nakayama Make Debut (Turf)', grade: 'Debut', gradeLabel: 'DEBUT', racetrack: 'Nakayama', distance: '1600m', distanceMeters: 1600, country: 'Japan' }));
  const debutCeremony = buildVictoryCeremonyPlan(debutPlan);
  assert.equal(debutCeremony.hasOfficialTrophyArt, false);
  assert.equal(debutCeremony.trophyImageUrl, undefined);

  const intlPlan = buildRaceBroadcastPlan(makeOutcome({ raceId: 'prix-de-l-arc-de-triomphe', raceName: 'Prix de l\'Arc de Triomphe', grade: 'G1', country: 'France', isInternational: true }));
  const intlCeremony = buildVictoryCeremonyPlan(intlPlan);
  assert.equal(intlCeremony.hasOfficialTrophyArt, false);
  assert.equal(intlCeremony.trophyImageUrl, undefined);

  console.log('  [PASS] 1/4 Official GameTora trophies & Debut/OP/Pre-OP/Intl exclusions verified');

  // 2) Historical G1 Audit: 34/34 Japanese G1s covered + Forever Young career record
  const jpG1s = JRA_RACE_CALENDAR.filter((r) => (r.country || 'Japan') === 'Japan' && r.grade === 'G1');
  assert.equal(jpG1s.length, 34, 'Expected 34 Japanese G1/JpnI races in JRA_RACE_CALENDAR');
  const coveredG1s = new Set(HISTORICAL_G1_WINNERS.map((w) => w.raceId));
  for (const r of jpG1s) {
    assert.ok(coveredG1s.has(r.id), `Missing historical winners for Japanese G1 race: ${r.id}`);
    assert.ok(getHistoricalWinnersForRace(r.id).length >= 1, `Expected >=1 historical winner for ${r.id}`);
  }
  const fy = getHistoricalCareerByCharId('forever-young');
  assert.ok(fy, 'Expected Forever Young in HISTORICAL_CAREER_RECORDS');
  assert.equal(fy.totalG1Wins, 7);
  assert.equal(fy.g1Scope, 'NAR + International G1/JpnI');
  assert.ok(HISTORICAL_CAREER_RECORDS.some((c) => c.charId === 'forever-young'));
  const tokyoDaishoten = JRA_RACE_CALENDAR.find((r) => r.id === 'tokyo-daishoten');
  assert.ok(tokyoDaishoten?.loreContext.includes('Shadai Stallion Station'));
  assert.ok(tokyoDaishoten?.loreContext.includes('Finger'));
  console.log('  [PASS] 2/4 Historical 34/34 Japanese G1 coverage & Forever Young retirement verified');

  // 3) Social feed duplicate reply prevention & realistic like scaling (Daring Heart win regression)
  const trainee = createTraineeRecord('daring-heart', 1, 'direct-pitch');
  const world: WorldState = {
    world: { id: 'w-test', name: 'Test', premise: 'Test', tone: 'Authentic', createdAt: '2027-01-01T00:00:00.000Z' },
    persona: { displayName: 'Trainer', handle: 'trainer_x', role: 'Trainer', bio: '', avatarUrl: '', avatarColor: '#1D9BF0', followers: 2000, reputationTitle: 'Trainer' },
    personaConfigured: true,
    starterCharId: 'daring-heart',
    portraitStyle: 'racing',
    characterPortraits: {},
    posts: [],
    stories: [],
    dms: {},
    relations: { 'daring-heart': { affinity: 50, statusLabel: 'Close Friends', mood: 'Happy', following: true, followsUser: true, memories: [] } },
    trends: [],
    events: [],
    activities: [],
    notifications: [],
    dayNumber: 1,
    simulationStartDate: DEFAULT_SIMULATION_START_DATE,
    timeOfDayHour: 12,
    postsTowardNextDay: 0,
    totalActions: 0,
    raceRecords: {},
    trainer: {
      reputation: 25,
      scoutAttempts: {},
      trainees: { 'daring-heart': trainee },
      inventory: { hotSpringTickets: 0, plushies: [], lotteryRewards: [], carrotVouchers: 0 },
      totalActionsCompleted: 0,
    },
    feedLifecycle: { lastSyncedDay: 1, processedEventKeys: [] },
  };
  world.trainer = ensureTrainerState(world);

  const debutRace = JRA_RACE_CALENDAR.find((r) => r.id === 'nakayama-make-debut-jan')!;
  const wave = generatePostRaceSocialWave(world, {
    trainee,
    race: debutRace,
    outcome: makeOutcome({
      raceId: debutRace.id,
      raceName: 'Nakayama Make Debut (Turf)',
      grade: 'Debut',
      gradeLabel: 'DEBUT',
      racetrack: 'Nakayama',
      distance: '1600m',
      distanceMeters: 1600,
    }),
    dayNumber: 1,
  });
  assert.ok(wave.addedPosts.length >= 2, 'Expected media + trainee post-race wave');
  for (const post of wave.addedPosts) {
    const texts = post.replies.map((r) => r.content.toLowerCase().replace(/\s+/g, ' ').trim());
    assert.equal(new Set(texts).size, texts.length, `Duplicate replies detected on post ${post.id}: ${JSON.stringify(texts)}`);
    assert.ok(post.likes >= 12_000, `Expected healthy post like count on ${post.id}, got ${post.likes}`);
    for (const rep of post.replies) {
      assert.ok(rep.likes >= 420, `Expected healthy reply like count, got ${rep.likes}`);
    }
  }
  console.log('  [PASS] 3/4 Zero duplicate social replies & calibrated like counts verified');

  // 4) Race runner separation invariants (stratified lanes, wider spread, everyone crosses finish)
  const lanes = g1Plan.participants.map((p) => p.baseLane);
  const laneSpan = Math.max(...lanes) - Math.min(...lanes);
  assert.ok(laneSpan >= 0.72, `Expected runners to fan across turf lanes (>=0.72), got ${laneSpan.toFixed(3)}`);
  const margins = g1Plan.participants.map((p) => p.finalMarginProgress);
  assert.ok(Math.max(...margins) >= 0.08 && Math.max(...margins) <= 0.165, `Unexpected max margin: ${Math.max(...margins)}`);
  const endFrame = sampleRaceFrame(g1Plan, 1.0);
  for (const r of endFrame.runners) {
    assert.ok(r.crossedFinish && r.progress >= 1.0, `Runner ${r.name} did not cross finish by t=1.0 (progress=${r.progress})`);
  }
  console.log('  [PASS] 4/4 Stratified lanes, pack separation & finish-line invariants verified');
  console.log('ALL TARGETED REGRESSION CHECKS PASSED.');
}

run();
