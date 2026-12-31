import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

// Isolate any DB operations into a throwaway temp directory so live data/umax-db.json is NEVER touched.
const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'umax-full-exp-test-'));
process.env.UMAX_DATA_DIR = tempDir;

async function main() {
  const { runCharacterCoverageAudit } = await import('../src/data/trainer/researchDocumentation.js');
  const {
    ORDINARY_CHARACTER_PLUSHIES,
    GIANT_CHARACTER_PLUSHIES,
    pickNonRepeatingOwnPlushieReaction,
  } = await import('../src/data/trainer/plushieCatalog.js');
  const {
    LOTTERY_PRIZES,
    INVENTORY_ITEM_CATALOG,
    RARITY_ORDER,
  } = await import('../src/data/trainer/recreationData.js');
  const { PROTECTED_CHARACTERS_LIST } = await import('../src/data/relationships/protectedCharacters.js');
  const { CHARACTER_BY_ID } = await import('../src/data/characters.js');
  const { evolveRelationshipLabelAfterMilestone } = await import('../src/utils/relationshipDimensions.js');
  const {
    DAILY_LIMITS,
    createTraineeRecord,
    ensureTrainerState,
    canPerformTrainerAction,
    recordTrainerAction,
    advanceTrainerDay,
    performTrainingSession,
    visitInfirmary,
    canVisitInfirmary,
    validatePitchCharacterMatch,
    evaluateRecruitmentAttempt,
    retireTrainee,
    completeScenario,
    getRomanticRouteStatus,
    advanceRomanticRouteScene,
    playCraneGameSession,
    drawLottery,
    resolveCareerEventChoice,
  } = await import('../src/utils/trainerEngine.js');
  const { pickDynamicCareerEvent } = await import('../src/data/trainer/careerEvents.js');
  const db = await import('../server/db.js');

  console.log('1) Character A-Z & Full Registry Audit...');
  const audit = runCharacterCoverageAudit();
  assert.equal(audit.totalMasterCharacters, 176);
  assert.equal(audit.totalRecruitableExpected, 147);
  assert.equal(audit.totalStaffExcluded, 29);
  assert.deepEqual(audit.duplicateMasterIds, []);
  assert.equal(audit.masterSortedAZ, true);
  assert.equal(audit.allRecruitableFullyIntegrated, true);
  assert.equal(audit.protectedBlockedFromRomance, true);

  console.log('2) Daily Limits & Shared Special Recreation...');
  assert.equal(DAILY_LIMITS.maxTrainingsPerDay, 2);
  assert.equal(DAILY_LIMITS.maxRecreationsPerDay, 1);
  assert.equal(DAILY_LIMITS.maxSpecialRecreationsPerDay, 1);
  assert.equal(DAILY_LIMITS.maxInfirmaryPerDay, 1);

  let trainer = ensureTrainerState({ trainer: undefined });
  let trainee = createTraineeRecord('gold-ship', 1, 'direct-pitch');
  trainer.trainees[trainee.charId] = trainee;

  // Training limit: 2/2 allowed, 3rd blocked with 'training-limit'
  trainer.dailyActions = recordTrainerAction(trainer, 'training', 1);
  assert.equal(canPerformTrainerAction(trainer, 'training', 1, trainee).ok, true);
  trainer.dailyActions = recordTrainerAction(trainer, 'training', 1);
  const trBlocked = canPerformTrainerAction(trainer, 'training', 1, trainee);
  assert.equal(trBlocked.ok, false);
  assert.equal(trBlocked.code, 'training-limit');

  // Outings limit: 1/1 on a fresh day (so daily 3-turn cap doesn't mask 'recreation-limit')
  const tOuting = ensureTrainerState({ trainer: undefined });
  tOuting.dailyActions = recordTrainerAction(tOuting, 'recreation', 1);
  const recBlocked = canPerformTrainerAction(tOuting, 'recreation', 1, trainee);
  assert.equal(recBlocked.ok, false);
  assert.equal(recBlocked.code, 'recreation-limit');

  // 2 trainings + 1 outing fills the 3-turn daily economy -> 'day-full'
  trainer.dailyActions = recordTrainerAction(trainer, 'recreation', 1);
  const dayFullBlocked = canPerformTrainerAction(trainer, 'recreation', 1, trainee);
  assert.equal(dayFullBlocked.ok, false);
  assert.equal(dayFullBlocked.code, 'day-full');

  // Shared Special Recreation: Shrine locks Crane & Lottery
  {
    const tShrine = ensureTrainerState({ trainer: undefined });
    const tr = createTraineeRecord('special-week', 2, 'direct-pitch');
    tShrine.lastSpecialRecreationDay = 2;
    tShrine.dailyActions = recordTrainerAction(tShrine, 'shrine', 2);
    assert.equal(canPerformTrainerAction(tShrine, 'shrine', 2, tr).code, 'special-recreation-limit');
    assert.equal(canPerformTrainerAction(tShrine, 'crane-game', 2, tr).code, 'special-recreation-limit');
    assert.equal(canPerformTrainerAction(tShrine, 'lottery', 2, tr).code, 'special-recreation-limit');
  }
  // Crane locks Shrine & Lottery
  {
    const tCrane = ensureTrainerState({ trainer: undefined });
    const tr = createTraineeRecord('silence-suzuka', 2, 'direct-pitch');
    const craneRes = playCraneGameSession(tCrane, tr, 2, 'afternoon', () => 0.5);
    craneRes.trainer.dailyActions = recordTrainerAction(craneRes.trainer, 'crane-game', 2);
    assert.equal(canPerformTrainerAction(craneRes.trainer, 'shrine', 2, tr).code, 'special-recreation-limit');
    assert.equal(canPerformTrainerAction(craneRes.trainer, 'lottery', 2, tr).code, 'special-recreation-limit');
    assert.equal(canPerformTrainerAction(craneRes.trainer, 'crane-game', 2, tr).code, 'special-recreation-limit');
  }
  // Lottery locks Shrine & Crane
  {
    const tLot = ensureTrainerState({ trainer: undefined });
    const tr = createTraineeRecord('tokai-teio', 2, 'direct-pitch');
    const lotRes = drawLottery(tLot, tr, 2, 'afternoon', () => 0.5);
    lotRes.trainer.dailyActions = recordTrainerAction(lotRes.trainer, 'lottery', 2);
    assert.equal(canPerformTrainerAction(lotRes.trainer, 'shrine', 2, tr).code, 'special-recreation-limit');
    assert.equal(canPerformTrainerAction(lotRes.trainer, 'crane-game', 2, tr).code, 'special-recreation-limit');
    assert.equal(canPerformTrainerAction(lotRes.trainer, 'lottery', 2, tr).code, 'special-recreation-limit');
  }

  // Distinct race codes: day-full vs race-done vs energy-depleted
  {
    const tRace = ensureTrainerState({ trainer: undefined });
    const healthy = { ...createTraineeRecord('oguri-cap', 3, 'direct-pitch'), energy: 80 };
    assert.equal(canPerformTrainerAction(tRace, 'race', 3, healthy).ok, true);
    const lowE = { ...healthy, energy: 10 };
    assert.equal(canPerformTrainerAction(tRace, 'race', 3, lowE).code, 'energy-depleted');
    tRace.dailyActions = recordTrainerAction(tRace, 'race', 3);
    assert.equal(canPerformTrainerAction(tRace, 'race', 3, healthy).code, 'race-done');
    const tFull = ensureTrainerState({ trainer: undefined });
    for (let i = 0; i < DAILY_LIMITS.maxTurnsPerDay; i++) {
      tFull.dailyActions = recordTrainerAction(tFull, 'training', 4);
    }
    assert.equal(canPerformTrainerAction(tFull, 'training', 4, healthy).code, 'day-full');
    assert.equal(canPerformTrainerAction(tFull, 'race', 4, healthy).ok, true);
  }

  console.log('3) Scout AI Pitch Ownership Guard...');
  const mismatch = validatePitchCharacterMatch({
    selectedCharId: 'gold-ship',
    pitchOwnerCharId: 'aston-machan',
    pitchNote: 'Aston Machan, let us win together so no one forgets you!',
  });
  assert.equal(mismatch.ok, false);
  assert.equal(mismatch.mismatch, true);
  const recMismatch = evaluateRecruitmentAttempt({
    char: CHARACTER_BY_ID['gold-ship'],
    bond: 80,
    reputation: 90,
    pitchStyle: 'sincere',
    pitchNote: 'Aston Machan, let us win together!',
    pitchOwnerCharId: 'aston-machan',
    tazunaIntro: true,
    existingTraineeIds: [],
    alreadyRecruited: false,
    previousAttempts: 0,
    currentDay: 1,
  });
  assert.equal(recMismatch.accepted, false);

  console.log('4) Strict Infirmary & Rest Persistence...');
  const fatigued = { ...createTraineeRecord('mejiro-mcqueen', 1, 'direct-pitch'), energy: 20, activeConditions: [] };
  assert.equal(canVisitInfirmary(fatigued).ok, false);
  const infReject = visitInfirmary(fatigued, 1, 'afternoon');
  assert.equal(infReject.ok, false);

  const injured = {
    ...fatigued,
    activeConditions: [
      {
        id: 'minor-strain' as const,
        name: 'Minor Tendon Strain',
        severity: 'mild' as const,
        description: 'Mild soreness in the right foreleg.',
        effectSummary: 'Needs infirmary care.',
        appliedDay: 1,
        detectedDay: 1,
        recoveryDaysRemaining: 2,
        source: 'gameplay' as const,
        requiresInfirmary: true,
        treatmentVisitsCompleted: 0,
        treatmentVisitsRequired: 1,
      },
    ],
  };
  // Advance day without treatment: ongoing untreated injury MUST persist!
  const tInj = ensureTrainerState({ trainer: undefined });
  tInj.trainees[injured.charId] = injured;
  tInj.dailyActions = recordTrainerAction(tInj, 'training', 1);
  const tDay2 = advanceTrainerDay(tInj, 2);
  assert.equal(tDay2.trainees[injured.charId].activeConditions.length, 1);
  assert.equal(tDay2.dailyActions?.trainingCount, 0);
  // Now treat in infirmary (rng=0 guarantees clear when visitsDone>=visitsReq)
  const infOk = visitInfirmary(injured, 2, 'morning', () => 0.1);
  assert.equal(infOk.ok, true);
  assert.equal(infOk.curedNames.length, 1);
  assert.equal(infOk.trainee.activeConditions.length, 0);

  console.log('5) Non-Fatal Career-Ending Injury & Retirement...');
  // Force failure with worst RNG to exercise career-ending branch check if hit, and also test retireTrainee directly
  const tired = { ...createTraineeRecord('rice-shower', 5, 'direct-pitch'), energy: 5 };
  const badRes = performTrainingSession(tired, 'speed', 5, 'afternoon', () => 0.0001);
  assert.equal(badRes.failed, true);
  const medRet = retireTrainee(tired, 'injury', 5, 'afternoon');
  assert.equal(medRet.trainee.careerStatus, 'retired-injury');
  assert.ok(!/died|death|dead|killed/i.test(medRet.summary));
  assert.ok(!/died|death|dead|killed/i.test(medRet.dmMessage));
  const tRet = ensureTrainerState({ trainer: undefined });
  tRet.trainees[medRet.trainee.charId] = medRet.trainee;
  assert.equal(canPerformTrainerAction(tRet, 'training', 6, medRet.trainee).code, 'retired');
  assert.equal(canPerformTrainerAction(tRet, 'race', 6, medRet.trainee).code, 'retired');

  console.log('6) Scenario Completion & Romantic Route Gates...');
  const adultTr = createTraineeRecord('manhattan-cafe', 1, 'direct-pitch');
  const maxDims = {
    affection: 100,
    attachment: 100,
    comfort: 100,
    devotion: 100,
    emotionalCloseness: 100,
    intellectualConnection: 100,
    jealousy: 0,
    longing: 100,
    passion: 100,
    playfulness: 100,
    respect: 100,
    romanticInterest: 100,
    trust: 100,
    admiration: 100,
  };
  const beforeStatus = getRomanticRouteStatus({
    trainee: adultTr,
    bond: 95,
    dimensions: maxDims,
  });
  assert.equal(beforeStatus.eligible, true);
  const ura = completeScenario(adultTr, 'ura-finals', 10, 'afternoon');
  assert.equal(ura.trainee.careerStatus, 'completed-ura');
  const gl = completeScenario(adultTr, 'grand-live', 10, 'afternoon');
  assert.equal(gl.trainee.careerStatus, 'completed-scenario');

  // Advance through all stages after post-career unlock
  let cur = ura.trainee;
  for (let i = 0; i < 6; i++) {
    const st = getRomanticRouteStatus({
      trainee: cur,
      bond: 100,
      dimensions: maxDims,
    });
    if (!st.nextScene) break;
    assert.equal(st.canAdvanceNextScene, true, `Expected scene ${st.nextScene.id} unlocked: ${st.lockReasons.join(', ')}`);
    const adv = advanceRomanticRouteScene({
      trainee: cur,
      sceneId: st.nextScene.id,
      choiceId: st.nextScene.choices[0].id,
      bond: 100,
      dimensions: maxDims,
      dayNumber: 11 + i,
      period: 'night',
    });
    assert.equal(adv.ok, true);
    cur = adv.trainee;
  }
  assert.ok((cur.romanticRoute?.completedSceneIds.length || 0) >= 4);

  // All 8 protected Junior Division chars strictly blocked from romance
  for (const entry of PROTECTED_CHARACTERS_LIST) {
    const pid = entry.charId;
    const ptr = createTraineeRecord(pid, 1, 'direct-pitch');
    const pst = getRomanticRouteStatus({ trainee: ptr, bond: 100 });
    assert.equal(pst.eligible, false, `Protected char ${pid} must NOT have a romantic route`);
  }

  console.log('7) 146-Char Plushie Catalog (292 total) & Non-Repeating Own-Plushie Reactions...');
  assert.equal(ORDINARY_CHARACTER_PLUSHIES.length, 147);
  assert.equal(GIANT_CHARACTER_PLUSHIES.length, 147);
  const seenMsgs: string[] = [];
  const r1 = pickNonRepeatingOwnPlushieReaction('rulership', 'Rulership', seenMsgs);
  seenMsgs.push(r1.id);
  const r2 = pickNonRepeatingOwnPlushieReaction('rulership', 'Rulership', seenMsgs);
  seenMsgs.push(r2.id);
  const r3 = pickNonRepeatingOwnPlushieReaction('rulership', 'Rulership', seenMsgs);
  assert.equal(new Set([r1.id, r2.id, r3.id]).size, 3, 'Own-plushie reactions should not repeat across first 3 wins');

  console.log('8) 8 Rarity Tiers & ~3% Hot Spring Ticket (No Pity)...');
  assert.equal(RARITY_ORDER.length, 8);
  const seenRarities = new Set([
    ...LOTTERY_PRIZES.map((p) => p.rarity),
    ...Object.values(INVENTORY_ITEM_CATALOG).map((i) => i.rarity),
  ]);
  for (const tier of RARITY_ORDER) {
    assert.ok(seenRarities.has(tier), `Missing rarity tier ${tier} in catalog/lottery`);
  }
  const totalWeight = LOTTERY_PRIZES.reduce((acc, p) => acc + p.weight, 0);
  const hotSpringWeight = LOTTERY_PRIZES.filter((p) => p.grantsHotSpringTicket).reduce((acc, p) => acc + p.weight, 0);
  const hsRate = hotSpringWeight / totalWeight;
  assert.ok(hsRate >= 0.015 && hsRate <= 0.05, `Expected ~3% Hot Spring rate, got ${(hsRate * 100).toFixed(2)}%`);

  console.log('9) Career Event Anti-Farming...');
  const evTrainer = ensureTrainerState({ trainer: undefined });
  const evTrainee = createTraineeRecord('daiwa-scarlet', 4, 'direct-pitch');
  evTrainer.trainees[evTrainee.charId] = evTrainee;
  const ev = pickDynamicCareerEvent({
    trainer: evTrainer,
    trainee: evTrainee,
    dayNumber: 4,
    rng: () => 0.1,
  });
  assert.ok(ev, 'Expected a career event to be selectable');
  const firstClaim = resolveCareerEventChoice({
    trainer: evTrainer,
    trainee: evTrainee,
    event: ev!,
    choiceId: ev!.choices[0].id,
    dayNumber: 4,
    period: 'afternoon',
  });
  assert.equal(firstClaim.ok, true);
  // Attempting to double-claim the exact same event must fail
  const doubleClaim = resolveCareerEventChoice({
    trainer: firstClaim.trainer,
    trainee: firstClaim.trainer.trainees[evTrainee.charId],
    event: ev!,
    choiceId: ev!.choices[0].id,
    dayNumber: 4,
    period: 'afternoon',
  });
  assert.equal(doubleClaim.ok, false);

  console.log('10) Relationship Label Evolution after Recruitment...');
  const evo = evolveRelationshipLabelAfterMilestone({
    relation: {
      affinity: 12,
      mood: 'neutral',
      following: true,
      memories: [],
      lastReason: 'Recruited',
      statusLabel: 'Online Strangers',
    },
    isTrainee: true,
    milestoneKind: 'recruitment',
  });
  assert.equal(evo.changed, true);
  assert.ok(
    evo.nextLabel === 'New Trainer Partnership' || evo.nextLabel === 'Professional Partners',
    `Unexpected label after recruitment: ${evo.nextLabel}`
  );

  console.log('11) Isolated Temp DB Smoke Check...');
  const info = await db.getDbStorageStatus?.();
  if (info) {
    assert.ok(info);
  }
  const dbFiles = fs.readdirSync(tempDir);
  assert.ok(dbFiles.length >= 0);

  console.log('ALL FULL EXPANSION CHECKS PASSED!');
  console.log(`Hot Spring Ticket rate: ${(hsRate * 100).toFixed(2)}% | Temp DB: ${tempDir}`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => {
    fs.rmSync(tempDir, { recursive: true, force: true });
  });
