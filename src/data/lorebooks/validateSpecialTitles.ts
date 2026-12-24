/**
 * Automated Validator for the Complete 175-Character Special Titles Lorebook.
 *
 * Checks:
 *  - 175/175 canonical roster coverage from `src/data/characters.ts`
 *  - Strict alphabetical A–Z ordering by character name
 *  - Zero duplicate character IDs, title IDs, or title names
 *  - Consistency between human-readable `requirementText` and structured `requirements` + `matchMode`
 *  - Spotlight high-difficulty & OR-condition title integrity
 *  - Difficulty distribution across Easy / Medium / Hard / Secret-Very Hard
 *  - Ikuno Dictus's exclusive title `"The Creator's Not-So-Secret Favorite"` intact & always public
 */

import assert from 'node:assert/strict';
import { UMAMUSUME_CHARACTERS } from '../characters.js';
import {
  SPECIAL_TITLES_LOREBOOK,
  IKUNO_DICTUS_EXCLUSIVE_TITLE,
  classifySpecialTitleDifficulty,
  type SpecialTitleDifficulty,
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
  const difficultyCounts: Record<SpecialTitleDifficulty, number> = {
    easy: 0,
    medium: 0,
    hard: 0,
    secret_very_hard: 0,
  };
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

    // Cross-check requirementText vs structured requirements & matchMode
    if (!entry.alwaysPublic) {
      const txt = entry.requirementText;
      const hasOrClause = /(?:^|\s)or(?:\s|$)/i.test(txt);
      if (hasOrClause) {
        check(
          entry.matchMode === 'any',
          `${entry.id} says "or" in requirementText ("${txt}") but matchMode is "${entry.matchMode ?? 'all'}"`
        );
      }
      const mBond = txt.match(/(\d+)%\s*Bond/i);
      if (mBond) {
        check(
          Number(mBond[1]) === req.minAffinity,
          `${entry.id} bond mismatch: text=${mBond[1]}, req.minAffinity=${req.minAffinity}`
        );
      }
      const mDm = txt.match(/(\d+)\s*(?:thoughtful\s*|honest\s*|candid\s*|quiet\s*)?DMs?/i);
      if (mDm) {
        check(
          Number(mDm[1]) === req.minDmTurns,
          `${entry.id} DM count mismatch: text=${mDm[1]}, req.minDmTurns=${req.minDmTurns}`
        );
      }
      const mRep = txt.match(/(\d+)\s*(?:timeline\s*)?repl/i);
      if (mRep) {
        check(
          Number(mRep[1]) === req.minReplies,
          `${entry.id} reply count mismatch: text=${mRep[1]}, req.minReplies=${req.minReplies}`
        );
      }
      const mMem = txt.match(/(\d+)\s*(?:lasting\s*|shared\s*)?memor/i);
      if (mMem) {
        check(
          Number(mMem[1]) === req.minMemories,
          `${entry.id} memory count mismatch: text=${mMem[1]}, req.minMemories=${req.minMemories}`
        );
      }
      const mEv = txt.match(/(\d+)\s*(?:campus\s*)?event/i);
      if (mEv) {
        check(
          Number(mEv[1]) === req.minEvents,
          `${entry.id} event count mismatch: text=${mEv[1]}, req.minEvents=${req.minEvents}`
        );
      }
      const mAct = txt.match(/(\d+)\s*(?:planned\s*)?activit/i);
      if (mAct) {
        check(
          Number(mAct[1]) === req.minActivities,
          `${entry.id} activity count mismatch: text=${mAct[1]}, req.minActivities=${req.minActivities}`
        );
      }
      const mGrp = txt.match(/(\d+)\s*(?:messages?\s*in\s*a\s*)?group/i);
      if (mGrp) {
        check(
          Number(mGrp[1]) === req.minGroupChats,
          `${entry.id} group chat count mismatch: text=${mGrp[1]}, req.minGroupChats=${req.minGroupChats}`
        );
      }
      const mRace = txt.match(/(\d+)\s*race/i);
      if (mRace) {
        check(
          Number(mRace[1]) === req.minRaceInteractions,
          `${entry.id} race interaction count mismatch: text=${mRace[1]}, req.minRaceInteractions=${req.minRaceInteractions}`
        );
      }
      check(
        /private\s*(?:profile\s*)?story/i.test(txt) === Boolean(req.requiresPrivateBio),
        `${entry.id} requiresPrivateBio mismatch between text and requirements`
      );
    }

    conditionCounts[entry.conditionType] = (conditionCounts[entry.conditionType] || 0) + 1;
    difficultyCounts[classifySpecialTitleDifficulty(entry)] += 1;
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

  // Verify spotlight fixes & high-difficulty anchors
  const byId = new Map(SPECIAL_TITLES_LOREBOOK.map((e) => [e.charId, e]));
  const almond = byId.get('almond-eye');
  check(
    almond?.matchMode === 'any' &&
      almond.requirements.minRaceInteractions === 2 &&
      almond.requirements.minAffinity === 55,
    'Almond Eye must require 2 race interactions OR 55% Bond (matchMode: any)'
  );
  const tachyon = byId.get('agnes-tachyon');
  check(
    tachyon?.matchMode === 'any' &&
      tachyon.requirements.requiresPrivateBio === true &&
      tachyon.requirements.minAffinity === 60 &&
      tachyon.hidden === true,
    'Agnes Tachyon must require private bio OR 60% Bond (matchMode: any, hidden: true)'
  );
  const gentil = byId.get('gentildonna');
  check(
    gentil?.requirements.minAffinity === 60 && gentil.requirements.minMemories === 4,
    'Gentildonna must require 60% Bond + 4 memories'
  );
  const ruby = byId.get('daiichi-ruby');
  check(
    ruby?.requirements.minAffinity === 55 && ruby.requirements.minDmTurns === 6,
    'Daiichi Ruby must require 55% Bond + 6 DMs'
  );
  const tazuna = byId.get('tazuna-hayakawa');
  check(
    tazuna?.requirements.requiresPrivateBio === true &&
      tazuna.requirements.minAffinity === 50 &&
      tazuna.hidden === true,
    'Tazuna Hayakawa must require private bio + 50% Bond (hidden)'
  );
  const still = byId.get('still-in-love');
  check(
    still?.requirements.requiresPrivateBio === true &&
      still.requirements.minAffinity === 45 &&
      still.hidden === true,
    'Still in Love must require private bio + 45% Bond (hidden)'
  );

  // Verify Ikuno Dictus exclusive title
  const ikuno = byId.get('ikuno-dictus');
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
    difficultyCounts,
    conditionCounts,
    ikunoExclusiveIntact: ikuno?.title === IKUNO_DICTUS_EXCLUSIVE_TITLE && ikuno?.alwaysPublic === true,
    failures,
  };

  console.log(JSON.stringify(summary, null, 2));
  assert.equal(failures.length, 0, `Special Titles validation failed with ${failures.length} error(s)`);
}

main();
