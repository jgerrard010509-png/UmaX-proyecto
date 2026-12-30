/**
 * Automated verification suite for UmaX Trainer System Expansion.
 * Does NOT touch or modify live data/umax-db.json.
 */
import assert from 'node:assert/strict';
import { UMAMUSUME_CHARACTERS, getCharacterById } from '../src/data/characters.js';
import { isTracenTrainerRole, PERSONA_ROLE_DEFINITIONS } from '../src/data/personaRoles.js';
import { TRAINEE_PROFILES_LIST, isRecruitableUma } from '../src/data/trainer/traineeProfiles.js';
import { SKILLS_CATALOG } from '../src/data/trainer/skillsCatalog.js';
import { LOTTERY_PRIZES } from '../src/data/trainer/recreationData.js';
import { getRaceById } from '../src/data/racesLorebook.js';
import {
  buildCharacterEventDmFallback,
  buildTazunaInquiryAnswer,
  buildTazunaOnboardingMessage,
  calculateTrainingFailureRate,
  createInitialTrainerState,
  createTraineeRecord,
  drawLottery,
  evaluateRaceSuitability,
  evaluateRecruitmentAttempt,
  getUpcomingMatchingRaces,
  learnTraineeSkill,
  performRecreation,
  performRestDay,
  performTrainingSession,
  playCraneGame,
  simulateRaceDay,
  visitInfirmary,
  visitShrine,
} from '../src/utils/trainerEngine.js';
import {
  evolveRelationshipLabelAfterMilestone,
  sanitizeFemaleCharacterRelationshipLabel,
  sanitizeIncomingRelationshipLabel,
} from '../src/utils/relationshipDimensions.js';
import { buildDynamicLorebookContext, TRACEN_WORLD_LOREBOOK } from '../src/data/lorebook.js';

let passed = 0;
function check(name: string, fn: () => void) {
  fn();
  passed += 1;
  console.log(`  PASS  ${name}`);
}

console.log('=== UmaX Trainer Expansion Verification Suite ===');

// 1. Strict role gating
check('ONLY exact "Tracen Trainer" enables Trainer mechanics', () => {
  assert.equal(isTracenTrainerRole('Tracen Trainer'), true);
  assert.equal(isTracenTrainerRole('  tracen trainer  '), true);
  assert.equal(isTracenTrainerRole('Independent Trainer'), false);
  assert.equal(isTracenTrainerRole('Personal Trainer'), false);
  assert.equal(isTracenTrainerRole('Student'), false);
  assert.equal(isTracenTrainerRole('Track Journalist'), false);
  assert.equal(isTracenTrainerRole(''), false);
  assert.equal(isTracenTrainerRole(undefined), false);
  const enabledRoles = PERSONA_ROLE_DEFINITIONS.filter((r) => r.enablesTrainerSystem);
  assert.equal(enabledRoles.length, 1);
  assert.equal(enabledRoles[0].label, 'Tracen Trainer');
});

// 2. NPC exclusion & A–Z ordering
check('All NPCs/staff excluded from recruitment and profiles strictly sorted A–Z', () => {
  assert.ok(TRAINEE_PROFILES_LIST.length >= 130, 'Expected full roster of playable/upcoming Umas');
  const npcs = UMAMUSUME_CHARACTERS.filter((c) => !isRecruitableUma(c));
  assert.ok(npcs.length > 0, 'Expected Tracen staff/NPCs to exist');
  for (const npc of npcs) {
    assert.equal(
      TRAINEE_PROFILES_LIST.some((p) => p.charId === npc.id),
      false,
      `NPC ${npc.name} must never appear in recruitable trainee list`
    );
  }
  assert.throws(() => createTraineeRecord('tazuna-hayakawa', 1, 'direct-pitch'));

  for (let i = 1; i < TRAINEE_PROFILES_LIST.length; i++) {
    const prev = TRAINEE_PROFILES_LIST[i - 1].name;
    const curr = TRAINEE_PROFILES_LIST[i].name;
    assert.ok(
      prev.localeCompare(curr) <= 0,
      `Trainee profiles out of A–Z order: "${prev}" before "${curr}"`
    );
  }
});

// 3. Tazuna onboarding & inquiry
check('Tazuna onboarding DM and specific Uma inquiry work accurately', () => {
  const intro = buildTazunaOnboardingMessage('Coach Aki');
  assert.match(intro, /Coach Aki/);
  assert.match(intro, /Eclipse first/i);
  assert.match(intro, /Gentildonna/);

  const gentiAns = buildTazunaInquiryAnswer('gentildonna', 5, 10);
  assert.equal(gentiAns.ok, true);
  assert.match(gentiAns.answer, /exceptional/i);
  assert.equal(gentiAns.recommendedMethod, 'build-trust-first');

  const npcAns = buildTazunaInquiryAnswer('tazuna-hayakawa', 100, 100);
  assert.equal(npcAns.ok, false);
});

// 4. Difficulty-scaled recruitment (Gentildonna vs approachable Uma)
check('Gentildonna rejects low-Bond/low-Rep pitch; Haru Urara welcomes sincere rookie', () => {
  const genti = getCharacterById('gentildonna')!;
  const haru = getCharacterById('haru-urara')!;
  assert.ok(genti && haru);

  const gentiDeclined = evaluateRecruitmentAttempt({
    char: genti,
    bond: 2,
    reputation: 10,
    pitchStyle: 'sincere',
    tazunaIntro: false,
    existingTraineeIds: [],
    alreadyRecruited: false,
    rng: () => 0.01,
  });
  assert.equal(gentiDeclined.accepted, false);
  assert.equal(gentiDeclined.outcome, 'declined');

  const gentiAccepted = evaluateRecruitmentAttempt({
    char: genti,
    bond: 45,
    reputation: 65,
    pitchStyle: 'ambitious',
    pitchNote: 'I will build an uncompromising Triple Crown program worthy of your power.',
    tazunaIntro: true,
    existingTraineeIds: [],
    alreadyRecruited: false,
    rng: () => 0.05,
  });
  assert.equal(gentiAccepted.accepted, true);

  const haruAccepted = evaluateRecruitmentAttempt({
    char: haru,
    bond: 0,
    reputation: 10,
    pitchStyle: 'sincere',
    tazunaIntro: false,
    existingTraineeIds: [],
    alreadyRecruited: false,
    rng: () => 0.2,
  });
  assert.equal(haruAccepted.accepted, true);
});

// 5. Training stats, failure risk, overwork conditions, rest & infirmary
check('5-stat training honors growth bonus, failure risk, overwork & infirmary cure', () => {
  let tr = createTraineeRecord('ikuno-dictus', 1, 'direct-pitch');
  const startGuts = tr.stats.guts;
  const startEnergy = tr.energy;
  const session = performTrainingSession(tr, 'guts', 1, 'morning', () => 0.5);
  assert.equal(session.failed, false);
  assert.ok(session.trainee.stats.guts > startGuts);
  assert.ok(session.trainee.energy < startEnergy);
  assert.ok(session.trainee.skillPoints > tr.skillPoints);

  // Forced failure at low energy can trigger negative condition
  tr = { ...session.trainee, energy: 10 };
  const failRate = calculateTrainingFailureRate(tr.energy, tr.activeConditions, 'speed');
  assert.ok(failRate > 40, `Expected elevated fail rate at 10 energy, got ${failRate}`);
  const failRes = performTrainingSession(tr, 'speed', 2, 'afternoon', () => 0.05);
  assert.equal(failRes.failed, true);
  assert.ok(failRes.trainee.activeConditions.length >= 1);

  // Infirmary progresses & clears active condition (serious injuries require multiple visits)
  let infRes = visitInfirmary(failRes.trainee, 3, 'morning', () => 0.1);
  let visits = 1;
  while (infRes.trainee.activeConditions.length > 0 && visits < 3) {
    infRes = visitInfirmary(infRes.trainee, 3 + visits, 'morning', () => 0.1);
    visits += 1;
  }
  assert.equal(infRes.trainee.activeConditions.length, 0);
  assert.ok(infRes.trainee.energy > failRes.trainee.energy);

  // Rest restores energy & resets consecutive training counter
  const restRes = performRestDay({ ...infRes.trainee, energy: 30, consecutiveTrainings: 4 }, 4, 'night', () => 0.9);
  assert.equal(restRes.trainee.consecutiveTrainings, 0);
  assert.ok(restRes.trainee.energy > 60);
});

// 6. Skills catalog validation
check('Skill learning enforces SP and aptitude/stat prerequisites', () => {
  const tr = { ...createTraineeRecord('mejiro-bright', 1, 'direct-pitch'), skillPoints: 200 };
  const sprintSkill = SKILLS_CATALOG.find((s) => s.id === 'sprint-turbo')!;
  const bad = learnTraineeSkill(tr, sprintSkill.id, 2, 'morning');
  assert.equal(bad.ok, false);

  const ok = learnTraineeSkill(tr, 'focus', 2, 'morning');
  assert.equal(ok.ok, true);
  assert.ok(ok.trainee.learnedSkillIds.includes('focus'));
  assert.equal(ok.trainee.skillPoints, 120);
});

// 7. Recreation, Shrine, Crane Game, Lottery & rare Hot Spring Ticket
check('Recreation, Shrine, Crane Game & Lottery (rare Hot Spring Ticket) update state & inventory', () => {
  const tr = { ...createTraineeRecord('mejiro-bright', 1, 'direct-pitch'), energy: 50 };
  const rec = performRecreation(tr, 'restaurant', 2, 'afternoon');
  assert.ok(rec.trainee.energy > 50);
  assert.ok(rec.bondDelta > 0);

  const shrine = visitShrine(rec.trainee, 3, 'morning', () => 0.01);
  assert.equal(shrine.fortune.id, 'daikichi');

  const craneWin = playCraneGame(shrine.trainee, 3, 'afternoon', () => 0.5);
  assert.equal(craneWin.won, true);
  assert.ok(craneWin.prize);

  // Hot Spring Ticket weight check (~3%)
  const hotSpring = LOTTERY_PRIZES.find((p) => p.grantsHotSpringTicket)!;
  assert.ok(hotSpring && hotSpring.weight <= 5, 'Hot Spring Ticket must remain rare');
  const totalWeight = LOTTERY_PRIZES.reduce((s, p) => s + p.weight, 0);
  assert.ok(hotSpring.weight / totalWeight <= 0.05);

  const trainer = createInitialTrainerState();
  const lotWin = drawLottery(trainer, craneWin.trainee, 4, 'night', () => 0.01);
  assert.equal(lotWin.wonHotSpringTicket, true);
  assert.equal(lotWin.trainer.inventory.hotSpringTickets, 1);
});

// 8. Race Calendar suitability & Race Day simulation
check('JRA calendar Day 1=Jan 1 matching and GameTora-inspired Race Day simulation work', () => {
  const genti = {
    ...createTraineeRecord('gentildonna', 1, 'direct-pitch'),
    stats: { speed: 420, stamina: 380, power: 400, guts: 310, wit: 340 },
    learnedSkillIds: ['focus', 'corner-adept'],
  };
  const upcoming = getUpcomingMatchingRaces(1, '2027-01-01', genti, 60);
  assert.ok(upcoming.length > 0, 'Expected upcoming JRA races from Jan 1');

  const turfMedRace = getRaceById('satsuki-sho') || upcoming[0].race;
  const suit = evaluateRaceSuitability(genti, turfMedRace);
  assert.ok(suit.overallLabel === 'Ideal Match' || suit.overallLabel === 'Strong Fit');

  const sim = simulateRaceDay({
    trainee: genti,
    race: turfMedRace,
    encouragement: 'tactical',
    dayNumber: 1,
    simDateKey: '2027-01-01',
    rng: () => 0.65,
  });
  assert.ok(sim.outcome.finishPosition >= 1 && sim.outcome.finishPosition <= sim.outcome.fieldSize);
  assert.ok(sim.trainee.totalRaces === 1);
});

// 9. Character-specific fallback DMs (never identical generic template)
check('Fallback DMs reflect individual character voices', () => {
  const g = buildCharacterEventDmFallback('gentildonna', 'recruitment-accepted');
  const h = buildCharacterEventDmFallback('haru-urara', 'recruitment-accepted');
  const i = buildCharacterEventDmFallback('ikuno-dictus', 'recruitment-accepted');
  const m = buildCharacterEventDmFallback('mejiro-bright', 'recruitment-accepted');
  assert.notEqual(g, h);
  assert.notEqual(h, i);
  assert.notEqual(i, m);
  assert.match(g, /ambition|dominant|stride/i);
  assert.match(h, /smile|tons|yay/i);
});

// 10. Relationship evolution & female-consistent terms
check('Stale tension labels evolve smoothly and boyfriend/husband terms are blocked', () => {
  assert.equal(sanitizeFemaleCharacterRelationshipLabel('Boyfriend'), 'Partner');
  assert.equal(sanitizeFemaleCharacterRelationshipLabel('Future Husband'), 'Future Partner');
  const san = sanitizeIncomingRelationshipLabel({
    incomingTag: 'Secret Boyfriend',
    affinity: 50,
  });
  assert.doesNotMatch(san.label || '', /boyfriend|husband/i);

  const evolved = evolveRelationshipLabelAfterMilestone({
    relation: {
      affinity: 38,
      statusLabel: 'Strategic Allies with Tension',
      mood: 'Warm',
      following: true,
      followsUser: true,
      memories: ['Shared a quiet meal after training.'],
    },
    isTrainee: true,
    milestoneKind: 'activity',
  });
  assert.equal(evolved.changed, true);
  assert.doesNotMatch(evolved.nextLabel, /tension/i);
  assert.match(evolved.nextLabel, /Trainer/i);
});

// 11. Modular Lorebooks conditional injection
check('All 6 new modular lorebooks are registered and inject token-lean context on keywords', () => {
  assert.ok(TRACEN_WORLD_LOREBOOK.length >= 10);
  const infCtx = buildDynamicLorebookContext({
    mode: 'trainer',
    characterNames: ['Ikuno Dictus'],
    characterIds: ['ikuno-dictus'],
    topicText: 'infirmary migraine night owl hot spring lottery',
  });
  assert.match(infCtx, /Infirmary|Migraine|Night Owl/i);
  assert.match(infCtx, /Hot Spring Ticket|Yukoma/i);
});

console.log(`\nALL ${passed} TRAINER EXPANSION CHECKS PASSED.`);
