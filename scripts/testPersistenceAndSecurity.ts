import assert from 'node:assert/strict';
import { spawn, type ChildProcess } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// 1x1 valid PNG data URL for attachment persistence tests
const TINY_PNG_DATA_URL =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
const TINY_PNG_BYTES = Buffer.from(TINY_PNG_DATA_URL.split(',')[1], 'base64');

const __filename = fileURLToPath(import.meta.url);

// Child worker mode: runs a real independent OS Node.js/Express process sharing UMAX_DATA_DIR
async function runChildServerProcess() {
  process.env.UMAX_TEST_MODE = '1';
  const { app } = await import('../server.js');
  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address() as AddressInfo;
  process.stdout.write(`UMAX_CHILD_READY:${port}:${process.pid}\n`);

  const shutdown = () => {
    server.close(() => {
      process.exit(0);
    });
    setTimeout(() => process.exit(0), 1500).unref();
  };
  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}

interface ChildHandle {
  proc: ChildProcess;
  baseUrl: string;
  pid: number;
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
      UMAX_CHILD_SERVER: '1',
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  let stdoutBuf = '';
  let stderrBuf = '';

  const readyInfo = await new Promise<{ port: number; pid: number }>((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error(`Timed out waiting for child server. stdout=${stdoutBuf} stderr=${stderrBuf}`));
    }, 15_000);

    proc.stdout?.on('data', (chunk: Buffer) => {
      stdoutBuf += chunk.toString('utf8');
      const match = stdoutBuf.match(/UMAX_CHILD_READY:(\d+):(\d+)/);
      if (match) {
        clearTimeout(timer);
        resolve({ port: Number(match[1]), pid: Number(match[2]) });
      }
    });
    proc.stderr?.on('data', (chunk: Buffer) => {
      stderrBuf += chunk.toString('utf8');
    });
    proc.once('exit', (code) => {
      clearTimeout(timer);
      reject(new Error(`Child server exited early (code=${code}). stderr=${stderrBuf}`));
    });
  });

  const stop = async () => {
    if (proc.exitCode !== null || proc.killed) {
      return;
    }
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

  return {
    proc,
    baseUrl: `http://127.0.0.1:${readyInfo.port}`,
    pid: readyInfo.pid,
    stop,
  };
}

async function apiAt(
  baseUrl: string,
  method: string,
  urlPath: string,
  opts?: {
    body?: unknown;
    token?: string;
    cookie?: string;
    headers?: Record<string, string>;
    omitXRequested?: boolean;
  }
) {
  const headers: Record<string, string> = {
    ...(opts?.omitXRequested ? {} : { 'X-Requested-With': 'UmaX' }),
    ...(opts?.body !== undefined ? { 'Content-Type': 'application/json' } : {}),
    ...(opts?.token ? { Authorization: `Bearer ${opts.token}` } : {}),
    ...(opts?.cookie ? { Cookie: opts.cookie } : {}),
    ...(opts?.headers || {}),
  };
  const res = await fetch(`${baseUrl}${urlPath}`, {
    method,
    headers,
    body: opts?.body !== undefined ? JSON.stringify(opts.body) : undefined,
  });
  const setCookie = res.headers.get('set-cookie') || '';
  const buf = Buffer.from(await res.arrayBuffer());
  const text = buf.toString('utf8');
  let json: any = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = text;
  }
  return { status: res.status, json, buf, setCookie, headers: res.headers };
}

function computePortableSha256(bundle: {
  account: unknown;
  universes: unknown;
  personas: unknown;
  uploads: unknown;
}): string {
  return crypto
    .createHash('sha256')
    .update(
      JSON.stringify({
        account: bundle.account,
        universes: bundle.universes,
        personas: bundle.personas,
        uploads: bundle.uploads,
      })
    )
    .digest('hex');
}

async function main() {
  const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'umax-persistence-test-'));
  const restartRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'umax-restart-proc-test-'));
  const activeChildren: ChildHandle[] = [];

  process.env.UMAX_DATA_DIR = tempRoot;
  process.env.UMAX_TEST_MODE = '1';

  const [{ app }, dbMod] = await Promise.all([
    import('../server.js'),
    import('../server/db.js'),
  ]);

  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address() as AddressInfo;
  const baseUrl = `http://127.0.0.1:${port}`;
  const api = (
    method: string,
    urlPath: string,
    opts?: Parameters<typeof apiAt>[3]
  ) => apiAt(baseUrl, method, urlPath, opts);

  let passed = 0;
  function check(name: string, fn: () => void | Promise<void>) {
    return (async () => {
      await fn();
      passed++;
      console.log(`PASS [${passed}]: ${name}`);
    })();
  }

  try {
    // 1. Register creator account + verify handle reservation + cookie & token session
    let creatorToken = '';
    let creatorRecovery = '';
    let creatorId = '';

    await check('Register creator account (sahnenmann / @sahnenmann) with zero secret leaks', async () => {
      const reg = await api('POST', '/api/auth/register', {
        body: {
          username: 'sahnenmann',
          publicHandle: 'sahnenmann',
          password: 'CreatorPassword!2026',
        },
      });
      assert.equal(reg.status, 201);
      assert.equal(reg.json.user.isCreator, true);
      assert.equal(reg.json.user.username, 'sahnenmann');
      assert.equal(reg.json.user.publicHandle, 'sahnenmann');
      assert.ok(reg.json.recoveryCode.startsWith('UMAX-'));
      assert.equal(reg.json.user.passwordHash, undefined);
      assert.equal(reg.json.user.recoveryHash, undefined);
      assert.ok(reg.setCookie.includes('umax_session='));

      creatorToken = reg.json.token;
      creatorRecovery = reg.json.recoveryCode;
      creatorId = reg.json.user.id;
      const creatorCookie = reg.setCookie.split(';')[0];

      const meCookie = await api('GET', '/api/auth/me', { cookie: creatorCookie });
      assert.equal(meCookie.status, 200);
      assert.equal(meCookie.json.user.id, creatorId);
      assert.equal(meCookie.json.user.isCreator, true);
    });

    // 2. Duplicate registration & concurrent registration race prevention + reserved handle/username check
    await check('Block duplicate & concurrent creator registrations (409 DUPLICATE_ACCOUNT) and lookalike usernames/handles (403)', async () => {
      const dup = await api('POST', '/api/auth/register', {
        body: { username: 'SAHNENMANN', publicHandle: 'other_handle', password: 'AnotherPassword!1' },
      });
      assert.equal(dup.status, 409);
      assert.equal(dup.json.code, 'DUPLICATE_ACCOUNT');

      const fakeUsername = await api('POST', '/api/auth/register', {
        body: { username: 'sahnemann', publicHandle: 'other_handle2', password: 'AnotherPassword!1' },
      });
      assert.equal(fakeUsername.status, 403);
      assert.equal(fakeUsername.json.code, 'RESERVED_HANDLE');

      const fakeHandle = await api('POST', '/api/auth/register', {
        body: { username: 'impostor1', publicHandle: 'sahneman', password: 'Password123!' },
      });
      assert.equal(fakeHandle.status, 403);
      assert.equal(fakeHandle.json.code, 'RESERVED_HANDLE');

      const [r1, r2] = await Promise.all([
        api('POST', '/api/auth/register', {
          body: { username: 'race_user', publicHandle: 'race_one', password: 'Password123!' },
        }),
        api('POST', '/api/auth/register', {
          body: { username: 'race_user', publicHandle: 'race_two', password: 'Password123!' },
        }),
      ]);
      const statuses = [r1.status, r2.status].sort();
      assert.deepEqual(statuses, [201, 409]);
    });

    // 3. Logout, in-memory cache reset, login, and password recovery preserve account ID & creator status
    await check('In-memory cache reset + logout + login + password recovery preserve account ID & isCreator', async () => {
      const logout = await api('POST', '/api/auth/logout', { token: creatorToken });
      assert.equal(logout.status, 200);

      const afterLogout = await api('GET', '/api/auth/me', { token: creatorToken });
      assert.equal(afterLogout.json.user, null);

      const unauthUni = await api('GET', '/api/universes', { token: creatorToken });
      assert.equal(unauthUni.status, 401);

      // Explicit in-memory cache reset check (distinct from the separate OS process restart test below)
      dbMod.resetDbCacheForTesting();

      const login = await api('POST', '/api/auth/login', {
        body: { username: 'sahnenmann', password: 'CreatorPassword!2026' },
      });
      assert.equal(login.status, 200);
      assert.equal(login.json.user.id, creatorId);
      assert.equal(login.json.user.isCreator, true);
      const oldToken = login.json.token;

      const rec = await api('POST', '/api/auth/recover', {
        body: {
          username: 'sahnenmann',
          recoveryCode: creatorRecovery,
          newPassword: 'UpdatedPassword!2027',
        },
      });
      assert.equal(rec.status, 200);
      assert.equal(rec.json.user.id, creatorId);
      assert.equal(rec.json.user.isCreator, true);
      creatorToken = rec.json.token;

      const staleCheck = await api('GET', '/api/universes', { token: oldToken });
      assert.equal(staleCheck.status, 401);
    });

    // 4. Create 2 universes, persist 33 DMs (>24 limit, zero truncation), attachments & non-destructive merge
    let uni1Id = '';
    let uni2Id = '';
    let uni1Rev = 1;
    let uploadedDmUrl = '';

    await check('Persist 33 Ikuno DMs without truncation, keep Universe 1 name, isolate Universe 2, and upload PNG', async () => {
      const up = await api('POST', '/api/uploads/image', {
        token: creatorToken,
        body: { dataUrl: TINY_PNG_DATA_URL, scope: 'dm' },
      });
      assert.ok(up.status === 200 || up.status === 201);
      uploadedDmUrl = up.json.url;

      const dms: any[] = [];
      for (let i = 0; i < 32; i++) {
        dms.push({
          id: `dm_${i}`,
          senderId: i % 2 === 0 ? 'user' : 'ikuno-dictus',
          text: `Message number ${i + 1}`,
          createdAt: new Date(Date.UTC(2026, 11, 24, 1, i, 0)).toISOString(),
          ...(i === 0 ? { imageUrl: uploadedDmUrl } : {}),
        });
      }

      const c1 = await api('POST', '/api/universes', {
        token: creatorToken,
        body: {
          name: 'Ikuno Dictus My Beloved',
          state: {
            world: { id: 'custom', name: 'Ikuno Dictus My Beloved', tagline: 't', themePrompt: 'p' },
            dayNumber: 5,
            persona: { displayName: 'Sahnenmann', handle: 'sahnenmann', role: 'Trainer', bio: '' },
            dms: { 'ikuno-dictus': dms },
            relations: {
              'ikuno-dictus': {
                affinity: 14.5,
                knowsCreator: true,
                knowsPrivateBio: true,
                unlockedTitles: ["The Creator's Not-So-Secret Favorite"],
                memories: ['Walked after evening training'],
              },
            },
          },
        },
      });
      assert.equal(c1.status, 201);
      uni1Id = c1.json.universe.id;
      uni1Rev = c1.json.universe.revision;
      assert.equal(c1.json.universe.name, 'Ikuno Dictus My Beloved');

      const c2 = await api('POST', '/api/universes', {
        token: creatorToken,
        body: {
          name: 'Alternate Turf',
          state: {
            world: { id: 'alt', name: 'Alternate Turf', tagline: 't', themePrompt: 'p' },
            dayNumber: 1,
            persona: { displayName: 'Alt', handle: 'sahnenmann', role: 'Trainer', bio: '' },
            dms: {},
            relations: {},
          },
        },
      });
      assert.equal(c2.status, 201);
      uni2Id = c2.json.universe.id;

      const partialSave = await api('PUT', `/api/universes/${uni1Id}`, {
        token: creatorToken,
        body: {
          expectedRevision: uni1Rev,
          state: {
            world: { id: 'custom', name: 'Ikuno Dictus My Beloved', tagline: 't', themePrompt: 'p' },
            dayNumber: 6,
            persona: { displayName: 'Sahnenmann', handle: 'sahnenmann', role: 'Trainer', bio: '' },
            dms: {
              'ikuno-dictus': [
                dms[31],
                {
                  id: 'dm_32',
                  senderId: 'user',
                  text: 'Final surviving message 33',
                  createdAt: new Date(Date.UTC(2026, 11, 24, 2, 0, 0)).toISOString(),
                },
              ],
            },
            relations: {
              'ikuno-dictus': { affinity: 16.0 },
            },
          },
        },
      });
      assert.equal(partialSave.status, 200);
      uni1Rev = partialSave.json.universe.revision;
      assert.ok(uni1Rev >= 2);

      dbMod.resetDbCacheForTesting();
      const g1 = await api('GET', `/api/universes/${uni1Id}`, { token: creatorToken });
      assert.equal(g1.status, 200);
      assert.equal(g1.json.universe.name, 'Ikuno Dictus My Beloved');
      assert.equal(g1.json.state.dms['ikuno-dictus'].length, 33);
      assert.equal(g1.json.state.relations['ikuno-dictus'].knowsCreator, true);
      assert.equal(g1.json.state.relations['ikuno-dictus'].knowsPrivateBio, true);
      assert.ok(
        g1.json.state.relations['ikuno-dictus'].unlockedTitles.includes(
          "The Creator's Not-So-Secret Favorite"
        )
      );

      const g2 = await api('GET', `/api/universes/${uni2Id}`, { token: creatorToken });
      assert.equal(Object.keys(g2.json.state.dms || {}).length, 0);
    });

    // 5. Optimistic revision conflict + in-process concurrent updates (universes & personas)
    let savedPersonaId = '';
    await check('Reject stale expectedRevision (409) & serialize concurrent universe + persona mutations', async () => {
      const stale = await api('PUT', `/api/universes/${uni1Id}`, {
        token: creatorToken,
        body: { expectedRevision: 1, name: 'Should Not Overwrite' },
      });
      assert.equal(stale.status, 409);
      assert.equal(stale.json.code, 'VERSION_CONFLICT');
      assert.equal(stale.json.universe.name, 'Ikuno Dictus My Beloved');

      // Concurrent universe PUTs
      const conc = await Promise.all([
        api('PUT', `/api/universes/${uni1Id}`, {
          token: creatorToken,
          body: {
            state: {
              dms: {
                'ikuno-dictus': [
                  {
                    id: 'dm_conc_1',
                    senderId: 'user',
                    text: 'Concurrent A',
                    createdAt: new Date(Date.UTC(2026, 11, 24, 3, 0, 0)).toISOString(),
                  },
                ],
              },
            },
          },
        }),
        api('PUT', `/api/universes/${uni1Id}`, {
          token: creatorToken,
          body: {
            state: {
              dms: {
                'ikuno-dictus': [
                  {
                    id: 'dm_conc_2',
                    senderId: 'ikuno-dictus',
                    text: 'Concurrent B',
                    createdAt: new Date(Date.UTC(2026, 11, 24, 3, 1, 0)).toISOString(),
                  },
                ],
              },
            },
          },
        }),
      ]);
      assert.equal(conc[0].status, 200);
      assert.equal(conc[1].status, 200);

      // Concurrent persona creates (same persona race -> [201, 409]; distinct personas -> [201, 201])
      const [pRace1, pRace2] = await Promise.all([
        api('POST', '/api/personas', {
          token: creatorToken,
          body: { displayName: 'RacePersona', handle: 'race_persona', role: 'Trainer' },
        }),
        api('POST', '/api/personas', {
          token: creatorToken,
          body: { displayName: 'RacePersona', handle: 'race_persona', role: 'Trainer' },
        }),
      ]);
      assert.deepEqual([pRace1.status, pRace2.status].sort(), [201, 409]);
      savedPersonaId = pRace1.status === 201 ? pRace1.json.persona.id : pRace2.json.persona.id;

      // Concurrent persona PUTs must not corrupt DB
      const [pPut1, pPut2] = await Promise.all([
        api('PUT', `/api/personas/${savedPersonaId}`, {
          token: creatorToken,
          body: { bio: 'Updated Bio A' },
        }),
        api('PUT', `/api/personas/${savedPersonaId}`, {
          token: creatorToken,
          body: { role: 'Head Trainer' },
        }),
      ]);
      assert.equal(pPut1.status, 200);
      assert.equal(pPut2.status, 200);

      const verify = await api('GET', `/api/universes/${uni1Id}`, { token: creatorToken });
      const ids = verify.json.state.dms['ikuno-dictus'].map((m: any) => m.id);
      assert.equal(ids.length, 35);
      assert.ok(ids.includes('dm_conc_1'));
      assert.ok(ids.includes('dm_conc_2'));
    });

    // 6. REAL SEPARATE OS PROCESS RESTART TEST (not cache clear!) + Cross-Process Concurrent Writes
    await check('Survive real separate OS process termination/restart (sessions, IDs, creator, DMs, Bond, memories, titles, personas, attachments)', async () => {
      const childA = await spawnChildServer(restartRoot);
      activeChildren.push(childA);

      const regA = await apiAt(childA.baseUrl, 'POST', '/api/auth/register', {
        body: {
          username: 'sahnenmann',
          publicHandle: 'sahnenmann',
          password: 'RealProcessPassword!99',
        },
      });
      assert.equal(regA.status, 201);
      const tokenA = regA.json.token as string;
      const cookieA = regA.setCookie.split(';')[0];
      const accountIdA = regA.json.user.id as string;
      assert.equal(regA.json.user.isCreator, true);

      const upA = await apiAt(childA.baseUrl, 'POST', '/api/uploads/image', {
        token: tokenA,
        body: { dataUrl: TINY_PNG_DATA_URL, scope: 'dm' },
      });
      assert.equal(upA.status, 200);
      const uploadUrlA = upA.json.url as string;

      const dmsA = Array.from({ length: 30 }, (_, i) => ({
        id: `proc_dm_${i}`,
        senderId: i % 2 === 0 ? 'user' : 'ikuno-dictus',
        text: `Cross-process persistent DM #${i + 1}`,
        createdAt: new Date(Date.UTC(2026, 11, 25, 0, i, 0)).toISOString(),
        ...(i === 0 ? { imageUrl: uploadUrlA } : {}),
      }));

      const uniA = await apiAt(childA.baseUrl, 'POST', '/api/universes', {
        token: tokenA,
        body: {
          name: 'Ikuno Dictus My Beloved',
          state: {
            world: { id: 'custom', name: 'Ikuno Dictus My Beloved', tagline: 't', themePrompt: 'p' },
            dayNumber: 9,
            persona: { displayName: 'Sahnenmann', handle: 'sahnenmann', role: 'Trainer', bio: '' },
            dms: { 'ikuno-dictus': dmsA },
            relations: {
              'ikuno-dictus': {
                affinity: 18.7,
                knowsCreator: true,
                knowsPrivateBio: true,
                unlockedTitles: ["The Creator's Not-So-Secret Favorite"],
                memories: ['Late evening cool-down jog', 'Shared umbrella at Fuchu station'],
              },
            },
          },
        },
      });
      assert.equal(uniA.status, 201);
      const uniIdA = uniA.json.universe.id as string;

      const personaA = await apiAt(childA.baseUrl, 'POST', '/api/personas', {
        token: tokenA,
        body: { displayName: 'Sahnenmann', handle: 'sahnenmann', role: 'Lead Trainer', bio: 'Real Restart Bio' },
      });
      assert.equal(personaA.status, 201);

      // Terminate Process A cleanly via SIGTERM
      await childA.stop();
      assert.ok(childA.proc.exitCode !== null, 'Process A must be fully terminated');

      // Spawn a brand-new Process B pointing to the exact same UMAX_DATA_DIR
      const childB = await spawnChildServer(restartRoot);
      activeChildren.push(childB);
      assert.notEqual(childB.pid, childA.pid);

      // Original token & cookie from terminated Process A remain valid in Process B
      const meB = await apiAt(childB.baseUrl, 'GET', '/api/auth/me', { token: tokenA });
      assert.equal(meB.status, 200);
      assert.equal(meB.json.user.id, accountIdA);
      assert.equal(meB.json.user.isCreator, true);

      const meCookieB = await apiAt(childB.baseUrl, 'GET', '/api/auth/me', { cookie: cookieA });
      assert.equal(meCookieB.json.user.id, accountIdA);

      // Fresh login in Process B succeeds with original password and returns identical account ID & creator status
      const loginB = await apiAt(childB.baseUrl, 'POST', '/api/auth/login', {
        body: { username: 'sahnenmann', password: 'RealProcessPassword!99' },
      });
      assert.equal(loginB.status, 200);
      assert.equal(loginB.json.user.id, accountIdA);
      assert.equal(loginB.json.user.isCreator, true);

      // Universe name, all 30 DMs, Bond, memories, unlocked titles, personas & attachment bytes survived
      const getUniB = await apiAt(childB.baseUrl, 'GET', `/api/universes/${uniIdA}`, { token: tokenA });
      assert.equal(getUniB.status, 200);
      assert.equal(getUniB.json.universe.name, 'Ikuno Dictus My Beloved');
      assert.equal(getUniB.json.state.dms['ikuno-dictus'].length, 30);
      assert.equal(getUniB.json.state.relations['ikuno-dictus'].affinity, 18.7);
      assert.deepEqual(getUniB.json.state.relations['ikuno-dictus'].memories, [
        'Late evening cool-down jog',
        'Shared umbrella at Fuchu station',
      ]);
      assert.ok(
        getUniB.json.state.relations['ikuno-dictus'].unlockedTitles.includes(
          "The Creator's Not-So-Secret Favorite"
        )
      );

      const listPersonasB = await apiAt(childB.baseUrl, 'GET', '/api/personas', { token: tokenA });
      assert.equal(listPersonasB.status, 200);
      assert.ok(listPersonasB.json.personas.some((p: any) => p.bio === 'Real Restart Bio'));

      const imgB = await apiAt(childB.baseUrl, 'GET', uploadUrlA, { token: tokenA });
      assert.equal(imgB.status, 200);
      assert.equal(Buffer.compare(imgB.buf, TINY_PNG_BYTES), 0);

      // Also test /api/titles/evaluate under lock across process restart
      const titleEvalB = await apiAt(childB.baseUrl, 'POST', '/api/titles/evaluate', {
        token: tokenA,
        body: { universeId: uniIdA, charId: 'ikuno-dictus' },
      });
      assert.equal(titleEvalB.status, 200);
      assert.ok(
        titleEvalB.json.unlockedTitles.includes("The Creator's Not-So-Secret Favorite")
      );

      // Cross-Process Concurrent Write Test: spawn Process C alongside Process B on same restartRoot
      const childC = await spawnChildServer(restartRoot);
      activeChildren.push(childC);
      assert.notEqual(childC.pid, childB.pid);

      const crossWrites = await Promise.all([
        apiAt(childB.baseUrl, 'POST', '/api/auth/register', {
          body: { username: 'cross_proc_user_b', publicHandle: 'cross_b', password: 'PasswordCross!1' },
        }),
        apiAt(childC.baseUrl, 'POST', '/api/auth/register', {
          body: { username: 'cross_proc_user_c', publicHandle: 'cross_c', password: 'PasswordCross!2' },
        }),
        apiAt(childB.baseUrl, 'PUT', `/api/universes/${uniIdA}`, {
          token: tokenA,
          body: {
            state: {
              dms: {
                'ikuno-dictus': [
                  {
                    id: 'cross_dm_b',
                    senderId: 'user',
                    text: 'Written by Child Process B',
                    createdAt: new Date(Date.UTC(2026, 11, 25, 4, 0, 0)).toISOString(),
                  },
                ],
              },
            },
          },
        }),
        apiAt(childC.baseUrl, 'PUT', `/api/universes/${uniIdA}`, {
          token: tokenA,
          body: {
            state: {
              dms: {
                'ikuno-dictus': [
                  {
                    id: 'cross_dm_c',
                    senderId: 'ikuno-dictus',
                    text: 'Written by Child Process C',
                    createdAt: new Date(Date.UTC(2026, 11, 25, 4, 1, 0)).toISOString(),
                  },
                ],
              },
            },
          },
        }),
      ]);
      assert.equal(crossWrites[0].status, 201);
      assert.equal(crossWrites[1].status, 201);
      assert.equal(crossWrites[2].status, 200);
      assert.equal(crossWrites[3].status, 200);

      // Verify both Process B and Process C observe ALL cross-process writes cleanly (inode cache coherence!)
      const [readFromB, readFromC] = await Promise.all([
        apiAt(childB.baseUrl, 'GET', `/api/universes/${uniIdA}`, { token: tokenA }),
        apiAt(childC.baseUrl, 'GET', `/api/universes/${uniIdA}`, { token: tokenA }),
      ]);
      const idsB = readFromB.json.state.dms['ikuno-dictus'].map((m: any) => m.id);
      const idsC = readFromC.json.state.dms['ikuno-dictus'].map((m: any) => m.id);
      assert.equal(idsB.length, 32);
      assert.equal(idsC.length, 32);
      assert.ok(idsB.includes('cross_dm_b') && idsB.includes('cross_dm_c'));
      assert.ok(idsC.includes('cross_dm_b') && idsC.includes('cross_dm_c'));

      // Inter-process lockfile must be cleanly released afterward
      assert.equal(fs.existsSync(path.join(restartRoot, '.umax-db.lock')), false);

      await childB.stop();
      await childC.stop();
    });

    // 7. Backup durability: rolling -auto.json cap vs protected snapshots + fallback over invalid snapshot + corrupt DB recovery + v4->v5 migration
    await check('Backup durability: protect manual/pre-migration/pre-restore snapshots past 20-auto cap, skip corrupt snapshots, recover corrupt/missing DB & v4->v5 migration', async () => {
      const dbFile = path.join(tempRoot, 'umax-db.json');
      const backupDir = path.join(tempRoot, 'backups');

      // Protected snapshots must NEVER be pruned even when > 22 `-auto.json` snapshots exist
      const protectedReasons = ['manual', 'pre-restore', 'pre-v5-migration', 'pre-destructive'];
      const protectedFiles: string[] = [];
      for (const reason of protectedReasons) {
        const p = dbMod.createManualBackup(reason);
        assert.ok(p && fs.existsSync(p));
        protectedFiles.push(path.basename(p));
        await new Promise((r) => setTimeout(r, 4));
      }
      for (let i = 0; i < 23; i++) {
        dbMod.createManualBackup('auto');
        await new Promise((r) => setTimeout(r, 3));
      }
      const backupFiles = fs.readdirSync(backupDir);
      const autoFiles = backupFiles.filter((f) => f.endsWith('-auto.json'));
      assert.ok(autoFiles.length <= 20, `Expected <=20 auto backups, got ${autoFiles.length}`);
      for (const pf of protectedFiles) {
        assert.ok(backupFiles.includes(pf), `Protected snapshot ${pf} must not be pruned`);
      }

      // Case A: Corrupt main DB + a newer corrupt backup in backups/ -> must skip corrupt snapshot & restore newest valid backup
      const fakeNewerCorruptBackup = path.join(backupDir, 'umax-db-2099-12-31T23-59-59-999Z-auto.json');
      fs.writeFileSync(fakeNewerCorruptBackup, '{"version":5,"accounts":[BROKEN', 'utf8');
      fs.writeFileSync(dbFile, '{"version": 5, "accounts": [CORRUPT', 'utf8');
      dbMod.resetDbCacheForTesting();
      const recoveredA = dbMod.loadDb();
      assert.equal(recoveredA.accounts.length, 2);
      assert.equal(recoveredA.universes.find((u) => u.id === uni1Id)?.name, 'Ikuno Dictus My Beloved');
      assert.equal(recoveredA.universes.find((u) => u.id === uni1Id)?.state.dms['ikuno-dictus']?.length, 35);
      fs.unlinkSync(fakeNewerCorruptBackup);

      // Case B: Deleted main DB JSON (must restore backup, NOT initialize empty DB!)
      fs.unlinkSync(dbFile);
      dbMod.resetDbCacheForTesting();
      const recoveredB = dbMod.loadDb();
      assert.equal(recoveredB.accounts.length, 2);
      assert.equal(recoveredB.universes.find((u) => u.id === uni1Id)?.state.dms['ikuno-dictus']?.length, 35);

      // Case C: v4 -> v5 migration preserves name & DMs and sets revision = 1 idempotently
      const rawV4 = JSON.parse(fs.readFileSync(dbFile, 'utf8'));
      rawV4.version = 4;
      for (const u of rawV4.universes) delete u.revision;
      fs.writeFileSync(dbFile, JSON.stringify(rawV4, null, 2), 'utf8');
      dbMod.resetDbCacheForTesting();
      const migrated1 = dbMod.loadDb();
      assert.equal(migrated1.version, 7);
      assert.equal(migrated1.universes.find((u) => u.id === uni1Id)?.name, 'Ikuno Dictus My Beloved');
      assert.ok((migrated1.universes.find((u) => u.id === uni1Id)?.revision || 0) >= 1);
      dbMod.resetDbCacheForTesting();
      const migrated2 = dbMod.loadDb();
      assert.equal(migrated2.universes.length, migrated1.universes.length);
    });

    // 8. Cross-account security & CSRF origin checks
    let userBToken = '';
    let userBCookie = '';
    await check('Enforce strict cross-account ownership (404 universe / 403 uploads) and CSRF origin rejection', async () => {
      const regB = await api('POST', '/api/auth/register', {
        body: { username: 'trainer_b', publicHandle: 'trainer_b', password: 'PasswordB!123' },
      });
      assert.equal(regB.status, 201);
      userBToken = regB.json.token;
      userBCookie = regB.setCookie.split(';')[0];

      const crossGet = await api('GET', `/api/universes/${uni1Id}`, { token: userBToken });
      assert.equal(crossGet.status, 404);
      const crossPut = await api('PUT', `/api/universes/${uni1Id}`, {
        token: userBToken,
        body: { name: 'Hacked' },
      });
      assert.equal(crossPut.status, 404);
      const crossDel = await api('DELETE', `/api/universes/${uni1Id}`, { token: userBToken });
      assert.equal(crossDel.status, 404);

      const crossUpload = await api('GET', uploadedDmUrl, { token: userBToken });
      assert.equal(crossUpload.status, 403);

      const ownUpload = await api('GET', uploadedDmUrl, { token: creatorToken });
      assert.equal(ownUpload.status, 200);

      // Cookie-only POST with foreign Origin and no X-Requested-With header must fail 403
      const loginCookieRes = await api('POST', '/api/auth/login', {
        body: { username: 'sahnenmann', password: 'UpdatedPassword!2027' },
      });
      const freshCookie = loginCookieRes.setCookie.split(';')[0];
      creatorToken = loginCookieRes.json.token;
      const csrfAttempt = await api('POST', '/api/universes', {
        cookie: freshCookie,
        omitXRequested: true,
        headers: { Origin: 'https://evil.example' },
        body: { name: 'CSRF Universe', state: {} },
      });
      assert.equal(csrfAttempt.status, 403);
      assert.ok(userBCookie.includes('umax_session='));
    });

    // 9. Strict portable backup validation, zero partial mutations on failure, privilege-escalation defense & wipe recovery
    await check('Enforce strict portable backup schema/checksum validation with zero partial mutations, block privilege escalation, and recover across wipe', async () => {
      const exp = await api('GET', '/api/account/backup/export', { token: creatorToken });
      assert.equal(exp.status, 200);
      const bundle = exp.json;
      assert.equal(bundle.format, 'umax-portable-backup-v1');
      assert.equal(bundle.account.username, 'sahnenmann');
      assert.equal(bundle.account.isCreator, true);
      assert.equal(bundle.universes.length, 2);
      assert.ok(bundle.uploads.length >= 1);
      assert.match(bundle.checksumSha256, /^[a-f0-9]{64}$/);

      // Exports NEVER include passwords, recovery hashes, or session token hashes
      const serialized = JSON.stringify(bundle);
      assert.equal(serialized.includes('passwordHash'), false);
      assert.equal(serialized.includes('recoveryHash'), false);
      assert.equal(serialized.includes('tokenHash'), false);

      // Cross-account restore attempt must fail 403
      const crossRestore = await api('POST', '/api/account/backup/restore', {
        token: userBToken,
        body: bundle,
      });
      assert.equal(crossRestore.status, 403);

      // Snapshot DB + uploads before testing invalid payloads -> must have ZERO partial mutations!
      const dbFile = path.join(tempRoot, 'umax-db.json');
      const dbBefore = fs.readFileSync(dbFile, 'utf8');
      const uploadsDirUser = path.join(tempRoot, 'uploads', creatorId);
      const uploadsBefore = fs.existsSync(uploadsDirUser) ? fs.readdirSync(uploadsDirUser).sort() : [];

      const badPayloads: Array<{ label: string; expectError: RegExp; mutate: (b: any) => any }> = [
        {
          label: 'missing checksumSha256',
          expectError: /checksum/i,
          mutate: (b) => {
            delete b.checksumSha256;
            return b;
          },
        },
        {
          label: 'invalid-length checksumSha256',
          expectError: /checksum/i,
          mutate: (b) => {
            b.checksumSha256 = 'deadbeef';
            return b;
          },
        },
        {
          label: 'tampered payload without recomputed checksum',
          expectError: /checksum verification failed/i,
          mutate: (b) => {
            b.universes[0].name = 'Tampered Name';
            return b;
          },
        },
        {
          label: 'missing exportedAt',
          expectError: /exportedAt/i,
          mutate: (b) => {
            delete b.exportedAt;
            return b;
          },
        },
        {
          label: 'malformed universe DMs (non-array thread) with recomputed SHA-256',
          expectError: /DM thread/i,
          mutate: (b) => {
            b.universes[0].state.dms = { 'ikuno-dictus': 'not-an-array' };
            b.checksumSha256 = computePortableSha256(b);
            return b;
          },
        },
        {
          label: 'attachment missing sha256 with recomputed top-level SHA-256',
          expectError: /missing a valid SHA-256/i,
          mutate: (b) => {
            delete b.uploads[0].sha256;
            b.checksumSha256 = computePortableSha256(b);
            return b;
          },
        },
        {
          label: 'attachment size mismatch with recomputed top-level SHA-256',
          expectError: /size mismatch/i,
          mutate: (b) => {
            b.uploads[0].size = b.uploads[0].size + 10;
            b.checksumSha256 = computePortableSha256(b);
            return b;
          },
        },
        {
          label: 'attachment bad magic bytes with valid filename & recomputed top-level SHA-256',
          expectError: /magic-byte/i,
          mutate: (b) => {
            const badBytes = Buffer.from('not a real png at all 1234');
            b.uploads.push({
              filename: `dm-${'a'.repeat(32)}.png`,
              mime: 'image/png',
              size: badBytes.byteLength,
              sha256: crypto.createHash('sha256').update(badBytes).digest('hex'),
              base64: badBytes.toString('base64'),
            });
            b.checksumSha256 = computePortableSha256(b);
            return b;
          },
        },
      ];

      for (const tc of badPayloads) {
        const res = await api('POST', '/api/account/backup/restore', {
          token: creatorToken,
          body: tc.mutate(structuredClone(bundle)),
        });
        assert.equal(res.status, 400, `Expected 400 for ${tc.label}, got ${res.status}`);
        assert.match(String(res.json?.error || ''), tc.expectError, `Unexpected error for ${tc.label}`);
      }

      // Verify ZERO partial mutations occurred on DB or uploads/ after all rejected restores
      assert.equal(fs.readFileSync(dbFile, 'utf8'), dbBefore);
      const uploadsAfter = fs.existsSync(uploadsDirUser) ? fs.readdirSync(uploadsDirUser).sort() : [];
      assert.deepEqual(uploadsAfter, uploadsBefore);

      // Privilege escalation defense: non-creator user_b crafts a valid SHA-256 backup claiming isCreator=true & sahnemann persona handle
      const expB = await api('GET', '/api/account/backup/export', { token: userBToken });
      assert.equal(expB.status, 200);
      const forgedB = structuredClone(expB.json);
      forgedB.account.isCreator = true;
      forgedB.account.id = creatorId;
      forgedB.personas = [
        {
          id: 'per_forged',
          label: 'Fake Creator',
          displayName: 'Impostor',
          handle: 'sahnemann',
          role: 'Trainer',
          bio: '',
          description: '',
          avatarUrl: '',
          avatarColor: '#1D9BF0',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      ];
      forgedB.checksumSha256 = computePortableSha256(forgedB);

      const forgedRes = await api('POST', '/api/account/backup/restore', {
        token: userBToken,
        body: forgedB,
      });
      assert.equal(forgedRes.status, 200);
      const meB = await api('GET', '/api/auth/me', { token: userBToken });
      assert.equal(meB.json.user.isCreator, false, 'Portable backup must NEVER grant creator privileges');
      assert.notEqual(meB.json.user.id, creatorId, 'Portable backup must NEVER overwrite account.id');
      const personasB = await api('GET', '/api/personas', { token: userBToken });
      const restoredForgedPersona = personasB.json.personas.find((p: any) => p.displayName === 'Impostor');
      assert.ok(restoredForgedPersona);
      assert.notEqual(restoredForgedPersona.handle.toLowerCase(), 'sahnemann');
      assert.notEqual(restoredForgedPersona.handle.toLowerCase(), 'sahnenmann');

      // Concurrent restore serialization + full wipe recovery + non-restoration of old passwords
      fs.rmSync(tempRoot, { recursive: true, force: true });
      fs.mkdirSync(tempRoot, { recursive: true });
      dbMod.resetDbCacheForTesting();

      const freshReg = await api('POST', '/api/auth/register', {
        body: {
          username: 'sahnenmann',
          publicHandle: 'sahnenmann',
          password: 'NewContainerPassword!1',
        },
      });
      assert.equal(freshReg.status, 201);
      assert.equal(freshReg.json.user.isCreator, true);
      const newCreatorId = freshReg.json.user.id;
      assert.notEqual(newCreatorId, creatorId);
      const freshToken = freshReg.json.token;

      // Concurrent restore calls with same bundle must serialize cleanly and stay idempotent
      const [concRestore1, concRestore2] = await Promise.all([
        api('POST', '/api/account/backup/restore', { token: freshToken, body: bundle }),
        api('POST', '/api/account/backup/restore', { token: freshToken, body: bundle }),
      ]);
      assert.equal(concRestore1.status, 200);
      assert.equal(concRestore2.status, 200);
      assert.equal(concRestore1.json.universesCreated + concRestore2.json.universesCreated, 2);

      // Old wiped password does NOT work after portable restore (credentials belong to active account only)
      const oldPwLogin = await api('POST', '/api/auth/login', {
        body: { username: 'sahnenmann', password: 'UpdatedPassword!2027' },
      });
      assert.equal(oldPwLogin.status, 401);

      const listAfter = await api('GET', '/api/universes', { token: freshToken });
      assert.equal(listAfter.json.universes.length, 2);
      const restoredUni1 = listAfter.json.universes.find(
        (u: any) => u.name === 'Ikuno Dictus My Beloved'
      );
      assert.ok(restoredUni1);

      const fullRestored = await api('GET', `/api/universes/${restoredUni1.id}`, {
        token: freshToken,
      });
      assert.equal(fullRestored.json.state.dms['ikuno-dictus'].length, 35);
      assert.equal(fullRestored.json.state.relations['ikuno-dictus'].knowsCreator, true);

      // Remapped attachment file belongs to newCreatorId and returns original PNG bytes
      const restoredFirstMsg = fullRestored.json.state.dms['ikuno-dictus'][0];
      assert.ok(restoredFirstMsg.imageUrl.includes(`/api/uploads/${newCreatorId}/`));
      const imgFetch = await api('GET', restoredFirstMsg.imageUrl, { token: freshToken });
      assert.equal(imgFetch.status, 200);
      assert.equal(Buffer.compare(imgFetch.buf, TINY_PNG_BYTES), 0);
    });

    console.log(`\nALL ${passed} PERSISTENCE & SECURITY TESTS PASSED.`);
  } finally {
    await Promise.all(activeChildren.map((c) => c.stop().catch(() => undefined)));
    await new Promise<void>((resolve) => server.close(() => resolve()));
    fs.rmSync(tempRoot, { recursive: true, force: true });
    fs.rmSync(restartRoot, { recursive: true, force: true });
  }
}

if (process.env.UMAX_CHILD_SERVER === '1') {
  runChildServerProcess().catch((err) => {
    console.error('CHILD SERVER FAILED:', err);
    process.exit(1);
  });
} else {
  main().catch((err) => {
    console.error('TEST SUITE FAILED:', err);
    process.exit(1);
  });
}
