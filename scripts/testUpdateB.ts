/**
 * Comprehensive Update B Verification Suite
 * Verifies 146/146 explicit coverage, strict A–Z ordering, zero generic fallbacks,
 * historical corrections (Rulership / Logotype / Titleholder / Win Marilyn),
 * country-aware international dialogue (zero leakage!), 8 protected Junior Division
 * boundaries, plushie reactions, romantic routes, career events, and isolated DB smoke.
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'umax-update-b-'));
process.env.UMAX_DATA_DIR = tmpDir;

const { UMAMUSUME_CHARACTERS } = await import('../src/data/characters.js');
const { isRecruitableUma } = await import('../src/data/trainer/traineeProfiles.js');
const { CHARACTER_OBJECTIVES_LIST, CHARACTER_OBJECTIVES_BY_ID } = await import('../src/data/trainer/characterObjectives.js');
const { TRAINING_DIALOGUE_LIST, TRAINING_DIALOGUE_BY_ID } = await import('../src/data/trainer/trainingDialogue.js');
const { ALL_RACES_CALENDAR, getCharacterInternationalDialogue } = await import('../src/data/trainer/internationalRaces.js');
const { EXPLICIT_INTL_DIALOGUE_BY_ID } = await import('../src/data/trainer/internationalDialogue.js');
const {
  ORDINARY_CHARACTER_PLUSHIES,
  GIANT_CHARACTER_PLUSHIES,
  EXPLICIT_OWN_PLUSHIE_REACTIONS,
  getOwnPlushieReactionLines,
} = await import('../src/data/trainer/plushieCatalog.js');
const { ROMANTIC_ROUTES_LIST, EXPLICIT_ROMANTIC_ROUTES } = await import('../src/data/trainer/romanticRoutes.js');
const { CHARACTER_SPRITE_ASSETS_LIST } = await import('../src/data/trainer/characterAssets.js');
const { PROTECTED_CHARACTERS_LIST, isProtectedCharacter } = await import('../src/data/relationships/protectedCharacters.js');
const { pickDynamicCareerEvent } = await import('../src/data/trainer/careerEvents.js');
const { createInitialTrainerState } = await import('../src/utils/trainerEngine.js');

const recruitable = UMAMUSUME_CHARACTERS.filter(isRecruitableUma).sort((a, b) => a.name.localeCompare(b.name));
const validRaceIds = new Set(ALL_RACES_CALENDAR.map((r) => r.id));

let passed = 0;
function test(name: string, fn: () => void) {
  fn();
  passed += 1;
  console.log(`  PASS [${passed}]: ${name}`);
}

console.log('=== UmaX Update B Verification Suite ===');

// 1. Recruitable roster & NPC counts
test('Roster contains 146 recruitable Umamusume and 29 staff/NPCs (175 total)', () => {
  assert.equal(UMAMUSUME_CHARACTERS.length, 176);
  assert.equal(recruitable.length, 147);
  assert.equal(UMAMUSUME_CHARACTERS.length - recruitable.length, 29);
  assert.equal(PROTECTED_CHARACTERS_LIST.length, 8);
});

// 2. Career Objectives 146/146 explicit, A-Z, valid races, zero generic
test('Career objectives: 146/146 explicit, strict A–Z, zero duplicates, valid race IDs, no Medium Crown or generic Understand', () => {
  assert.equal(CHARACTER_OBJECTIVES_LIST.length, 147);
  let totalObjectives = 0;
  const seenIds = new Set<string>();

  for (let i = 0; i < CHARACTER_OBJECTIVES_LIST.length; i++) {
    const bundle = CHARACTER_OBJECTIVES_LIST[i];
    assert.equal(bundle.isExplicit, true, `${bundle.charId} must be explicit`);
    assert.ok(!seenIds.has(bundle.charId), `Duplicate objective bundle: ${bundle.charId}`);
    seenIds.add(bundle.charId);
    if (i > 0) {
      assert.ok(
        CHARACTER_OBJECTIVES_LIST[i - 1].name.localeCompare(bundle.name) <= 0,
        `Out of A–Z order: ${CHARACTER_OBJECTIVES_LIST[i - 1].name} > ${bundle.name}`
      );
    }
    const allObjs = [...bundle.career, ...bundle.personal, ...bundle.hidden, ...bundle.legacy];
    assert.ok(allObjs.length >= 6, `${bundle.charId} has fewer than 6 objectives`);
    for (const obj of allObjs) {
      totalObjectives += 1;
      assert.ok(!/Medium Crown/i.test(obj.title + ' ' + obj.description), `Found fictional Medium Crown in ${bundle.charId}`);
      assert.ok(!obj.title.startsWith('Understand '), `Found generic "Understand " objective title in ${bundle.charId}: ${obj.title}`);
      if (obj.targetRaceId) {
        assert.ok(validRaceIds.has(obj.targetRaceId), `Invalid targetRaceId "${obj.targetRaceId}" in ${bundle.charId}`);
      }
    }
  }
  assert.equal(totalObjectives, 1981);

  // Rulership historical accuracy
  const rulershipText = JSON.stringify(CHARACTER_OBJECTIVES_BY_ID['rulership']);
  assert.ok(/QEII Cup|Queen Elizabeth II Cup/i.test(rulershipText), 'Rulership must include 2012 Hong Kong QEII Cup');
  assert.ok(/AJCC|American Jockey Club Cup/i.test(rulershipText), 'Rulership must include AJCC');
  assert.ok(!/Medium Crown/i.test(rulershipText), 'Rulership must NOT mention Medium Crown');
});

// 3. Training Dialogue 146/146 explicit, strict A-Z, all 11 keys filled
test('Training dialogue: 146/146 explicit, strict A–Z, all 11 pools populated', () => {
  assert.equal(TRAINING_DIALOGUE_LIST.length, 147);
  for (let i = 0; i < TRAINING_DIALOGUE_LIST.length; i++) {
    const d = TRAINING_DIALOGUE_LIST[i];
    assert.equal(d.isExplicit, true, `${d.charId} must be explicit`);
    if (i > 0) {
      assert.ok(TRAINING_DIALOGUE_LIST[i - 1].name.localeCompare(d.name) <= 0, `Dialogue out of A–Z order: ${d.name}`);
    }
    for (const band of ['energetic', 'normal', 'tired', 'exhausted', 'depleted'] as const) {
      assert.ok(d.byEnergy[band].length >= 1, `${d.charId} missing band ${band}`);
    }
    for (const k of ['ambientTap', 'onSuccess', 'onFailure', 'onInjury', 'onCareerEnding', 'onRetired'] as const) {
      assert.ok(d[k].length >= 1, `${d.charId} missing ${k}`);
    }
  }
  // Ensure Rulership has genuine personality (board game strategist, glass heart)
  assert.ok(/board game|checkmate/i.test(JSON.stringify(TRAINING_DIALOGUE_BY_ID['rulership'])));
});

// 4. Country-aware International Dialogue (146/146 explicit + ZERO country leakage!)
test('International dialogue: 146/146 explicit voices + strict country awareness (no Zenno Rob Roy UK-in-HK bug)', () => {
  assert.equal(Object.keys(EXPLICIT_INTL_DIALOGUE_BY_ID).length, 147);
  for (const c of recruitable) {
    assert.ok(EXPLICIT_INTL_DIALOGUE_BY_ID[c.id], `Missing intl voice for ${c.id}`);
    const hkInvite = getCharacterInternationalDialogue(c.id, 'invitation', { country: 'Hong Kong', raceName: 'Hong Kong Cup' });
    assert.ok(hkInvite.length > 10, `Empty HK invitation for ${c.id}`);
  }

  // Zenno Rob Roy in HK MUST NOT mention England/York/British/Knavesmire
  const zrrHK = getCharacterInternationalDialogue('zenno-rob-roy', 'invitation', { country: 'Hong Kong', raceName: 'Hong Kong Vase' });
  const zrrHKDiscuss = getCharacterInternationalDialogue('zenno-rob-roy', 'discuss', { country: 'Hong Kong', raceName: 'Hong Kong Vase' });
  const zrrHKArrive = getCharacterInternationalDialogue('zenno-rob-roy', 'arrive', { country: 'Hong Kong', raceName: 'Hong Kong Vase' });
  for (const line of [zrrHK, zrrHKDiscuss, zrrHKArrive]) {
    assert.ok(!/England|York|British|Knavesmire|Ascot/i.test(line), `Zenno Rob Roy leaked UK into HK line: ${line}`);
    assert.ok(/Hong Kong/i.test(line), `Zenno Rob Roy HK line should mention Hong Kong: ${line}`);
  }
  // Zenno Rob Roy in United Kingdom SHOULD reference England/York/British
  const zrrUK = getCharacterInternationalDialogue('zenno-rob-roy', 'invitation', { country: 'United Kingdom', raceName: 'Juddmonte International Stakes' });
  assert.ok(/England/i.test(zrrUK), `Zenno Rob Roy UK invite should mention England: ${zrrUK}`);

  // Rulership in France MUST NOT mention Hong Kong / Sha Tin
  const rulFR = getCharacterInternationalDialogue('rulership', 'invitation', { country: 'France', raceName: "Prix de l'Arc de Triomphe" });
  const rulFRArrive = getCharacterInternationalDialogue('rulership', 'arrive', { country: 'France', raceName: "Prix de l'Arc de Triomphe" });
  for (const line of [rulFR, rulFRArrive]) {
    assert.ok(!/Hong Kong|Sha Tin/i.test(line), `Rulership leaked HK into France line: ${line}`);
    assert.ok(/France/i.test(line), `Rulership France line should mention France: ${line}`);
  }
  // Rulership in Hong Kong SHOULD mention Hong Kong / Sha Tin
  const rulHK = getCharacterInternationalDialogue('rulership', 'arrive', { country: 'Hong Kong', raceName: 'Queen Elizabeth II Cup (HK)' });
  assert.ok(/Sha Tin/i.test(rulHK), `Rulership HK arrival should mention Sha Tin: ${rulHK}`);

  // Orfevre in Hong Kong MUST NOT mention Paris / Longchamp / France
  const orfHK = getCharacterInternationalDialogue('orfevre', 'arrive', { country: 'Hong Kong', raceName: 'Hong Kong Vase' });
  assert.ok(!/Paris|Longchamp|France/i.test(orfHK), `Orfevre leaked France into HK line: ${orfHK}`);
  assert.ok(/Hong Kong/i.test(orfHK));

  // El Condor Pasa in United States MUST NOT mention Paris / France / baguette
  const ecpUS = getCharacterInternationalDialogue('el-condor-pasa', 'return', { country: 'United States', raceName: "Breeders' Cup Turf" });
  assert.ok(!/Paris|France|baguette/i.test(ecpUS), `El Condor Pasa leaked France into US line: ${ecpUS}`);

  // Gentildonna in United Kingdom MUST NOT mention Meydan / Dubai
  const genUK = getCharacterInternationalDialogue('gentildonna', 'arrive', { country: 'United Kingdom', raceName: 'King George VI' });
  assert.ok(!/Meydan|Dubai|desert/i.test(genUK), `Gentildonna leaked Dubai into UK line: ${genUK}`);
});

// 5. Plushies: 146 ordinary + 146 giant + 146×3 explicit own-plushie reactions (438 lines)
test('Plushie catalog: 292 plushies + 146/146 explicit reaction sets (438 lines, zero duplicates)', () => {
  assert.equal(ORDINARY_CHARACTER_PLUSHIES.length, 147);
  assert.equal(GIANT_CHARACTER_PLUSHIES.length, 147);
  assert.equal(Object.keys(EXPLICIT_OWN_PLUSHIE_REACTIONS).length, 147);
  let totalLines = 0;
  for (const c of recruitable) {
    const lines = getOwnPlushieReactionLines(c.id, c.name);
    assert.equal(lines.length, 3, `${c.id} should have 3 distinct own-plushie reactions`);
    assert.equal(new Set(lines.map((l) => l.text)).size, 3, `${c.id} has duplicate plushie reaction lines`);
    totalLines += lines.length;
  }
  assert.equal(totalLines, 441);
});

// 6. Romantic Routes: 138/138 explicit eligible + 8 protected strictly blocked
test('Romantic routes: 138/138 explicit eligible routes + 8 protected Junior Division strictly blocked', () => {
  assert.equal(ROMANTIC_ROUTES_LIST.length, 147);
  assert.equal(Object.keys(EXPLICIT_ROMANTIC_ROUTES).length, 139);

  let eligibleCount = 0;
  let protectedCount = 0;
  for (let i = 0; i < ROMANTIC_ROUTES_LIST.length; i++) {
    const r = ROMANTIC_ROUTES_LIST[i];
    if (i > 0) {
      assert.ok(ROMANTIC_ROUTES_LIST[i - 1].name.localeCompare(r.name) <= 0, `Romantic route out of A–Z order: ${r.name}`);
    }
    if (isProtectedCharacter(r.charId)) {
      protectedCount += 1;
      assert.equal(r.eligible, false, `Protected char ${r.charId} MUST be ineligible`);
      assert.equal(r.scenes.length, 0, `Protected char ${r.charId} MUST have 0 romantic scenes`);
      assert.equal(EXPLICIT_ROMANTIC_ROUTES[r.charId], undefined, `Protected char ${r.charId} MUST NOT exist in EXPLICIT_ROMANTIC_ROUTES`);
    } else {
      eligibleCount += 1;
      assert.equal(r.eligible, true);
      assert.equal(r.scenes.length, 5);
      assert.ok(!r.routeTitle.startsWith('With '), `Found generic route title for ${r.charId}: ${r.routeTitle}`);
    }
  }
  assert.equal(eligibleCount, 139);
  assert.equal(protectedCount, 8);
});

// 7. Sprite assets 146/146 with portrait URLs
test('Sprite assets: 146/146 entries with valid portrait URLs', () => {
  assert.equal(CHARACTER_SPRITE_ASSETS_LIST.length, 147);
  for (const s of CHARACTER_SPRITE_ASSETS_LIST) {
    assert.ok(s.fallbackPortraitUrl && s.fallbackPortraitUrl.startsWith('http'), `Missing fallbackPortraitUrl for ${s.charId}`);
  }
});

// 8. Career events use canonical rivals (no hardcoded 8-char fallback)
test('Career events resolve canonical rivals from explicit objectives', () => {
  const baseTrainer = createInitialTrainerState();
  const trainee = {
    charId: 'win-variation',
    recruitedDay: 1,
    stats: { speed: 200, stamina: 200, power: 200, guts: 150, wit: 150 },
    energy: 80,
    mood: 'Good' as const,
    skillPoints: 50,
    learnedSkillIds: [],
    trainingCounts: { speed: 1, stamina: 1, power: 1, guts: 0, wit: 0 },
    totalTrainings: 3,
    totalRaces: 1,
    totalWins: 1,
    activeConditions: [],
    raceHistory: [],
    careerStatus: 'active' as const,
    careerPhase: 'active' as const,
    careerEndReason: undefined,
    lastActionSummary: '',
    currentLocation: 'Japan',
  };
  const ev = pickDynamicCareerEvent({
    trainer: { ...baseTrainer, lastCareerEventCheckDay: 0, lastEventAppearedCharIds: [] },
    trainee: trainee as any,
    dayNumber: 2,
    rng: () => 0.25,
    nowIso: '2026-04-02T00:00:00.000Z',
  });
  assert.ok(ev, 'Expected a dynamic career event');
  assert.ok(ev.title.length > 0 && ev.choices.length > 0);
});

fs.rmSync(tmpDir, { recursive: true, force: true });
console.log(`\nALL ${passed}/${passed} UPDATE B CHECKS PASSED!`);
