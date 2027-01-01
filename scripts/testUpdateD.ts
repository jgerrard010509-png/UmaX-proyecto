/**
 * Isolated Update D Verification Suite
 * Tests:
 * 1. Expanded Japanese (154) & International (315) race calendar = 469 total, zero dupes, full metadata sanity.
 * 2. Historical career objectives across all 146 Umamusume (strict WIN/CHALLENGE/CONTEND honesty).
 * 3. Enhanced validateCareerObjectivesAgainstCalendar() reporting zero broken refs, dupes, or calendar issues.
 * 4. Global female pronoun consistency across all 146 entries in characterObjectives.ts.
 * 5. Automatic mandatory overseas invitations (generation, proactive day-advance surfacing, cap immunity,
 *    declined refresh, injury blocker, same-country extension with 0 fatigue, cross-country guard,
 *    multi-race campaign, trainee switching isolation, mandatory race-day lock, +30d Extend Stay,
 *    and premature-return protection).
 *
 * Uses an isolated temp directory — NEVER touches data/umax-db.json.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'umax-update-d-'));
process.env.UMAX_DATA_DIR = tmpDir;

const { JRA_RACE_CALENDAR } = await import('../src/data/racesLorebook.js');
const {
  ALL_RACES_CALENDAR,
  INTERNATIONAL_COUNTRIES,
  INTERNATIONAL_RACE_CALENDAR,
  getAnyRaceById,
} = await import('../src/data/trainer/internationalRaces.js');
const {
  CHARACTER_OBJECTIVES_BY_ID,
  CHARACTER_OBJECTIVES_LIST,
  validateCareerObjectivesAgainstCalendar,
} = await import('../src/data/trainer/characterObjectives.js');
const {
  acceptInternationalInvitation,
  advanceTrainerDay,
  canAdvanceTrainerDay,
  createInitialTrainerState,
  createTraineeRecord,
  declineInternationalInvitation,
  extendOverseasTrip,
  formatMandatoryRaceBlockMessage,
  generateInternationalInvitationsForTrainee,
  getMandatoryCareerRacesDueToday,
  getRaceEligibility,
  getUpcomingMandatoryOverseasRaces,
  initializeTraineeExtras,
} = await import('../src/utils/trainerEngine.js');
const { dayNumberToSimDate } = await import('../src/utils/simulationCalendar.js');

const EPOCH = '2026-01-01';

function findDayForRace(raceId: string): number {
  const race = getAnyRaceById(raceId);
  assert.ok(race, `Missing race ${raceId}`);
  for (let d = 1; d <= 366; d++) {
    const sim = dayNumberToSimDate(d, EPOCH);
    if (sim.month === race.month && sim.day === race.day) return d;
  }
  throw new Error(`Could not locate day for race ${raceId}`);
}

let passed = 0;
async function test(name: string, fn: () => void | Promise<void>) {
  await fn();
  passed += 1;
  console.log(`  PASS  ${name}`);
}

console.log('\n=== UmaX Update D Verification Suite ===\n');

await test('1. Enhanced calendar & objective validation passes with zero errors (154 JP + 315 Intl = 469)', () => {
  const val = validateCareerObjectivesAgainstCalendar();
  assert.equal(val.valid, true, JSON.stringify(val));
  assert.equal(val.totalCharacters, 147);
  assert.deepEqual(val.brokenReferences, []);
  assert.deepEqual(val.duplicateObjectiveIds, []);
  assert.deepEqual(val.duplicateRaceIds, []);
  assert.deepEqual(val.calendarIssues, []);
  assert.equal(JRA_RACE_CALENDAR.length, 154);
  assert.equal(INTERNATIONAL_RACE_CALENDAR.length, 315);
  assert.equal(ALL_RACES_CALENDAR.length, 469);
  assert.equal(INTERNATIONAL_COUNTRIES.length, 11);

  const requiredJp = [
    'alexandrite-stakes',
    'kinko-sho',
    'aichi-hai',
    'hanshin-himba-stakes',
    'hakodate-kinen',
    'tokai-stakes',
    'kokura-kinen',
    'sapporo-nisai-stakes',
    'tck-jo-o-hai',
    'kawasaki-kinen',
    'diolite-kinen',
    'kashiwa-kinen',
    'empress-hai',
    'teio-sho',
    'breeders-gold-cup',
    'nippon-tv-hai',
    'japan-dirt-classic',
    'ladies-prelude',
    'mile-championship-nambu-hai',
    'jbc-nisai-yushun',
    'jbc-ladies-classic',
    'jbc-sprint',
    'jbc-classic',
    'zen-nippon-nisai-yushun',
    'tokyo-daishoten',
  ];
  for (const id of requiredJp) {
    assert.ok(getAnyRaceById(id), `Missing new JP race: ${id}`);
  }

  const requiredIntl = [
    'san-luis-rey-stakes',
    'jockey-club-gold-cup',
    'prix-noailles',
    'sandown-mile',
    'solonaway-stakes',
    'badener-meile',
    'waikato-cup',
    'gauteng-guineas',
    'peter-pan-stakes',
    'wood-memorial',
  ];
  for (const id of requiredIntl) {
    assert.ok(getAnyRaceById(id), `Missing required intl race: ${id}`);
  }
});

await test('2. Historical objective spot checks (WIN / CHALLENGE / CONTEND honesty)', () => {
  // Marche Lorraine: real NAR/US races only, zero fabricated entries
  const ml = CHARACTER_OBJECTIVES_BY_ID['marche-lorraine'].career;
  const mlRaces = new Set(ml.map((o) => o.targetRaceId).filter(Boolean));
  for (const real of [
    'breeders-cup-distaff',
    'empress-hai',
    'tck-jo-o-hai',
    'breeders-gold-cup',
    'ladies-prelude',
    'jbc-ladies-classic',
    'heian-stakes',
    'saudi-cup',
  ]) {
    assert.ok(mlRaces.has(real), `Marche Lorraine missing real race: ${real}`);
  }
  for (const bogus of ['la-canada-stakes', 'gulfstream-park-oaks', 'sirius-stakes', 'antares-stakes', 'february-stakes']) {
    assert.ok(!mlRaces.has(bogus), `Marche Lorraine must not include unrun race: ${bogus}`);
  }

  // Casino Drive: Peter Pan Stakes (separate from Wood Memorial), Alexandrite, no Musashino dup
  const cd = CHARACTER_OBJECTIVES_BY_ID['casino-drive'].career;
  const cdIds = cd.map((o) => o.id);
  assert.equal(new Set(cdIds).size, cdIds.length, 'Casino Drive must have unique objective IDs');
  assert.equal(cd.find((o) => o.id === 'cd-c1')?.targetRaceId, 'peter-pan-stakes');
  assert.ok(cd.some((o) => o.targetRaceId === 'alexandrite-stakes'));
  assert.ok(!cd.some((o) => o.targetRaceId === 'musashino-stakes'), 'Casino Drive did not run Musashino Stakes');

  // Forever Young: 11 career goals including Jockey Club Gold Cup & Tokyo Daishoten
  const fy = CHARACTER_OBJECTIVES_BY_ID['forever-young'].career;
  assert.equal(fy.length, 11);
  assert.ok(fy.some((o) => o.targetRaceId === 'jockey-club-gold-cup'));
  assert.ok(fy.some((o) => o.targetRaceId === 'tokyo-daishoten'));

  // Dantsu Flame: Satsuki Sho 2nd is Challenge, not Win
  const dfSatsuki = CHARACTER_OBJECTIVES_BY_ID['dantsu-flame'].career.find((o) => o.targetRaceId === 'satsuki-sho');
  assert.ok(dfSatsuki && !/^Win /i.test(dfSatsuki.title), `Dantsu Flame Satsuki Sho must not say Win: ${dfSatsuki?.title}`);

  // Narita Taishin: Takarazuka Kinen 2nd is Challenge, not Win
  const ntTakara = CHARACTER_OBJECTIVES_BY_ID['narita-taishin'].career.find((o) => o.targetRaceId === 'takarazuka-kinen');
  assert.ok(ntTakara && !/^Win /i.test(ntTakara.title), `Narita Taishin Takarazuka Kinen must not say Win: ${ntTakara?.title}`);

  // Admire Groove: Hanshin Himba Stakes win, no Sapporo Kinen mistake
  const ag = CHARACTER_OBJECTIVES_BY_ID['admire-groove'].career;
  assert.ok(ag.some((o) => o.targetRaceId === 'hanshin-himba-stakes'));
  assert.ok(!ag.some((o) => o.targetRaceId === 'sapporo-kinen'));

  // Haru Urara Negishi Stakes framed clearly as aspirational dream
  const huC4 = CHARACTER_OBJECTIVES_BY_ID['haru-urara'].career.find((o) => o.id === 'hu-c4');
  assert.ok(huC4 && /Dream/i.test(huC4.description), 'Haru Urara Negishi Stakes must read as aspirational dream');

  // Dirt legends cover newly added NAR JpnI/II/III fixtures
  for (const [cid, expectedRace] of [
    ['copano-rickey', 'kashiwa-kinen'],
    ['hokko-tarumae', 'kawasaki-kinen'],
    ['smart-falcon', 'tokyo-daishoten'],
    ['wonder-acute', 'teio-sho'],
    ['furioso', 'diolite-kinen'],
    ['espoir-city', 'mile-championship-nambu-hai'],
  ] as const) {
    assert.ok(
      CHARACTER_OBJECTIVES_BY_ID[cid].career.some((o) => o.targetRaceId === expectedRace),
      `${cid} missing ${expectedRace}`
    );
  }

  // Symboli Rudolf includes San Luis Rey Stakes
  assert.ok(CHARACTER_OBJECTIVES_BY_ID['symboli-rudolf'].career.some((o) => o.targetRaceId === 'san-luis-rey-stakes'));
});

await test('3. Global female pronoun consistency across all 146 character objective entries', () => {
  const raw = fs.readFileSync(path.resolve('src/data/trainer/characterObjectives.ts'), 'utf8');
  const hits = raw.match(/\b(he|his|him|himself)\b/gi) || [];
  assert.equal(hits.length, 0, `Found unexpected masculine pronouns in characterObjectives.ts: ${hits.join(', ')}`);

  const tt = JSON.stringify(CHARACTER_OBJECTIVES_BY_ID['tsurumaru-tsuyoshi']);
  assert.ok(tt.includes('Keep Her Delicate Body Whole'), 'tsurumaru-tsuyoshi title must use Her');
  assert.ok(tt.includes('Prove Her Heart Beats Frailty'), 'tsurumaru-tsuyoshi title must use Her');

  const dj = JSON.stringify(CHARACTER_OBJECTIVES_BY_ID['dream-journey']);
  assert.ok(dj.includes('her sister Orfevre'), 'dream-journey should refer to sister Orfevre');

  const totalCount = CHARACTER_OBJECTIVES_LIST.reduce(
    (sum, b) => sum + b.career.length + b.personal.length + b.hidden.length + b.legacy.length,
    0
  );
  assert.equal(totalCount, 1983);
});

await test('4. Mandatory overseas invitations auto-generate, bypass 4-invite cap, and link objective IDs', () => {
  for (const [charId, raceId, country] of [
    ['orfevre', 'prix-arc-de-triomphe', 'France'],
    ['el-condor-pasa', 'grand-prix-de-saint-cloud', 'France'],
    ['forever-young', 'saudi-cup', 'Saudi Arabia'],
    ['zenno-rob-roy', 'juddmonte-international', 'United Kingdom'],
    ['marche-lorraine', 'breeders-cup-distaff', 'United States'],
    ['casino-drive', 'peter-pan-stakes', 'United States'],
  ] as const) {
    const raceDay = findDayForRace(raceId);
    const checkDay = Math.max(1, raceDay - 35);
    const baseTrainee = createTraineeRecord(charId, 1, 'direct-pitch');
    // Seed 4 dummy pending optional invitations to prove mandatory bypasses cap!
    baseTrainee.internationalInvitations = [1, 2, 3, 4].map((n) => ({
      id: `opt-${n}`,
      charId,
      invitationType: 'single-race' as const,
      title: `Optional Filler ${n}`,
      country: 'Germany',
      description: 'Filler',
      targetRaceIds: ['badener-meile'],
      issuedDay: checkDay,
      expiresDay: checkDay + 30,
      travelDurationDays: 2,
      seasonLengthDays: 30,
      status: 'pending' as const,
      prestigeReason: 'Filler',
    }));

    const upcoming = getUpcomingMandatoryOverseasRaces(baseTrainee, checkDay, EPOCH, 120);
    assert.ok(upcoming.some((u) => u.race.id === raceId), `${charId} should see upcoming mandatory ${raceId}`);

    const res = generateInternationalInvitationsForTrainee({
      trainee: baseTrainee,
      reputation: 0, // zero reputation must NOT block mandatory objectives
      dayNumber: checkDay,
      epochDateKey: EPOCH,
      mandatoryOnly: true,
    });
    const mandInv = res.newInvitations.find(
      (i) => i.country === country && i.targetRaceIds.includes(raceId)
    );
    assert.ok(mandInv, `${charId} should receive mandatory invite for ${raceId} in ${country}`);
    assert.equal(mandInv.isMandatoryForObjective, true);
    assert.ok((mandInv.linkedObjectiveIds?.length || 0) >= 1);
  }
});

await test('5. advanceTrainerDay proactively issues mandatory overseas invites and handles declined refresh', () => {
  const arcDay = findDayForRace('prix-arc-de-triomphe');
  const startDay = Math.max(1, arcDay - 40);
  const trainer = createInitialTrainerState();
  trainer.trainees['orfevre'] = createTraineeRecord('orfevre', 1, 'direct-pitch');

  const advanced = advanceTrainerDay(trainer, startDay + 1, {
    currentDay: startDay,
    epochDateKey: EPOCH,
  });
  const orf = advanced.trainees['orfevre'];
  const arcInv = (orf.internationalInvitations || []).find(
    (i) => i.isMandatoryForObjective && i.targetRaceIds.includes('prix-arc-de-triomphe')
  );
  assert.ok(arcInv, 'advanceTrainerDay must proactively surface mandatory Arc invite for Orfevre');

  // Decline it, then force-refresh manually -> must re-surface!
  const dec = declineInternationalInvitation(orf, arcInv.id);
  assert.equal(dec.ok, true);
  const refreshed = generateInternationalInvitationsForTrainee({
    trainee: dec.trainee,
    reputation: 0,
    dayNumber: startDay + 1,
    epochDateKey: EPOCH,
    forceRefreshMandatory: true,
  });
  assert.ok(
    refreshed.newInvitations.some((i) => i.isMandatoryForObjective && i.targetRaceIds.includes('prix-arc-de-triomphe')),
    'Manual refresh must re-surface declined mandatory invite'
  );

  // Within 60 days, even automatic mandatory generation re-surfaces after decline
  const closeRefresh = generateInternationalInvitationsForTrainee({
    trainee: dec.trainee,
    reputation: 0,
    dayNumber: startDay + 2,
    epochDateKey: EPOCH,
    mandatoryOnly: true,
  });
  assert.ok(
    closeRefresh.newInvitations.some((i) => i.isMandatoryForObjective && i.targetRaceIds.includes('prix-arc-de-triomphe')),
    'Urgent mandatory race within 60d must re-surface invite automatically'
  );
});

await test('6. Travel edge cases: injury block, low energy warning, same-country 0-fatigue extension, cross-country block, isolation', () => {
  const peterPanDay = findDayForRace('peter-pan-stakes');
  const day = Math.max(1, peterPanDay - 20);
  const cd = createTraineeRecord('casino-drive', 1, 'direct-pitch');
  const fy = createTraineeRecord('forever-young', 1, 'direct-pitch');

  // Generate for Casino Drive only — Forever Young stays untouched (trainee isolation)
  const cdGen = generateInternationalInvitationsForTrainee({
    trainee: cd,
    reputation: 0,
    dayNumber: day,
    epochDateKey: EPOCH,
    mandatoryOnly: true,
  });
  const usInv = cdGen.newInvitations.find((i) => i.country === 'United States');
  assert.ok(usInv);
  assert.equal((fy.internationalInvitations || []).length, 0);

  // Injury blocks departure
  const injured = initializeTraineeExtras({
    ...cdGen.trainee,
    activeConditions: [
      {
        id: 'minor-strain',
        name: 'Mild Tendon Strain',
        effectSummary: 'Needs rest before travel or racing',
        detectedDay: day,
        severity: 'moderate',
        blocksTraining: true,
        blocksRacing: true,
        inInfirmary: true,
        recoveryDaysRemaining: 3,
        source: 'gameplay',
      },
    ],
  });
  const injAttempt = acceptInternationalInvitation({
    trainee: injured,
    invitationId: usInv.id,
    dayNumber: day,
  });
  assert.equal(injAttempt.ok, false);
  assert.match(injAttempt.reason || '', /Infirmary|sidelined/i);

  // Very low energy warns instead of soft-locking
  const tired = { ...cdGen.trainee, energy: 4 };
  const tiredAttempt = acceptInternationalInvitation({
    trainee: tired,
    invitationId: usInv.id,
    dayNumber: day,
  });
  assert.equal(tiredAttempt.ok, true);
  assert.equal(tiredAttempt.trainee.energy, 0);
  assert.match(tiredAttempt.dialogue, /Exhausted|resting/i);

  // Already overseas in SAME country: adds second campaign with 0 extra travel fatigue
  const secondUsInv = {
    ...usInv,
    id: 'inv-us-second',
    title: 'US Second Objective',
    targetRaceIds: ['belmont-stakes'],
    status: 'pending' as const,
    seasonLengthDays: 90,
  };
  const withSecond = {
    ...tiredAttempt.trainee,
    internationalInvitations: [secondUsInv, ...(tiredAttempt.trainee.internationalInvitations || [])],
  };
  const sameCountry = acceptInternationalInvitation({
    trainee: withSecond,
    invitationId: 'inv-us-second',
    dayNumber: day + 1,
  });
  assert.equal(sameCountry.ok, true);
  assert.equal(sameCountry.energyCost, 0);
  assert.ok(sameCountry.trip?.targetRaceIds.includes('belmont-stakes'));

  // Already overseas in DIFFERENT country: cleanly blocked
  const frInv = {
    ...usInv,
    id: 'inv-fr-conflict',
    country: 'France',
    title: 'France Conflict',
    targetRaceIds: ['prix-arc-de-triomphe'],
    status: 'pending' as const,
  };
  const withFr = {
    ...sameCountry.trainee,
    internationalInvitations: [frInv, ...(sameCountry.trainee.internationalInvitations || [])],
  };
  const diffCountry = acceptInternationalInvitation({
    trainee: withFr,
    invitationId: 'inv-fr-conflict',
    dayNumber: day + 1,
  });
  assert.equal(diffCountry.ok, false);
  assert.match(diffCountry.reason || '', /Return to Japan/i);
});

await test('7. Mandatory overseas race day lock, actionable message, +30d Extend Stay, and premature-return protection', () => {
  const arcDay = findDayForRace('prix-arc-de-triomphe');
  const trainer = createInitialTrainerState();
  const orf = createTraineeRecord('orfevre', 1, 'direct-pitch');
  trainer.trainees['orfevre'] = orf;

  // On Arc day while still in Japan -> advancing day is blocked with actionable travel hint
  const dueJapan = getMandatoryCareerRacesDueToday(trainer, arcDay, EPOCH);
  assert.ok(dueJapan.some((d) => d.race.id === 'prix-arc-de-triomphe'));
  const guardJapan = canAdvanceTrainerDay(trainer, arcDay, EPOCH);
  assert.equal(guardJapan.allowed, false);
  assert.match(formatMandatoryRaceBlockMessage(dueJapan), /France|International Invitations/i);

  // Move Orfevre to France for the Arc -> eligible & still locked until completed
  const arcRace = getAnyRaceById('prix-arc-de-triomphe')!;
  const orfInFrance = {
    ...orf,
    raceHistory: [
      {
        id: 'orf-debut',
        occurrenceKey: 'make-debut::1',
        raceId: 'make-debut',
        raceName: 'Make Debut',
        grade: 'Debut' as const,
        country: 'Japan',
        racetrack: 'Hanshin',
        surface: 'Turf' as const,
        distance: '1600m Turf',
        isInternational: false,
        year: 1,
        month: 6,
        day: 1,
        finishPosition: 1,
        fieldSize: 12,
        status: 'won' as const,
        notableRivals: [],
        triggeredSkills: [],
        rewards: { skillPointsGain: 35, bondDelta: 1.5, reputationDelta: 2, statGain: {} },
        conditions: { weather: 'Sunny' as const, trackCondition: 'Firm' as const, paceTempo: 'Standard' as const },
        encouragementChoice: 'calm' as const,
        score: 750,
        recordedAt: new Date().toISOString(),
        dayNumber: 1,
      },
    ],
    currentLocationCountry: 'France',
    overseasTrip: {
      active: true,
      country: 'France',
      invitationId: 'inv-fr-arc',
      seasonLabel: 'French Arc Campaign',
      departDay: arcDay - 20,
      returnDay: arcDay - 20 + 25,
      targetRaceIds: ['prix-arc-de-triomphe'],
      acclimationLevel: 90,
      travelFatigueApplied: true,
      culturalNotes: [],
    },
  };
  const elig = getRaceEligibility({
    trainee: orfInFrance,
    race: arcRace,
    dayNumber: arcDay,
    epochDateKey: EPOCH,
    trainer,
  });
  assert.equal(elig.canEnter, true, `Expected eligible in France on Arc day, got: ${elig.reason}`);

  // Premature auto-return check: trip ends 25 days before Arc -> auto-extends instead of flying home!
  const beforeArcDay = arcDay - 25;
  const trainerPre = createInitialTrainerState();
  trainerPre.trainees['orfevre'] = {
    ...orfInFrance,
    overseasTrip: {
      ...orfInFrance.overseasTrip,
      departDay: beforeArcDay - 10,
      returnDay: beforeArcDay,
    },
  };
  const ticked = advanceTrainerDay(trainerPre, beforeArcDay, {
    currentDay: beforeArcDay - 1,
    epochDateKey: EPOCH,
  });
  assert.equal(ticked.trainees['orfevre'].overseasTrip?.active, true);
  assert.equal(ticked.trainees['orfevre'].currentLocationCountry, 'France');

  // +30d Extend Stay works cleanly
  const ext = extendOverseasTrip(ticked.trainees['orfevre'], 30, beforeArcDay);
  assert.equal(ext.ok, true);
  assert.equal(ext.addedDays, 30);
});

fs.rmSync(tmpDir, { recursive: true, force: true });
console.log(`\nALL ${passed}/${passed} UPDATE D CHECKS PASSED!\n`);
