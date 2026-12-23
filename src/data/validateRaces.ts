/**
 * Automated Validator for JRA Race Calendar & Historical Race Archive.
 *
 * Checks:
 *  - Chronological ordering by (month, day)
 *  - Zero missing race info & valid grades/surfaces/datePrecision
 *  - Zero duplicate race IDs or duplicate race names
 *  - Correct prize purse formatting (`¥...` or honest `Unavailable (varies by year)`)
 *  - Historical winner archive integrity & zero fabricated unverified claims
 *  - Clean separation between immutable historical winners and simulation results
 */

import assert from 'node:assert/strict';
import {
  JRA_RACE_CALENDAR,
  JANUARY_ANCHOR_RACE_IDS,
  getRaceById,
  getRaceQuarterBreakdown,
  getActiveRaceContext,
  buildRacePromptContext,
} from './racesLorebook.js';
import {
  HISTORICAL_G1_WINNERS,
  HISTORICAL_CAREER_RECORDS,
  HISTORICAL_RIVALRIES,
} from './historicalRaceRecords.js';
import { UMAMUSUME_CHARACTERS } from './characters.js';

function main() {
  const failures: string[] = [];
  const check = (cond: boolean, msg: string) => {
    if (!cond) failures.push(msg);
  };

  const charIds = new Set(UMAMUSUME_CHARACTERS.map((c) => c.id));
  const raceIds = new Set<string>();
  const raceNames = new Set<string>();
  const months = new Set<number>();
  const validGrades = new Set(['G1', 'G2', 'G3', 'OP']);
  const validSurfaces = new Set(['Turf', 'Dirt']);
  const validPrecision = new Set(['exact', 'approximate']);

  let prevKey = -1;
  for (const r of JRA_RACE_CALENDAR) {
    check(!raceIds.has(r.id), `Duplicate race ID: ${r.id}`);
    raceIds.add(r.id);
    check(!raceNames.has(r.name.toLowerCase()), `Duplicate race name: ${r.name}`);
    raceNames.add(r.name.toLowerCase());
    check(r.month >= 1 && r.month <= 12, `Invalid month on ${r.id}: ${r.month}`);
    check(r.day >= 1 && r.day <= 31, `Invalid day on ${r.id}: ${r.day}`);
    months.add(r.month);
    check(validGrades.has(r.grade), `Invalid grade on ${r.id}: ${r.grade}`);
    check(validSurfaces.has(r.surface), `Invalid surface on ${r.id}: ${r.surface}`);
    check(validPrecision.has(r.datePrecision), `Invalid datePrecision on ${r.id}`);
    check(Boolean(r.racetrack && r.distance && r.loreContext), `Missing required info on ${r.id}`);

    const validPurse =
      /^¥[\d,]+$/.test(r.purseYen) || r.purseYen === 'Unavailable (varies by year)';
    check(validPurse, `Invalid purseYen format on ${r.id}: "${r.purseYen}"`);

    const sortKey = r.month * 100 + r.day;
    check(sortKey >= prevKey, `Out of chronological order at ${r.id} (${r.month}/${r.day})`);
    prevKey = sortKey;
  }

  check(months.size === 12, `Expected all 12 months covered, got ${months.size}`);
  for (const anchor of JANUARY_ANCHOR_RACE_IDS) {
    check(Boolean(getRaceById(anchor)), `Missing January anchor race: ${anchor}`);
  }

  // Historical G1 winners validation
  const coveredG1s = new Set<string>();
  const seenWinnerKeys = new Set<string>();
  for (const w of HISTORICAL_G1_WINNERS) {
    check(raceIds.has(w.raceId), `Historical winner references unknown raceId: ${w.raceId}`);
    coveredG1s.add(w.raceId);
    check(w.year >= 1950 && w.year <= 2026, `Invalid historical year on ${w.raceId}: ${w.year}`);
    check(Boolean(w.winnerName && w.racetrack && w.distance && w.sourceRef), `Missing fields on historical winner ${w.raceId} ${w.year}`);
    check(validSurfaces.has(w.surface), `Invalid surface on historical winner ${w.raceId} ${w.year}`);
    if (w.winnerCharId) {
      check(charIds.has(w.winnerCharId), `Historical winnerCharId not in canonical roster: ${w.winnerCharId}`);
    }
    const wk = `${w.raceId}:${w.year}:${w.winnerName.toLowerCase()}`;
    check(!seenWinnerKeys.has(wk), `Duplicate historical winner entry: ${wk}`);
    seenWinnerKeys.add(wk);
  }

  const allG1Ids = JRA_RACE_CALENDAR.filter((r) => r.grade === 'G1').map((r) => r.id);
  for (const g1Id of allG1Ids) {
    check(coveredG1s.has(g1Id), `G1 race missing historical reference winner: ${g1Id}`);
  }

  // Historical career records validation
  const seenCareerIds = new Set<string>();
  for (const c of HISTORICAL_CAREER_RECORDS) {
    check(!seenCareerIds.has(c.charId), `Duplicate historical career charId: ${c.charId}`);
    seenCareerIds.add(c.charId);
    check(charIds.has(c.charId), `Historical career charId not in canonical roster: ${c.charId}`);
    check(c.totalG1Wins > 0, `Invalid totalG1Wins for ${c.charId}`);
    check(c.verified === true || Boolean(c.sourceRef), `Unverified record lacks sourceRef: ${c.charId}`);
  }

  // Check requested flagship examples
  const copano = HISTORICAL_CAREER_RECORDS.find((c) => c.charId === 'copano-rickey');
  const almond = HISTORICAL_CAREER_RECORDS.find((c) => c.charId === 'almond-eye');
  check(copano?.totalG1Wins === 11, 'Copano Rickey must record 11 G1/JpnI victories');
  check(almond?.totalG1Wins === 9, 'Almond Eye must record 9 G1 victories');

  // Historical rivalries validation
  const seenRivalries = new Set<string>();
  for (const rv of HISTORICAL_RIVALRIES) {
    check(!seenRivalries.has(rv.id), `Duplicate rivalry ID: ${rv.id}`);
    seenRivalries.add(rv.id);
    if (rv.raceId) check(raceIds.has(rv.raceId), `Rivalry references unknown raceId: ${rv.raceId}`);
    check(rv.competitors.length >= 2, `Rivalry needs >=2 competitors: ${rv.id}`);
  }

  // Verify historical vs simulation separation wording
  const arimaCtx = buildRacePromptContext(12, 22, 'Arima Kinen (G1) — Ikuno Dictus: #1 [earned ¥500,000,000]');
  check(arimaCtx.includes('immutable'), 'Prompt must mark real-world history immutable');
  check(arimaCtx.includes('Confirmed UmaX Simulation Race Outcomes'), 'Prompt must isolate simulation results');
  check(arimaCtx.includes('NEVER invent'), 'Prompt must forbid inventing unrecorded winners');
  check(getActiveRaceContext(12, 27).todaysRaces.some((r) => r.id === 'arima-kinen'), 'Dec 27 must match Arima Kinen');

  const summary = {
    totalRaces: JRA_RACE_CALENDAR.length,
    quarters: getRaceQuarterBreakdown(),
    g1Count: allG1Ids.length,
    coveredG1HistoricalCount: coveredG1s.size,
    historicalWinnerEntries: HISTORICAL_G1_WINNERS.length,
    historicalCareerRecords: HISTORICAL_CAREER_RECORDS.length,
    historicalRivalries: HISTORICAL_RIVALRIES.length,
    failures,
  };

  console.log(JSON.stringify(summary, null, 2));
  assert.equal(failures.length, 0, `Race validation failed with ${failures.length} error(s)`);
}

main();
