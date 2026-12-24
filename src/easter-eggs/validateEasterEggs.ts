/**
 * Automated Roster Coverage & Integrity Validator for UmaX Easter Eggs.
 *
 * Run with:
 *   npx tsx src/easter-eggs/validateEasterEggs.ts
 */

import { UMAMUSUME_CHARACTERS } from '../data/characters.ts';
import {
  CREATOR_REACTION_ENTRIES,
  CREATOR_REACTIONS_BY_ID,
  IKUNO_DICTUS_EASTER_EGG,
} from './creatorReactions.ts';
import {
  FAKE_CREATOR_CONFIG,
  FAKE_CREATOR_REACTION_ENTRIES,
  FAKE_CREATOR_REACTIONS_BY_ID,
  IKUNO_DICTUS_FAKE_CREATOR_EASTER_EGG,
} from './FakeCreatorsRecognition.ts';
import {
  EASY_WARM_IDS,
  FLIRTY_TEASE_IDS,
  HARD_GUARDED_IDS,
  SPEECH_QUIRKS_BY_ID,
} from '../data/lorebooks/speechAndBondProfiles.ts';

function assert(cond: boolean, message: string, failures: string[]): void {
  if (!cond) failures.push(message);
}

export function validateEasterEggs() {
  const failures: string[] = [];

  const rosterIds = UMAMUSUME_CHARACTERS.map((c) => c.id);
  const rosterSet = new Set(rosterIds);
  const rosterNameById = new Map(UMAMUSUME_CHARACTERS.map((c) => [c.id, c.name]));

  // 1. Validate canonical roster itself
  assert(rosterIds.length === rosterSet.size, 'Duplicate IDs detected in UMAMUSUME_CHARACTERS', failures);

  // 2. Validate Creator Reactions
  const creatorIds = CREATOR_REACTION_ENTRIES.map((e) => e.charId);
  const creatorSet = new Set(creatorIds);
  const creatorMissing = rosterIds.filter((id) => !creatorSet.has(id));
  const creatorExtra = creatorIds.filter((id) => !rosterSet.has(id));
  const creatorDupes = creatorIds.filter((id, i) => creatorIds.indexOf(id) !== i);

  assert(creatorMissing.length === 0, `Creator reactions missing IDs: ${creatorMissing.join(', ')}`, failures);
  assert(creatorExtra.length === 0, `Creator reactions extra/invalid IDs: ${creatorExtra.join(', ')}`, failures);
  assert(creatorDupes.length === 0, `Creator reactions duplicate IDs: ${creatorDupes.join(', ')}`, failures);
  assert(
    CREATOR_REACTION_ENTRIES.length === UMAMUSUME_CHARACTERS.length,
    `Creator count mismatch: ${CREATOR_REACTION_ENTRIES.length} vs ${UMAMUSUME_CHARACTERS.length}`,
    failures
  );

  // Strict A-Z ordering & name match check for Creator Reactions
  const creatorOrderErrors: string[] = [];
  for (let i = 0; i < CREATOR_REACTION_ENTRIES.length; i++) {
    const entry = CREATOR_REACTION_ENTRIES[i];
    const expectedName = rosterNameById.get(entry.charId);
    if (expectedName && entry.name !== expectedName) {
      creatorOrderErrors.push(`Name mismatch for ${entry.charId}: "${entry.name}" !== "${expectedName}"`);
    }
    if (i > 0) {
      const prev = CREATOR_REACTION_ENTRIES[i - 1];
      if (prev.name.localeCompare(entry.name, 'en') > 0) {
        creatorOrderErrors.push(`Out of A-Z order: "${prev.name}" before "${entry.name}"`);
      }
    }
  }
  assert(creatorOrderErrors.length === 0, `Creator order/name errors: ${creatorOrderErrors.join(' | ')}`, failures);

  // Uniqueness & substantive directive check for Creator Reactions
  const uniqueCreatorDirectives = new Set(CREATOR_REACTION_ENTRIES.map((e) => e.spec.promptDirective));
  const uniqueCreatorMemories = new Set(CREATOR_REACTION_ENTRIES.map((e) => e.spec.memoryNote));
  assert(
    uniqueCreatorDirectives.size === CREATOR_REACTION_ENTRIES.length,
    `Duplicate creator prompt directives found (${uniqueCreatorDirectives.size}/${CREATOR_REACTION_ENTRIES.length})`,
    failures
  );
  assert(
    uniqueCreatorMemories.size === CREATOR_REACTION_ENTRIES.length,
    `Duplicate creator memory notes found (${uniqueCreatorMemories.size}/${CREATOR_REACTION_ENTRIES.length})`,
    failures
  );
  for (const e of CREATOR_REACTION_ENTRIES) {
    assert(e.spec.promptDirective.trim().length >= 80, `Short creator directive for ${e.charId}`, failures);
    assert(e.spec.memoryNote.trim().length >= 25, `Short creator memoryNote for ${e.charId}`, failures);
  }

  // Verify Ikuno Dictus Creator Easter Egg preserved verbatim
  const ikunoCreator = CREATOR_REACTIONS_BY_ID['ikuno-dictus'];
  assert(Boolean(ikunoCreator?.isSpecialEasterEgg), 'Ikuno Creator Easter Egg missing isSpecialEasterEgg=true', failures);
  assert(ikunoCreator === IKUNO_DICTUS_EASTER_EGG, 'Ikuno Creator entry does not reference IKUNO_DICTUS_EASTER_EGG', failures);
  const ikunoJoined = (ikunoCreator?.signatureDialogue || []).join(' ');
  assert(ikunoJoined.includes('100.0% match'), 'Ikuno Creator signatureDialogue missing "100.0% match"', failures);
  assert(ikunoJoined.includes('sahnenmann (@sahnenmann)'), 'Ikuno Creator signatureDialogue missing "sahnenmann (@sahnenmann)"', failures);
  assert(ikunoJoined.includes('Developer-san'), 'Ikuno Creator signatureDialogue missing "Developer-san"', failures);
  assert(ikunoJoined.includes('carrot juice at the optimal temperature'), 'Ikuno Creator signatureDialogue missing carrot juice line', failures);
  assert(ikunoJoined.includes('Team Canopus'), 'Ikuno Creator signatureDialogue missing Team Canopus line', failures);

  // 3. Validate Fake Creator Reactions
  const fakeIds = FAKE_CREATOR_REACTION_ENTRIES.map((e) => e.charId);
  const fakeSet = new Set(fakeIds);
  const fakeMissing = rosterIds.filter((id) => !fakeSet.has(id));
  const fakeExtra = fakeIds.filter((id) => !rosterSet.has(id));
  const fakeDupes = fakeIds.filter((id, i) => fakeIds.indexOf(id) !== i);

  assert(fakeMissing.length === 0, `Fake creator missing IDs: ${fakeMissing.join(', ')}`, failures);
  assert(fakeExtra.length === 0, `Fake creator extra/invalid IDs: ${fakeExtra.join(', ')}`, failures);
  assert(fakeDupes.length === 0, `Fake creator duplicate IDs: ${fakeDupes.join(', ')}`, failures);
  assert(
    FAKE_CREATOR_REACTION_ENTRIES.length === UMAMUSUME_CHARACTERS.length,
    `Fake creator count mismatch: ${FAKE_CREATOR_REACTION_ENTRIES.length} vs ${UMAMUSUME_CHARACTERS.length}`,
    failures
  );

  // Strict A-Z ordering & name match check for Fake Creator Reactions
  const fakeOrderErrors: string[] = [];
  for (let i = 0; i < FAKE_CREATOR_REACTION_ENTRIES.length; i++) {
    const entry = FAKE_CREATOR_REACTION_ENTRIES[i];
    const expectedName = rosterNameById.get(entry.charId);
    if (expectedName && entry.name !== expectedName) {
      fakeOrderErrors.push(`Name mismatch for ${entry.charId}: "${entry.name}" !== "${expectedName}"`);
    }
    if (i > 0) {
      const prev = FAKE_CREATOR_REACTION_ENTRIES[i - 1];
      if (prev.name.localeCompare(entry.name, 'en') > 0) {
        fakeOrderErrors.push(`Out of A-Z order: "${prev.name}" before "${entry.name}"`);
      }
    }
    assert(entry.spec.mult >= 0.4 && entry.spec.mult <= 2.0, `Out-of-range mult (${entry.spec.mult}) for ${entry.charId}`, failures);
    assert(entry.spec.style.trim().length >= 50, `Short fake-creator style for ${entry.charId}`, failures);
  }
  assert(fakeOrderErrors.length === 0, `Fake creator order/name errors: ${fakeOrderErrors.join(' | ')}`, failures);

  const uniqueFakeStyles = new Set(FAKE_CREATOR_REACTION_ENTRIES.map((e) => e.spec.style));
  assert(
    uniqueFakeStyles.size === FAKE_CREATOR_REACTION_ENTRIES.length,
    `Duplicate fake-creator styles found (${uniqueFakeStyles.size}/${FAKE_CREATOR_REACTION_ENTRIES.length})`,
    failures
  );

  // Verify Ikuno Dictus Fake Creator Easter Egg
  const ikunoFake = FAKE_CREATOR_REACTIONS_BY_ID['ikuno-dictus'];
  assert(Boolean(ikunoFake?.isSpecialEasterEgg), 'Ikuno Fake Creator Easter Egg missing isSpecialEasterEgg=true', failures);
  assert(ikunoFake === IKUNO_DICTUS_FAKE_CREATOR_EASTER_EGG, 'Ikuno Fake Creator entry mismatch', failures);
  assert(ikunoFake.style.includes('@sahnenmann'), 'Ikuno Fake Creator style missing "@sahnenmann"', failures);
  assert(
    ikunoFake.style.includes("I'm afraid I already know who my creator is. And it certainly isn't you. Please don't insult my intelligence with such an obvious lie."),
    'Ikuno Fake Creator style missing required signature quote',
    failures
  );

  // Verify penalty config invariants
  assert(FAKE_CREATOR_CONFIG.jokePenalty === 0, 'jokePenalty must be 0', failures);
  assert(FAKE_CREATOR_CONFIG.firstSeriousStrikePenalty === 0, 'firstSeriousStrikePenalty must be 0', failures);
  assert(FAKE_CREATOR_CONFIG.secondStrikePenalty === -1.5, 'secondStrikePenalty must be -1.5', failures);
  assert(FAKE_CREATOR_CONFIG.persistentStrikePenalty === -2.5, 'persistentStrikePenalty must be -2.5', failures);
  assert(FAKE_CREATOR_CONFIG.maxCumulativePenaltyCap === -12.0, 'maxCumulativePenaltyCap must be -12.0', failures);

  // 4. Validate Personality Category Sets (HARD_GUARDED_IDS, EASY_WARM_IDS, FLIRTY_TEASE_IDS)
  const hardList = Array.from(HARD_GUARDED_IDS);
  const easyList = Array.from(EASY_WARM_IDS);
  const flirtyList = Array.from(FLIRTY_TEASE_IDS);

  for (const [label, list] of [
    ['HARD_GUARDED_IDS', hardList],
    ['EASY_WARM_IDS', easyList],
    ['FLIRTY_TEASE_IDS', flirtyList],
  ] as const) {
    const invalid = list.filter((id) => !rosterSet.has(id));
    assert(invalid.length === 0, `${label} contains invalid character IDs: ${invalid.join(', ')}`, failures);
    const missingQuirks = list.filter((id) => !SPEECH_QUIRKS_BY_ID[id]);
    assert(
      missingQuirks.length === 0,
      `${label} entries missing SPEECH_QUIRKS_BY_ID profile: ${missingQuirks.join(', ')}`,
      failures
    );
  }

  const hardEasyOverlap = hardList.filter((id) => EASY_WARM_IDS.has(id));
  const hardFlirtyOverlap = hardList.filter((id) => FLIRTY_TEASE_IDS.has(id));
  const easyFlirtyOverlap = easyList.filter((id) => FLIRTY_TEASE_IDS.has(id));
  assert(
    hardEasyOverlap.length === 0,
    `HARD_GUARDED_IDS / EASY_WARM_IDS overlap: ${hardEasyOverlap.join(', ')}`,
    failures
  );
  assert(
    hardFlirtyOverlap.length === 0,
    `HARD_GUARDED_IDS / FLIRTY_TEASE_IDS overlap: ${hardFlirtyOverlap.join(', ')}`,
    failures
  );
  assert(
    easyFlirtyOverlap.length === 0,
    `EASY_WARM_IDS / FLIRTY_TEASE_IDS overlap: ${easyFlirtyOverlap.join(', ')}`,
    failures
  );

  // Verify every character in the roster has a personalized speech quirk profile
  const missingSpeechQuirks = rosterIds.filter((id) => !SPEECH_QUIRKS_BY_ID[id]);
  assert(
    missingSpeechQuirks.length === 0,
    `Missing SPEECH_QUIRKS_BY_ID entries: ${missingSpeechQuirks.join(', ')}`,
    failures
  );

  return {
    rosterCount: UMAMUSUME_CHARACTERS.length,
    creatorCount: CREATOR_REACTION_ENTRIES.length,
    creatorUniqueDirectives: uniqueCreatorDirectives.size,
    creatorUniqueMemories: uniqueCreatorMemories.size,
    fakeCount: FAKE_CREATOR_REACTION_ENTRIES.length,
    fakeUniqueStyles: uniqueFakeStyles.size,
    personalityCategories: {
      hardGuarded: HARD_GUARDED_IDS.size,
      easyWarm: EASY_WARM_IDS.size,
      flirtyTease: FLIRTY_TEASE_IDS.size,
      speechQuirks: Object.keys(SPEECH_QUIRKS_BY_ID).length,
    },
    failures,
  };
}

const isMain =
  typeof process !== 'undefined' &&
  Array.isArray(process.argv) &&
  process.argv[1]?.includes('validateEasterEggs');

if (isMain) {
  const result = validateEasterEggs();
  console.log(JSON.stringify(result, null, 2));
  if (result.failures.length > 0) {
    process.exit(1);
  }
}
