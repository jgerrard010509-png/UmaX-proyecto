/**
 * Automated Validator for the Complete 175-Character Special Titles Lorebook.
 *
 * Checks:
 *  - 175/175 canonical roster coverage from `src/data/characters.ts`
 *  - Strict alphabetical A–Z ordering by character name
 *  - Zero duplicate character IDs
 *  - Zero duplicate title IDs
 *  - Zero duplicate title names (every character has a unique original title)
 *  - Every title has valid unlock requirements & non-empty copy
 *  - Zero invalid character references
 *  - Ikuno Dictus's exclusive title `"The Creator's Not-So-Secret Favorite"` intact & always public
 */

import assert from 'node:assert/strict';
import { UMAMUSUME_CHARACTERS } from '../characters.js';
import {
  SPECIAL_TITLES_LOREBOOK,
  IKUNO_DICTUS_EXCLUSIVE_TITLE,
} from './specialTitlesLorebook.js';

function main() {
  const failures: string[] = [];
  const check = (cond: boolean, msg: string) => {
    if (!cond) failures.push(msg);
  };

  const canonicalById = new Map(UMAMUSUME_CHARACTERS.map((c) => [c.id, c]));
  const seenCharIds = new Set<string>();
  const seenTitleIds = new Set<string>();
  const seenTitleNames = new Set<string>();
  const conditionCounts: Record<string, number> = {};
  let hiddenCount = 0;

  let prevName = '';
  for (const entry of SPECIAL_TITLES_LOREBOOK) {
    check(canonicalById.has(entry.charId), `Unknown charId in lorebook: ${entry.charId}`);
    check(!seenCharIds.has(entry.charId), `Duplicate charId: ${entry.charId}`);
    seenCharIds.add(entry.charId);

    check(!seenTitleIds.has(entry.id), `Duplicate title ID: ${entry.id}`);
    seenTitleIds.add(entry.id);

    const normTitle = entry.title.trim().toLowerCase();
    check(normTitle.length > 0, `Empty title for ${entry.charId}`);
    check(!seenTitleNames.has(normTitle), `Duplicate title name "${entry.title}" on ${entry.charId}`);
    seenTitleNames.add(normTitle);

    const canonical = canonicalById.get(entry.charId);
    if (canonical) {
      check(
        canonical.name === entry.charName,
        `charName mismatch for ${entry.charId}: got "${entry.charName}", expected "${canonical.name}"`
      );
    }

    if (prevName) {
      check(
        prevName.localeCompare(entry.charName) <= 0,
        `Out of A–Z order: "${prevName}" before "${entry.charName}"`
      );
    }
    prevName = entry.charName;

    check(Boolean(entry.description.trim()), `Missing description for ${entry.id}`);
    check(Boolean(entry.requirementText.trim()), `Missing requirementText for ${entry.id}`);
    check(Boolean(entry.unlockMessage.trim()), `Missing unlockMessage for ${entry.id}`);

    const req = entry.requirements || {};
    const hasAtLeastOneCondition = Boolean(
      (req.minAffinity ?? 0) > 0 ||
        (req.minDmTurns ?? 0) > 0 ||
        (req.minReplies ?? 0) > 0 ||
        (req.minMemories ?? 0) > 0 ||
        (req.minEvents ?? 0) > 0 ||
        (req.minGroupChats ?? 0) > 0 ||
        (req.minActivities ?? 0) > 0 ||
        (req.minRaceInteractions ?? 0) > 0 ||
        req.requiresPrivateBio ||
        req.requiresCreatorReveal ||
        req.requiresHiddenTrigger
    );
    check(hasAtLeastOneCondition, `No measurable unlock requirement on ${entry.id}`);

    conditionCounts[entry.conditionType] = (conditionCounts[entry.conditionType] || 0) + 1;
    if (entry.hidden) hiddenCount += 1;
  }

  // Coverage check
  for (const c of UMAMUSUME_CHARACTERS) {
    check(seenCharIds.has(c.id), `Missing canonical character in Special Titles lorebook: ${c.id} (${c.name})`);
  }

  // Verify Bond isn't the sole condition type
  check(
    Object.keys(conditionCounts).length >= 6,
    `Expected diverse unlock condition types (>=6), got ${Object.keys(conditionCounts).length}`
  );
  check(
    (conditionCounts.bond_stage || 0) < UMAMUSUME_CHARACTERS.length * 0.35,
    'Too many titles depend solely on bond_stage'
  );

  // Verify Ikuno Dictus exclusive title
  const ikuno = SPECIAL_TITLES_LOREBOOK.find((e) => e.charId === 'ikuno-dictus');
  check(Boolean(ikuno), 'Missing Ikuno Dictus entry');
  check(
    ikuno?.title === IKUNO_DICTUS_EXCLUSIVE_TITLE,
    `Ikuno Dictus title mismatch: "${ikuno?.title}"`
  );
  check(ikuno?.alwaysPublic === true, 'Ikuno Dictus exclusive title must remain alwaysPublic: true');

  const summary = {
    rosterCount: UMAMUSUME_CHARACTERS.length,
    titlesCount: SPECIAL_TITLES_LOREBOOK.length,
    uniqueTitleIds: seenTitleIds.size,
    uniqueTitleNames: seenTitleNames.size,
    hiddenCount,
    conditionCounts,
    ikunoExclusiveIntact: ikuno?.title === IKUNO_DICTUS_EXCLUSIVE_TITLE && ikuno?.alwaysPublic === true,
    failures,
  };

  console.log(JSON.stringify(summary, null, 2));
  assert.equal(failures.length, 0, `Special Titles validation failed with ${failures.length} error(s)`);
}

main();
