import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import type { AddressInfo } from 'node:net';

// 1x1 valid PNG data URL for attachment persistence tests
const TINY_PNG_DATA_URL =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

async function main() {
  const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'umax-persistence-test-'));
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

  async function api(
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
    const text = await res.text();
    let json: any = null;
    try {
      json = text ? JSON.parse(text) : null;
    } catch {
      json = text;
    }
    return { status: res.status, json, setCookie, headers: res.headers };
  }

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
    let creatorCookie = '';
    let creatorRecovery = '';
    let creatorId = '';

    await check('Register creator account (sahnenmann / @sahnemann) with zero secret leaks', async () => {
      const reg = await api('POST', '/api/auth/register', {
        body: {
          username: 'sahnenmann',
          publicHandle: 'sahnemann',
          password: 'CreatorPassword!2026',
        },
      });
      assert.equal(reg.status, 201);
      assert.equal(reg.json.user.isCreator, true);
      assert.equal(reg.json.user.username, 'sahnenmann');
      assert.equal(reg.json.user.publicHandle, 'sahnemann');
      assert.ok(reg.json.recoveryCode.startsWith('UMAX-'));
      assert.equal(reg.json.user.passwordHash, undefined);
      assert.equal(reg.json.user.recoveryHash, undefined);
      assert.ok(reg.setCookie.includes('umax_session='));

      creatorToken = reg.json.token;
      creatorRecovery = reg.json.recoveryCode;
      creatorId = reg.json.user.id;
      creatorCookie = reg.setCookie.split(';')[0];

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

      // Concurrent race test for a fresh username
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

    // 3. Logout, restart cache reset, login, and password recovery preserve account ID & creator status
    await check('Logout revokes token; simulated restart + login + password recovery preserve account ID & isCreator', async () => {
      const logout = await api('POST', '/api/auth/logout', { token: creatorToken });
      assert.equal(logout.status, 200);

      const afterLogout = await api('GET', '/api/auth/me', { token: creatorToken });
      assert.equal(afterLogout.json.user, null);

      const unauthUni = await api('GET', '/api/universes', { token: creatorToken });
      assert.equal(unauthUni.status, 401);

      // Simulate server restart by clearing DB memory cache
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

      // Old session must be revoked after recovery
      const staleCheck = await api('GET', '/api/universes', { token: oldToken });
      assert.equal(staleCheck.status, 401);
    });

    // 4. Create 2 universes, persist 32 DMs (>24 limit, zero truncation), attachments & non-destructive merge
    let uni1Id = '';
    let uni2Id = '';
    let uni1Rev = 1;
    let uploadedDmUrl = '';

    await check('Persist 32 Ikuno DMs without truncation, keep Universe 1 name, isolate Universe 2, and upload PNG', async () => {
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
            persona: { displayName: 'Sahnemann', handle: 'sahnemann', role: 'Trainer', bio: '' },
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
            persona: { displayName: 'Alt', handle: 'sahnemann', role: 'Trainer', bio: '' },
            dms: {},
            relations: {},
          },
        },
      });
      assert.equal(c2.status, 201);
      uni2Id = c2.json.universe.id;

      // Attempt a partial state save with only 2 newer DMs (omitting first 30) -> server must preserve all 34!
      const partialSave = await api('PUT', `/api/universes/${uni1Id}`, {
        token: creatorToken,
        body: {
          expectedRevision: uni1Rev,
          state: {
            world: { id: 'custom', name: 'Ikuno Dictus My Beloved', tagline: 't', themePrompt: 'p' },
            dayNumber: 6,
            persona: { displayName: 'Sahnemann', handle: 'sahnemann', role: 'Trainer', bio: '' },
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

      // Restart DB cache and read back both universes
      dbMod.resetDbCacheForTesting();
      const g1 = await api('GET', `/api/universes/${uni1Id}`, { token: creatorToken });
      assert.equal(g1.status, 200);
      assert.equal(g1.json.universe.name, 'Ikuno Dictus My Beloved');
      assert.equal(g1.json.state.dms['ikuno-dictus'].length, 33);
      assert.equal(g1.json.state.dms['ikuno-dictus'][0].id, 'dm_0');
      assert.equal(g1.json.state.dms['ikuno-dictus'][32].id, 'dm_32');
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

    // 5. Optimistic revision conflict (409 VERSION_CONFLICT) & concurrent writes
    await check('Reject stale expectedRevision with 409 VERSION_CONFLICT and serialize concurrent updates', async () => {
      const stale = await api('PUT', `/api/universes/${uni1Id}`, {
        token: creatorToken,
        body: {
          expectedRevision: 1,
          name: 'Should Not Overwrite',
        },
      });
      assert.equal(stale.status, 409);
      assert.equal(stale.json.code, 'VERSION_CONFLICT');
      assert.equal(stale.json.universe.name, 'Ikuno Dictus My Beloved');

      // Concurrent writes without expectedRevision must serialize cleanly without losing messages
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

      const verify = await api('GET', `/api/universes/${uni1Id}`, { token: creatorToken });
      const ids = verify.json.state.dms['ikuno-dictus'].map((m: any) => m.id);
      assert.equal(ids.length, 35);
      assert.ok(ids.includes('dm_conc_1'));
      assert.ok(ids.includes('dm_conc_2'));
    });

    // 6. Corrupt DB & missing DB automatic backup recovery + v4->v5 migration
    await check('Recover automatically from corrupt or deleted umax-db.json and run v4->v5 migration idempotently', async () => {
      const backupPath = dbMod.createManualBackup('pre-corrupt-test');
      assert.ok(backupPath && fs.existsSync(backupPath));

      const dbFile = path.join(tempRoot, 'umax-db.json');
      // Case A: Corrupt main DB JSON
      fs.writeFileSync(dbFile, '{"version": 5, "accounts": [CORRUPT', 'utf8');
      dbMod.resetDbCacheForTesting();
      const recoveredA = dbMod.loadDb();
      assert.equal(recoveredA.accounts.length, 2);
      assert.equal(
        recoveredA.universes.find((u) => u.id === uni1Id)?.name,
        'Ikuno Dictus My Beloved'
      );
      assert.equal(
        recoveredA.universes.find((u) => u.id === uni1Id)?.state.dms['ikuno-dictus']?.length,
        35
      );
      const corruptCopies = fs
        .readdirSync(path.join(tempRoot, 'backups'))
        .filter((f) => f.includes('-corrupt-'));
      assert.ok(corruptCopies.length >= 1);

      // Case B: Deleted main DB JSON (must restore backup, NOT initialize empty DB!)
      fs.unlinkSync(dbFile);
      dbMod.resetDbCacheForTesting();
      const recoveredB = dbMod.loadDb();
      assert.equal(recoveredB.accounts.length, 2);
      assert.equal(
        recoveredB.universes.find((u) => u.id === uni1Id)?.state.dms['ikuno-dictus']?.length,
        35
      );

      // Case C: v4 -> v5 migration preserves name & DMs and sets revision = 1 idempotently
      const rawV4 = JSON.parse(fs.readFileSync(dbFile, 'utf8'));
      rawV4.version = 4;
      for (const u of rawV4.universes) delete u.revision;
      fs.writeFileSync(dbFile, JSON.stringify(rawV4, null, 2), 'utf8');
      dbMod.resetDbCacheForTesting();
      const migrated1 = dbMod.loadDb();
      assert.equal(migrated1.version, 5);
      assert.equal(migrated1.universes.find((u) => u.id === uni1Id)?.name, 'Ikuno Dictus My Beloved');
      assert.ok((migrated1.universes.find((u) => u.id === uni1Id)?.revision || 0) >= 1);
      dbMod.resetDbCacheForTesting();
      const migrated2 = dbMod.loadDb();
      assert.equal(migrated2.universes.length, migrated1.universes.length);
    });

    // 7. Cross-account security & CSRF origin checks
    let userBToken = '';
    await check('Enforce strict cross-account ownership (404 universe / 403 uploads) and CSRF origin rejection', async () => {
      const regB = await api('POST', '/api/auth/register', {
        body: { username: 'trainer_b', publicHandle: 'trainer_b', password: 'PasswordB!123' },
      });
      assert.equal(regB.status, 201);
      userBToken = regB.json.token;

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
    });

    // 8. Portable backup export, tamper rejection, cross-account block, wipe recovery & idempotent restore
    await check('Export checksummed portable backup without secrets, reject tamper/cross-account, and restore across full wipe', async () => {
      const exp = await api('GET', '/api/account/backup/export', { token: creatorToken });
      assert.equal(exp.status, 200);
      const bundle = exp.json;
      assert.equal(bundle.format, 'umax-portable-backup-v1');
      assert.equal(bundle.account.username, 'sahnenmann');
      assert.equal(bundle.account.isCreator, true);
      assert.equal(bundle.universes.length, 2);
      assert.ok(bundle.uploads.length >= 1);
      assert.ok(typeof bundle.checksumSha256 === 'string' && bundle.checksumSha256.length === 64);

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

      // Tampered checksum check
      const tampered = structuredClone(bundle);
      tampered.universes[0].name = 'Tampered Name';
      const tamperRes = await api('POST', '/api/account/backup/restore', {
        token: creatorToken,
        body: tampered,
      });
      assert.equal(tamperRes.status, 400);

      // Simulate TOTAL container wipe: delete entire data dir, start fresh, re-register creator, restore portable backup!
      fs.rmSync(tempRoot, { recursive: true, force: true });
      fs.mkdirSync(tempRoot, { recursive: true });
      dbMod.resetDbCacheForTesting();

      const freshReg = await api('POST', '/api/auth/register', {
        body: {
          username: 'sahnenmann',
          publicHandle: 'sahnemann',
          password: 'NewContainerPassword!1',
        },
      });
      assert.equal(freshReg.status, 201);
      assert.equal(freshReg.json.user.isCreator, true);
      const freshToken = freshReg.json.token;

      const restore1 = await api('POST', '/api/account/backup/restore', {
        token: freshToken,
        body: bundle,
      });
      assert.equal(restore1.status, 200);
      assert.equal(restore1.json.ok, true);
      assert.equal(restore1.json.universesCreated, 2);
      assert.ok(restore1.json.dmsPreservedOrRestored >= 35);
      assert.ok(restore1.json.attachmentsRestored >= 1);

      // Re-restoring the same bundle must be strictly idempotent (zero duplicate universes or duplicate DMs)
      const restore2 = await api('POST', '/api/account/backup/restore', {
        token: freshToken,
        body: bundle,
      });
      assert.equal(restore2.status, 200);
      assert.equal(restore2.json.universesCreated, 0);
      assert.equal(restore2.json.universesMerged, 2);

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

      // Attachment file was restored for the new account ID and URL was re-mapped or remains accessible
      const restoredFirstMsg = fullRestored.json.state.dms['ikuno-dictus'][0];
      assert.ok(restoredFirstMsg.imageUrl);
      const imgFetch = await api('GET', restoredFirstMsg.imageUrl, { token: freshToken });
      assert.equal(imgFetch.status, 200);
    });

    console.log(`\nALL ${passed} PERSISTENCE & SECURITY TESTS PASSED.`);
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
    fs.rmSync(tempRoot, { recursive: true, force: true });
  }
}

main().catch((err) => {
  console.error('TEST SUITE FAILED:', err);
  process.exit(1);
});
