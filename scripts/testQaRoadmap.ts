import assert from 'node:assert/strict';
import { spawn, type ChildProcess } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { createInitialWorldState } from '../src/data/initialWorld.js';
import {
  IKUNO_SPECIAL_CREATOR_TITLE,
  evaluateLorebookTitle,
  evaluateNewUnlockedTitles,
  getCharacterTitleDetails,
  getDisplayedCharacterTitles,
  getNewUnlockedTitleNotifications,
  getSpecialTitlesForCharId,
} from '../src/data/specialTitles.js';
import {
  applyRelationUpdatesToMap,
  hasRelationshipLabelChanged,
  normalizeRelationshipKey,
  resolveRelationshipTransition,
} from '../src/utils/relationshipTransitions.js';
import {
  KEEPALIVE_SAFE_BYTE_LIMIT,
  classifySaveError,
  executeUniverseSaveWithRecovery,
  getUnsavedDraftStorageKey,
  measureUtf8ByteLength,
  mergeUnsavedDraftIntoState,
  prepareKeepaliveSafeSavePatch,
  saveUnsavedDraftToStorage,
  type StorageLike,
} from '../src/utils/saveRecovery.js';
import type { UniverseSummary, WorldState } from '../src/types/social.js';

const __filename = fileURLToPath(import.meta.url);

class MemoryStorage implements StorageLike {
  private map = new Map<string, string>();
  getItem(key: string): string | null {
    return this.map.has(key) ? this.map.get(key)! : null;
  }
  setItem(key: string, value: string): void {
    this.map.set(key, value);
  }
  removeItem(key: string): void {
    this.map.delete(key);
  }
}

async function runChildServerProcess() {
  process.env.UMAX_TEST_MODE = '1';
  const { app } = await import('../server.js');
  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address() as AddressInfo;
  process.stdout.write(`UMAX_QA_CHILD_READY:${port}:${process.pid}\n`);

  const shutdown = () => {
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(0), 1500).unref();
  };
  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}

interface ChildHandle {
  proc: ChildProcess;
  baseUrl: string;
  stop: () => Promise<void>;
}

async function spawnChildServer(dataDir: string): Promise<ChildHandle> {
  const tsxBin = path.resolve(process.cwd(), 'node_modules/.bin/tsx');
  const cmd = fs.existsSync(tsxBin) ? tsxBin : 'npx';
  const args = fs.existsSync(tsxBin) ? [__filename] : ['tsx', __filename];

  const proc = spawn(cmd, args, {
    cwd: process.cwd(),
    env: {
      ...process.env,
      UMAX_DATA_DIR: dataDir,
      UMAX_TEST_MODE: '1',
      UMAX_QA_CHILD_SERVER: '1',
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  let stdoutBuf = '';
  let stderrBuf = '';

  const port = await new Promise<number>((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error(`Child server start timeout. stdout=${stdoutBuf} stderr=${stderrBuf}`));
    }, 15_000);

    proc.stdout?.on('data', (chunk: Buffer) => {
      stdoutBuf += chunk.toString('utf8');
      const m = stdoutBuf.match(/UMAX_QA_CHILD_READY:(\d+):(\d+)/);
      if (m) {
        clearTimeout(timer);
        resolve(Number(m[1]));
      }
    });
    proc.stderr?.on('data', (chunk: Buffer) => {
      stderrBuf += chunk.toString('utf8');
    });
    proc.once('exit', (code) => {
      clearTimeout(timer);
      reject(new Error(`Child exited early (${code}): ${stderrBuf}`));
    });
  });

  const stop = async () => {
    if (proc.exitCode !== null || proc.killed) return;
    await new Promise<void>((resolve) => {
      const killTimer = setTimeout(() => {
        try {
          proc.kill('SIGKILL');
        } catch {
          // ignore
        }
        resolve();
      }, 4000);
      proc.once('exit', () => {
        clearTimeout(killTimer);
        resolve();
      });
      proc.kill('SIGTERM');
    });
  };

  return { proc, baseUrl: `http://127.0.0.1:${port}`, stop };
}

async function apiAt<T = Record<string, unknown>>(
  baseUrl: string,
  method: string,
  urlPath: string,
  opts?: { body?: unknown; token?: string }
): Promise<{ status: number; data: T }> {
  const headers: Record<string, string> = {
    'X-Requested-With': 'UmaX',
    Origin: 'http://127.0.0.1:3000',
  };
  if (opts?.body !== undefined) headers['Content-Type'] = 'application/json';
  if (opts?.token) headers['Authorization'] = `Bearer ${opts.token}`;

  const res = await fetch(`${baseUrl}${urlPath}`, {
    method,
    headers,
    body: opts?.body !== undefined ? JSON.stringify(opts.body) : undefined,
  });
  const data = (await res.json().catch(() => ({}))) as T;
  return { status: res.status, data };
}

async function saveViaHttpAdapter(baseUrl: string, token: string) {
  return {
    async saveUniverse(
      universeId: string,
      patch: {
        name?: string;
        state?: WorldState | Partial<WorldState>;
        expectedRevision?: number;
        allowDestructiveReset?: boolean;
      }
    ): Promise<{ universe: UniverseSummary }> {
      const res = await apiAt<{
        universe?: UniverseSummary;
        state?: WorldState;
        code?: string;
        error?: string;
      }>(baseUrl, 'PUT', `/api/universes/${encodeURIComponent(universeId)}`, {
        token,
        body: patch,
      });
      if (res.status < 200 || res.status >= 300) {
        const err = new Error(res.data.error || `Request failed (${res.status})`) as Error & {
          status?: number;
          code?: string;
          latestUniverse?: UniverseSummary;
          latestState?: WorldState;
        };
        err.status = res.status;
        err.code = res.data.code;
        if (res.data.universe) err.latestUniverse = res.data.universe;
        if (res.data.state) err.latestState = res.data.state;
        throw err;
      }
      return { universe: res.data.universe! };
    },
  };
}

async function runSpecialTitlesTests(baseUrl: string, token: string, accountId: string) {
  console.log('Running Special Titles & Profile Recognition Tests...');

  // 1. Six QA Target Titles + OR fixes + High-difficulty spotlight anchors
  const makeRel = (overrides: Partial<Parameters<typeof applyRelationUpdatesToMap>[0][string]> = {}) => ({
    affinity: 0,
    statusLabel: 'Online Strangers',
    mood: 'Neutral',
    following: false,
    followsUser: false,
    memories: [] as string[],
    ...overrides,
  });

  // Beauty Anshinzawa: 1 event
  assert.equal(
    evaluateLorebookTitle(getSpecialTitlesForCharId('beauty-anshinzawa')[0], makeRel({ titleProgress: { eventCount: 0 } })).met,
    false
  );
  assert.equal(
    evaluateLorebookTitle(getSpecialTitlesForCharId('beauty-anshinzawa')[0], makeRel({ titleProgress: { eventCount: 1 } })).met,
    true
  );

  // Aoi Kiryuin: 1 completed activity
  assert.equal(
    evaluateLorebookTitle(getSpecialTitlesForCharId('aoi-kiryuin')[0], makeRel({ titleProgress: { activityCount: 0 } })).met,
    false
  );
  assert.equal(
    evaluateLorebookTitle(getSpecialTitlesForCharId('aoi-kiryuin')[0], makeRel({ titleProgress: { activityCount: 1 } })).met,
    true
  );

  // Tsurumaru Tsuyoshi: 30% Bond
  assert.equal(
    evaluateLorebookTitle(getSpecialTitlesForCharId('tsurumaru-tsuyoshi')[0], makeRel({ affinity: 29.9 })).met,
    false
  );
  assert.equal(
    evaluateLorebookTitle(getSpecialTitlesForCharId('tsurumaru-tsuyoshi')[0], makeRel({ affinity: 30.0 })).met,
    true
  );

  // Special Week: 35% Bond
  assert.equal(
    evaluateLorebookTitle(getSpecialTitlesForCharId('special-week')[0], makeRel({ affinity: 34.9 })).met,
    false
  );
  assert.equal(
    evaluateLorebookTitle(getSpecialTitlesForCharId('special-week')[0], makeRel({ affinity: 35.0 })).met,
    true
  );

  // Air Messiah: 35% Bond
  assert.equal(
    evaluateLorebookTitle(getSpecialTitlesForCharId('air-messiah')[0], makeRel({ affinity: 34.9 })).met,
    false
  );
  assert.equal(
    evaluateLorebookTitle(getSpecialTitlesForCharId('air-messiah')[0], makeRel({ affinity: 35.0 })).met,
    true
  );

  // Admire Vega: 10 DMs
  assert.equal(
    evaluateLorebookTitle(getSpecialTitlesForCharId('admire-vega')[0], makeRel({ titleProgress: { dmCount: 9 } })).met,
    false
  );
  assert.equal(
    evaluateLorebookTitle(getSpecialTitlesForCharId('admire-vega')[0], makeRel({ titleProgress: { dmCount: 10 } })).met,
    true
  );

  // Almond Eye OR fix: 2 race interactions OR 55% Bond
  const almondEntry = getSpecialTitlesForCharId('almond-eye')[0];
  assert.equal(
    evaluateLorebookTitle(almondEntry, makeRel({ affinity: 10, titleProgress: { raceInteractions: 1 } })).met,
    false,
    'Almond Eye must NOT unlock on 1 race interaction alone'
  );
  assert.equal(
    evaluateLorebookTitle(almondEntry, makeRel({ affinity: 0, titleProgress: { raceInteractions: 2 } })).met,
    true,
    'Almond Eye must unlock on 2 race interactions'
  );
  assert.equal(
    evaluateLorebookTitle(almondEntry, makeRel({ affinity: 55, titleProgress: { raceInteractions: 0 } })).met,
    true,
    'Almond Eye must unlock on 55% Bond'
  );

  // Agnes Tachyon OR fix + hidden concealment
  const tachyonEntry = getSpecialTitlesForCharId('agnes-tachyon')[0];
  const hiddenDetailsBefore = getCharacterTitleDetails('agnes-tachyon', makeRel({ affinity: 35 }));
  assert.equal(hiddenDetailsBefore.lorebookEntries[0].unlocked, false);
  assert.equal(hiddenDetailsBefore.lorebookEntries[0].title, 'Hidden Special Title');
  assert.equal(hiddenDetailsBefore.lorebookEntries[0].overallPct, 0);
  assert.equal(
    evaluateLorebookTitle(tachyonEntry, makeRel({ affinity: 35, knowsPrivateBio: false })).met,
    false,
    'Agnes Tachyon must NOT unlock at 35% Bond without private story'
  );
  assert.equal(
    evaluateLorebookTitle(tachyonEntry, makeRel({ affinity: 0, knowsPrivateBio: true })).met,
    true,
    'Agnes Tachyon must unlock when private bio is learned'
  );
  assert.equal(
    evaluateLorebookTitle(tachyonEntry, makeRel({ affinity: 60, knowsPrivateBio: false })).met,
    true,
    'Agnes Tachyon must unlock at 60% Bond'
  );

  // High-difficulty anchors
  assert.equal(
    evaluateLorebookTitle(
      getSpecialTitlesForCharId('gentildonna')[0],
      makeRel({ affinity: 60, memories: ['m1', 'm2', 'm3'] })
    ).met,
    false
  );
  assert.equal(
    evaluateLorebookTitle(
      getSpecialTitlesForCharId('gentildonna')[0],
      makeRel({ affinity: 60, memories: ['m1', 'm2', 'm3', 'm4'] })
    ).met,
    true
  );
  assert.equal(
    evaluateLorebookTitle(
      getSpecialTitlesForCharId('daiichi-ruby')[0],
      makeRel({ affinity: 55, titleProgress: { dmCount: 5 } })
    ).met,
    false
  );
  assert.equal(
    evaluateLorebookTitle(
      getSpecialTitlesForCharId('daiichi-ruby')[0],
      makeRel({ affinity: 55, titleProgress: { dmCount: 6 } })
    ).met,
    true
  );
  assert.equal(
    evaluateLorebookTitle(
      getSpecialTitlesForCharId('tazuna-hayakawa')[0],
      makeRel({ knowsPrivateBio: true, affinity: 49 })
    ).met,
    false
  );
  assert.equal(
    evaluateLorebookTitle(
      getSpecialTitlesForCharId('tazuna-hayakawa')[0],
      makeRel({ knowsPrivateBio: true, affinity: 50 })
    ).met,
    true
  );
  assert.equal(
    evaluateLorebookTitle(
      getSpecialTitlesForCharId('still-in-love')[0],
      makeRel({ knowsPrivateBio: true, affinity: 44 })
    ).met,
    false
  );
  assert.equal(
    evaluateLorebookTitle(
      getSpecialTitlesForCharId('still-in-love')[0],
      makeRel({ knowsPrivateBio: true, affinity: 45 })
    ).met,
    true
  );

  // Behind the Profile + Ikuno Dictus preservation & dedupe
  const beforePrivate = evaluateNewUnlockedTitles('special-week', makeRel({ affinity: 30, knowsPrivateBio: false }));
  assert.ok(!beforePrivate.includes('Behind the Profile'));
  const afterPrivate = evaluateNewUnlockedTitles('special-week', makeRel({ affinity: 30, knowsPrivateBio: true }));
  assert.ok(afterPrivate.includes('Behind the Profile'));

  // Ikuno always displays "The Creator's Not-So-Secret Favorite" even with empty relation, and never duplicates
  const ikunoFreshDisplay = getDisplayedCharacterTitles('ikuno-dictus', undefined);
  assert.deepEqual(ikunoFreshDisplay, [IKUNO_SPECIAL_CREATOR_TITLE]);
  const ikunoFull = evaluateNewUnlockedTitles(
    'ikuno-dictus',
    makeRel({
      affinity: 80,
      knowsCreator: true,
      knowsPrivateBio: true,
      unlockedTitles: [IKUNO_SPECIAL_CREATOR_TITLE, IKUNO_SPECIAL_CREATOR_TITLE],
    })
  );
  assert.equal(
    ikunoFull.filter((t) => t === IKUNO_SPECIAL_CREATOR_TITLE).length,
    1,
    'Ikuno exclusive title must never duplicate'
  );
  assert.ok(ikunoFull.includes('Behind the Profile'));
  assert.ok(!ikunoFull.includes('Keeper of the Creator Secret'), 'Ikuno uses her exclusive title instead of generic creator title');

  // Repeated unlock notification guard
  const notifsFirst = getNewUnlockedTitleNotifications('admire-vega', [], ['Keeper of Quiet Stars']);
  assert.equal(notifsFirst.length, 1);
  const notifsRepeat = getNewUnlockedTitleNotifications('admire-vega', ['Keeper of Quiet Stars'], ['Keeper of Quiet Stars']);
  assert.equal(notifsRepeat.length, 0);

  // Server persistence & universe isolation across real Universe A and Universe B
  const sA = createInitialWorldState();
  const relA = applyRelationUpdatesToMap(sA.relations, [
    { authorId: 'beauty-anshinzawa', titleProgressDelta: { eventCount: 1 }, affinityDelta: 1.0 },
    { authorId: 'aoi-kiryuin', titleProgressDelta: { activityCount: 1 }, affinityDelta: 2.0 },
    { authorId: 'tsurumaru-tsuyoshi', affinityDelta: 30.0 },
    { authorId: 'special-week', affinityDelta: 35.0 },
    { authorId: 'air-messiah', affinityDelta: 35.0 },
    { authorId: 'admire-vega', titleProgressDelta: { dmCount: 10 }, affinityDelta: 5.0 },
    { authorId: 'almond-eye', titleProgressDelta: { raceInteractions: 2 } },
    { authorId: 'agnes-tachyon', knowsPrivateBio: true },
  ]);
  sA.relations = relA.relations;

  const createA = await apiAt<{ universe: UniverseSummary }>(baseUrl, 'POST', '/api/universes', {
    token,
    body: { name: 'QA Titles A', state: sA },
  });
  assert.equal(createA.status, 201);
  const uniAId = createA.data.universe.id;

  const sB = createInitialWorldState();
  const createB = await apiAt<{ universe: UniverseSummary }>(baseUrl, 'POST', '/api/universes', {
    token,
    body: { name: 'QA Titles B', state: sB },
  });
  assert.equal(createB.status, 201);
  const uniBId = createB.data.universe.id;

  // Verify /api/titles/evaluate for Beauty Anshinzawa in Universe A vs Universe B
  const evalA = await apiAt<{ unlockedTitles: string[]; publicBadges: Array<{ title: string }> }>(
    baseUrl,
    'POST',
    '/api/titles/evaluate',
    {
      token,
      body: {
        charId: 'beauty-anshinzawa',
        universeId: uniAId,
        affinity: 1,
        titleProgress: { eventCount: 1 },
      },
    }
  );
  assert.equal(evalA.status, 200);
  assert.ok(evalA.data.unlockedTitles.includes('VIP of the Velvet Mirror'));

  const evalB = await apiAt<{ unlockedTitles: string[] }>(
    baseUrl,
    'POST',
    '/api/titles/evaluate',
    {
      token,
      body: {
        charId: 'beauty-anshinzawa',
        universeId: uniBId,
        affinity: 0,
        titleProgress: {},
      },
    }
  );
  assert.equal(evalB.status, 200);
  assert.ok(!evalB.data.unlockedTitles.includes('VIP of the Velvet Mirror'), 'Universe B must remain isolated');

  // Verify all 6 QA titles persisted on Universe A
  const getA = await apiAt<{ state: WorldState }>(baseUrl, 'GET', `/api/universes/${uniAId}`, { token });
  assert.equal(getA.status, 200);
  assert.ok(getA.data.state.relations['beauty-anshinzawa'].unlockedTitles?.includes('VIP of the Velvet Mirror'));
  assert.ok(getA.data.state.relations['aoi-kiryuin'].unlockedTitles?.includes('Partner in Careful Notes'));
  assert.ok(getA.data.state.relations['tsurumaru-tsuyoshi'].unlockedTitles?.includes('Emergency Tissue Provider'));
  assert.ok(getA.data.state.relations['special-week'].unlockedTitles?.includes('Japan’s Brightest Cheer'));
  assert.ok(getA.data.state.relations['air-messiah'].unlockedTitles?.includes('Steady Hand of Promise'));
  assert.ok(getA.data.state.relations['admire-vega'].unlockedTitles?.includes('Keeper of Quiet Stars'));
  assert.ok(getA.data.state.relations['almond-eye'].unlockedTitles?.includes('Eyewitness to Nine Crowns'));
  assert.ok(getA.data.state.relations['agnes-tachyon'].unlockedTitles?.includes('Favorite Guinea Pig'));
  assert.ok(getA.data.state.relations['agnes-tachyon'].unlockedTitles?.includes('Behind the Profile'));

  // Universe B remains untouched
  const getB = await apiAt<{ state: WorldState }>(baseUrl, 'GET', `/api/universes/${uniBId}`, { token });
  assert.equal(getB.status, 200);
  assert.equal(getB.data.state.relations['admire-vega'].unlockedTitles?.length ?? 0, 0);
  assert.ok(getDisplayedCharacterTitles('ikuno-dictus', getB.data.state.relations['ikuno-dictus']).includes(IKUNO_SPECIAL_CREATOR_TITLE));

  void accountId;
  console.log('  PASS: Special Titles difficulty, OR rules, Behind the Profile, Ikuno title, & universe isolation');
}

async function runRelationshipNotificationTests(baseUrl: string, token: string) {
  console.log('Running 5 Relationship / Chemistry Notification Regression Tests...');
  const world = createInitialWorldState();

  // Case 1: Capitalization difference only ("Strategic Allies With Tension" vs "Strategic Allies with tension")
  assert.equal(
    normalizeRelationshipKey('Strategic Allies With Tension'),
    normalizeRelationshipKey('Strategic Allies with tension')
  );
  assert.equal(hasRelationshipLabelChanged('Strategic Allies With Tension', 'Strategic Allies with tension'), false);
  const t1 = resolveRelationshipTransition({
    currentStatusLabel: 'Strategic Allies With Tension',
    affinity: 28,
    incomingTag: 'Strategic Allies with tension',
  });
  assert.equal(t1.changed, false);
  assert.equal(t1.nextStatus, 'Strategic Allies With Tension');

  // Case 2: Whitespace / punctuation formatting drift
  const t2 = resolveRelationshipTransition({
    currentStatusLabel: 'Strategic Allies With Tension',
    affinity: 28,
    incomingTag: '  Strategic   Allies with tension. ',
  });
  assert.equal(t2.changed, false);
  assert.equal(t2.nextStatus, 'Strategic Allies With Tension');

  // Case 3: Repeated identical AI relationshipTag across 3 consecutive DM turns -> zero false notifications
  let relMap: WorldState['relations'] = {
    ...world.relations,
    'ikuno-dictus': {
      ...world.relations['ikuno-dictus'],
      affinity: 25,
      statusLabel: 'Strategic Allies With Tension',
    },
  };
  for (let i = 0; i < 3; i++) {
    const res = applyRelationUpdatesToMap(relMap, [
      {
        authorId: 'ikuno-dictus',
        affinityDelta: 0.4,
        relationshipTag: i % 2 === 0 ? 'Strategic Allies with tension' : 'Strategic Allies With Tension',
        reason: `Turn ${i + 1}`,
      },
    ]);
    assert.equal(res.relationshipTransitions.length, 0, `Turn ${i + 1} must NOT emit relationship transition`);
    assert.equal(res.changes[0]?.statusLabel, undefined);
    relMap = res.relations;
    assert.equal(relMap['ikuno-dictus'].statusLabel, 'Strategic Allies With Tension');
  }

  // Case 4: Genuine relationship transition DOES notify and update canonical status
  // (Includes real track rivalry evidence so "Secret Lovers and Rivals" is genuinely supported.)
  const genuine = applyRelationUpdatesToMap(relMap, [
    {
      authorId: 'ikuno-dictus',
      affinityDelta: 0.8,
      relationshipTag: 'Secret Lovers and Rivals',
      memory: 'Challenged me to a match race on turf before confessing.',
      reason: 'Genuine turning point',
    },
  ]);
  assert.equal(genuine.relationshipTransitions.length, 1);
  assert.deepEqual(genuine.relationshipTransitions[0], {
    charId: 'ikuno-dictus',
    fromLabel: 'Strategic Allies With Tension',
    toLabel: 'Secret Lovers and Rivals',
  });
  assert.equal(genuine.changes[0]?.statusLabel, 'Secret Lovers and Rivals');
  assert.equal(genuine.relations['ikuno-dictus'].statusLabel, 'Secret Lovers and Rivals');

  // Case 5: Persistence across server save/reload & universe isolation
  world.relations = genuine.relations;
  const created = await apiAt<{ universe: UniverseSummary }>(baseUrl, 'POST', '/api/universes', {
    token,
    body: { name: 'Chemistry Regression Uni', state: world },
  });
  assert.equal(created.status, 201);
  const fetched = await apiAt<{ state: WorldState }>(baseUrl, 'GET', `/api/universes/${created.data.universe.id}`, { token });
  assert.equal(fetched.data.state.relations['ikuno-dictus'].statusLabel, 'Secret Lovers and Rivals');
  // Re-applying same label in lowercase after reload still emits 0 transitions
  const postReload = applyRelationUpdatesToMap(fetched.data.state.relations, [
    { authorId: 'ikuno-dictus', affinityDelta: 0.2, relationshipTag: 'secret lovers and rivals' },
  ]);
  assert.equal(postReload.relationshipTransitions.length, 0);

  console.log('  PASS: All 5 Relationship / Chemistry Notification regression tests passed');
}

async function runSaveRecoveryTests(
  dataDir: string,
  initialHandle: ChildHandle,
  token: string,
  accountId: string
): Promise<ChildHandle> {
  console.log('Running 8 Save Failure, Keepalive 64 KiB Fix & Retry Recovery Tests...');
  const storage = new MemoryStorage();
  const baseUrl = initialHandle.baseUrl;

  const initWorld = createInitialWorldState({
    id: 'w-ikuno',
    name: 'Ikuno Dictus My Beloved',
    premise: 'QA save test',
    tone: 'warm',
    createdAt: new Date().toISOString(),
  });
  const created = await apiAt<{ universe: UniverseSummary; state: WorldState }>(
    baseUrl,
    'POST',
    '/api/universes',
    {
      token,
      body: { name: 'Ikuno Dictus My Beloved', state: initWorld },
    }
  );
  assert.equal(created.status, 201);
  const uniId = created.data.universe.id;
  let currentRev = created.data.universe.revision || 1;

  // Test 1: 64 KiB keepalive overflow guard (large realistic WorldState > 100 KiB)
  const bigState = structuredClone(created.data.state);
  bigState.dms['ikuno-dictus'] = Array.from({ length: 45 }, (_, idx) => ({
    id: `dm_big_${idx}`,
    senderId: idx % 2 === 0 ? 'user' : 'ikuno-dictus',
    text: `Message ${idx} `.repeat(30),
    createdAt: new Date(Date.now() + idx * 1000).toISOString(),
  }));
  const fullBytes = measureUtf8ByteLength(JSON.stringify({ state: bigState, expectedRevision: currentRev }));
  assert.ok(fullBytes > KEEPALIVE_SAFE_BYTE_LIMIT, `Expected test full payload > 56 KiB, got ${fullBytes}`);
  const keepalivePlan = prepareKeepaliveSafeSavePatch(bigState, currentRev);
  if (keepalivePlan.useKeepalive) {
    const kaBytes = measureUtf8ByteLength(JSON.stringify(keepalivePlan.patch));
    assert.ok(kaBytes <= KEEPALIVE_SAFE_BYTE_LIMIT, `keepalive payload (${kaBytes}) must stay <= 56 KiB`);
  }

  // Test 2: Simulated network failure ("TypeError: Failed to fetch") preserves DMs, Bond, titles & universe name locally
  const dmState = structuredClone(created.data.state);
  dmState.dms['ikuno-dictus'] = [
    {
      id: 'dm_qa_1',
      senderId: 'user',
      text: 'Checking save queue resilience!',
      createdAt: '2027-01-02T10:00:00.000Z',
    },
    {
      id: 'dm_qa_2',
      senderId: 'ikuno-dictus',
      text: 'Noted. Everything is logged accurately.',
      createdAt: '2027-01-02T10:00:05.000Z',
    },
  ];
  dmState.relations['tsurumaru-tsuyoshi'].affinity = 31.2;
  dmState.relations['tsurumaru-tsuyoshi'].unlockedTitles = evaluateNewUnlockedTitles(
    'tsurumaru-tsuyoshi',
    dmState.relations['tsurumaru-tsuyoshi']
  );

  const failingAdapter = {
    async saveUniverse(): Promise<{ universe: UniverseSummary }> {
      throw new TypeError('Failed to fetch');
    },
  };
  const failedOutcome = await executeUniverseSaveWithRecovery({
    adapter: failingAdapter,
    userId: accountId,
    universeId: uniId,
    snapshot: dmState,
    expectedRevision: currentRev,
    retryDelaysMs: [5, 5],
    storage,
  });
  assert.equal(failedOutcome.ok, false);
  assert.equal(failedOutcome.attempts, 3, 'Should retry transient network error twice');
  assert.equal(failedOutcome.error?.kind, 'network');
  assert.equal(failedOutcome.error?.retryable, true);
  const rawDraft = storage.getItem(getUnsavedDraftStorageKey(accountId, uniId));
  assert.ok(rawDraft, 'Local recovery draft must exist after failed save');
  assert.ok(!rawDraft!.includes(token), 'Local recovery draft must NEVER store auth token');

  // Test 3: Restored connectivity + Retry save succeeds & clears local draft
  const liveAdapter = await saveViaHttpAdapter(baseUrl, token);
  const recoveredOutcome = await executeUniverseSaveWithRecovery({
    adapter: liveAdapter,
    userId: accountId,
    universeId: uniId,
    snapshot: dmState,
    expectedRevision: currentRev,
    storage,
    onRevisionUpdate: (r) => {
      currentRev = r;
    },
  });
  assert.equal(recoveredOutcome.ok, true);
  assert.equal(storage.getItem(getUnsavedDraftStorageKey(accountId, uniId)), null, 'Draft clears only after 200 OK');

  // Test 4: Repeated retries preserve exact chronological order & zero duplicates
  for (let i = 0; i < 3; i++) {
    const repeatRes = await executeUniverseSaveWithRecovery({
      adapter: liveAdapter,
      userId: accountId,
      universeId: uniId,
      snapshot: dmState,
      expectedRevision: currentRev,
      storage,
      onRevisionUpdate: (r) => {
        currentRev = r;
      },
    });
    assert.equal(repeatRes.ok, true);
  }
  const verifyOrder = await apiAt<{ state: WorldState }>(baseUrl, 'GET', `/api/universes/${uniId}`, { token });
  const ikunoThread = verifyOrder.data.state.dms['ikuno-dictus'] || [];
  assert.deepEqual(
    ikunoThread.map((m) => m.id),
    ['dm_qa_1', 'dm_qa_2'],
    'Repeated retries must never duplicate messages or break chronological order'
  );

  // Test 5: Real server shutdown & restart during unsaved DM changes -> Retry succeeds after new process boots
  const restartState = structuredClone(verifyOrder.data.state);
  restartState.dms['ikuno-dictus'].push({
    id: 'dm_qa_3',
    senderId: 'user',
    text: 'Sent right during a server restart!',
    createdAt: '2027-01-02T10:05:00.000Z',
  });
  await initialHandle.stop();
  const downOutcome = await executeUniverseSaveWithRecovery({
    adapter: liveAdapter,
    userId: accountId,
    universeId: uniId,
    snapshot: restartState,
    expectedRevision: currentRev,
    retryDelaysMs: [5],
    storage,
  });
  assert.equal(downOutcome.ok, false);
  assert.equal(downOutcome.error?.kind, 'network');
  assert.ok(storage.getItem(getUnsavedDraftStorageKey(accountId, uniId)));

  // Boot fresh Node server sharing temp UMAX_DATA_DIR
  const restartedHandle = await spawnChildServer(dataDir);
  const restartedAdapter = await saveViaHttpAdapter(restartedHandle.baseUrl, token);
  const afterRestartOutcome = await executeUniverseSaveWithRecovery({
    adapter: restartedAdapter,
    userId: accountId,
    universeId: uniId,
    snapshot: restartState,
    expectedRevision: currentRev,
    storage,
    onRevisionUpdate: (r) => {
      currentRev = r;
    },
  });
  assert.equal(afterRestartOutcome.ok, true);

  const afterRestartFetch = await apiAt<{ universe: UniverseSummary; state: WorldState }>(
    restartedHandle.baseUrl,
    'GET',
    `/api/universes/${uniId}`,
    { token }
  );
  assert.equal(afterRestartFetch.data.universe.name, 'Ikuno Dictus My Beloved');
  assert.deepEqual(
    afterRestartFetch.data.state.dms['ikuno-dictus'].map((m) => m.id),
    ['dm_qa_1', 'dm_qa_2', 'dm_qa_3']
  );

  // Test 6: 409 VERSION_CONFLICT concurrent revision safety -> merges server + local without overwriting
  const concurrentServerState = structuredClone(afterRestartFetch.data.state);
  concurrentServerState.dms['ikuno-dictus'].push({
    id: 'dm_qa_4_server',
    senderId: 'ikuno-dictus',
    text: 'Saved from tab B earlier.',
    createdAt: '2027-01-02T10:06:00.000Z',
  });
  const bumpRes = await apiAt<{ universe: UniverseSummary }>(
    restartedHandle.baseUrl,
    'PUT',
    `/api/universes/${uniId}`,
    {
      token,
      body: { state: concurrentServerState, expectedRevision: currentRev },
    }
  );
  assert.equal(bumpRes.status, 200);
  const staleExpectedRev = currentRev; // intentionally stale!
  const localDivergedState = structuredClone(afterRestartFetch.data.state);
  localDivergedState.dms['ikuno-dictus'].push({
    id: 'dm_qa_5_local',
    senderId: 'user',
    text: 'Saved from tab A with stale revision!',
    createdAt: '2027-01-02T10:07:00.000Z',
  });

  const conflictOutcome = await executeUniverseSaveWithRecovery({
    adapter: restartedAdapter,
    userId: accountId,
    universeId: uniId,
    snapshot: localDivergedState,
    expectedRevision: staleExpectedRev,
    storage,
    onRevisionUpdate: (r) => {
      currentRev = r;
    },
  });
  assert.equal(conflictOutcome.ok, true);
  assert.ok(conflictOutcome.reconciledState, '409 recovery must return merged reconciledState');
  const mergedFetch = await apiAt<{ state: WorldState }>(
    restartedHandle.baseUrl,
    'GET',
    `/api/universes/${uniId}`,
    { token }
  );
  assert.deepEqual(
    mergedFetch.data.state.dms['ikuno-dictus'].map((m) => m.id),
    ['dm_qa_1', 'dm_qa_2', 'dm_qa_3', 'dm_qa_4_server', 'dm_qa_5_local'],
    '409 reconciliation must preserve BOTH tab A and tab B messages in chronological order'
  );

  // Test 7: 401 Auth expiration error stops futile retries & keeps draft cached
  const err401 = Object.assign(new Error('Authentication required.'), { status: 401 });
  const c401 = classifySaveError(err401);
  assert.equal(c401.kind, 'auth');
  assert.equal(c401.retryable, false);
  const authFailOutcome = await executeUniverseSaveWithRecovery({
    adapter: {
      async saveUniverse() {
        throw err401;
      },
    },
    userId: accountId,
    universeId: uniId,
    snapshot: mergedFetch.data.state,
    retryDelaysMs: [10, 10],
    storage,
  });
  assert.equal(authFailOutcome.ok, false);
  assert.equal(authFailOutcome.attempts, 1, 'Auth 401 must NOT burn retry attempts');
  assert.ok(storage.getItem(getUnsavedDraftStorageKey(accountId, uniId)), 'Draft kept safely on 401');

  // Test 8: Post-refresh recovery from local cache (restores DMs, Bond, titles, knowsPrivateBio)
  const unsavedSnap = structuredClone(mergedFetch.data.state);
  unsavedSnap.dms['ikuno-dictus'].push({
    id: 'dm_qa_6_cached',
    senderId: 'user',
    text: 'Unsaved before browser refresh',
    createdAt: '2027-01-02T10:08:00.000Z',
  });
  unsavedSnap.relations['special-week'] = {
    ...unsavedSnap.relations['special-week'],
    affinity: 36.5,
    knowsPrivateBio: true,
    lastInteractedAt: '2027-01-02T10:08:00.000Z',
    unlockedTitles: evaluateNewUnlockedTitles('special-week', {
      ...unsavedSnap.relations['special-week'],
      affinity: 36.5,
      knowsPrivateBio: true,
    }),
  };
  saveUnsavedDraftToStorage(accountId, uniId, unsavedSnap, storage);

  const staleServerHydrated = structuredClone(mergedFetch.data.state);
  const recovered = mergeUnsavedDraftIntoState(accountId, uniId, staleServerHydrated, storage);
  assert.ok(recovered.recoveredCount >= 2, 'Should recover both cached DM and relation updates');
  assert.ok(recovered.state.dms['ikuno-dictus'].some((m) => m.id === 'dm_qa_6_cached'));
  assert.equal(recovered.state.relations['special-week'].affinity, 36.5);
  assert.ok(recovered.state.relations['special-week'].unlockedTitles?.includes('Japan’s Brightest Cheer'));
  assert.ok(recovered.state.relations['special-week'].unlockedTitles?.includes('Behind the Profile'));

  console.log('  PASS: All 8 Save Failure, Keepalive Guard & Retry Recovery tests passed');
  return restartedHandle;
}

async function runAll() {
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'umax-qa-roadmap-'));
  let child: ChildHandle | null = null;
  try {
    child = await spawnChildServer(tempDir);

    // Register isolated test creator account in temporary UMAX_DATA_DIR
    const reg = await apiAt<{ user: { id: string; isCreator: boolean }; token: string }>(
      child.baseUrl,
      'POST',
      '/api/auth/register',
      {
        body: {
          username: 'sahnenmann',
          publicHandle: 'sahnenmann',
          password: 'qa-strong-password-1234',
        },
      }
    );
    assert.equal(reg.status, 201);
    assert.equal(reg.data.user.isCreator, true);
    const token = reg.data.token;
    const accountId = reg.data.user.id;

    await runSpecialTitlesTests(child.baseUrl, token, accountId);
    await runRelationshipNotificationTests(child.baseUrl, token);
    child = await runSaveRecoveryTests(tempDir, child, token, accountId);

    console.log('\nALL QA ROADMAP AUTOMATED REGRESSION TESTS PASSED!');
  } finally {
    await child?.stop();
    fs.rmSync(tempDir, { recursive: true, force: true });
  }
}

if (process.env.UMAX_QA_CHILD_SERVER === '1') {
  runChildServerProcess().catch((err) => {
    console.error(err);
    process.exit(1);
  });
} else {
  runAll().catch((err) => {
    console.error('QA Roadmap test failed:', err);
    process.exit(1);
  });
}
