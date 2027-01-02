import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'umax-part10-12-'));
process.env.UMAX_DATA_DIR = tempDir;

const {
  registerAccount,
  createUniverseForAccount,
  getUniverseForAccount,
  updateUniverseForAccount,
  createPersonaForAccount,
  listPersonasForAccount,
  updatePersonaForAccount,
  deleteSavedPersonaInUniverse,
  requestPersonaBlueVerification,
  reviewPersonaBlueVerification,
  exportAccountBackupBundle,
  restoreAccountBackupBundle,
} = await import('../server/db.js');

const { createInitialWorldState } = await import('../src/data/initialWorld.js');
const {
  AUTO_TEXT_CONFIG,
  buildAutoTextHistoryPayload,
  computeNextRandomizedAutoTextDelayMs,
  evaluateCharacterAutoTextEligibility,
  evaluateGlobalAutoTextGate,
  mergeAutoTextPersistedStates,
  pickEligibleAutoTextCharacter,
  recordAutoTextDeliveryState,
  recordUserDmActivityState,
} = await import('../src/utils/autoTexts.js');
const {
  canDeleteSavedPersona,
  deleteSavedPersonaFromWorldState,
  isProtectedCreatorPersona,
} = await import('../src/utils/personaManagement.js');
const {
  DEFAULT_BLUE_VERIFICATION_THRESHOLD,
  evaluateBlueVerificationEligibility,
  getEffectivePersonaBadge,
  resetVerificationIfHandleChanged,
} = await import('../src/utils/verification.js');

let passed = 0;
function test(name: string, fn: () => void) {
  fn();
  passed++;
  console.log(`PASS: ${name}`);
}

try {
  // Setup isolated creator account + regular account
  const creatorReg = registerAccount({
    username: 'sahnenmann',
    publicHandle: 'sahnenmann',
    password: 'CreatorTestPassword123!',
  });
  assert.equal(creatorReg.ok, true);
  if (!creatorReg.ok) throw new Error('Creator setup failed');
  const creatorAcc = creatorReg.account;

  const userReg = registerAccount({
    username: 'regular_trainer',
    publicHandle: 'regular_trainer',
    password: 'RegularPassword123!',
  });
  assert.equal(userReg.ok, true);
  if (!userReg.ok) throw new Error('Regular user setup failed');
  const regularAcc = userReg.account;

  const creatorPersona = {
    displayName: 'sahnenmann',
    handle: 'sahnenmann',
    role: 'Developer & Creator',
    bio: 'Creator bio',
    description: 'Private lore',
    avatarUrl: '',
    avatarColor: '#1D9BF0',
    followers: 10000,
    reputationTitle: 'Developer',
  };

  const secondaryChud = {
    displayName: 'chud',
    handle: 'chudmaxxer636',
    role: 'Superfan',
    bio: 'Secondary persona bio',
    description: 'Secondary private lore',
    avatarUrl: '',
    avatarColor: '#D97706',
    followers: 10000,
    reputationTitle: 'Superfan',
  };

  const initialWorld = createInitialWorldState();
  initialWorld.personaConfigured = true;
  initialWorld.persona = structuredClone(creatorPersona);
  initialWorld.savedPersonas = [structuredClone(creatorPersona), structuredClone(secondaryChud)];
  initialWorld.dms = {
    'ikuno-dictus': [
      {
        id: 'dm_1',
        senderId: 'ikuno-dictus',
        text: 'Good morning, Trainer.',
        createdAt: '2026-12-01T08:00:00.000Z',
      },
      {
        id: 'dm_2',
        senderId: 'user',
        text: 'Morning Ikuno!',
        createdAt: '2026-12-01T08:01:00.000Z',
      },
    ],
  };
  initialWorld.relations['ikuno-dictus'] = {
    affinity: 12.5,
    statusLabel: 'Friendly Mutuals',
    mood: 'Calm',
    following: true,
    followsUser: true,
    memories: ['Shared tea notes'],
    unlockedTitles: ['Trackside Strategist'],
  };

  const uni = createUniverseForAccount(creatorAcc, 'Ikuno Dictus My Beloved', initialWorld);

  // Create matching Global Persona Library template for chud
  const chudGlobal = createPersonaForAccount(creatorAcc, {
    label: 'chud',
    displayName: 'chud',
    handle: 'chudmaxxer636',
    role: 'Superfan',
    bio: 'Secondary persona bio',
  });
  assert.equal(chudGlobal.ok, true);
  const chudGlobalId = chudGlobal.ok ? chudGlobal.persona.id : '';

  // Export pre-deletion portable backup to test later merge-resurrection protection
  const backupBeforeDelete = exportAccountBackupBundle(creatorAcc, { activeUniverseId: uni.id });

  // =========================================================================
  // PART 10: Saved Persona Deletion & Management
  // =========================================================================
  test('Official creator persona (@sahnenmann) is protected from deletion', () => {
    assert.equal(isProtectedCreatorPersona(creatorPersona, true), true);
    assert.equal(isProtectedCreatorPersona(secondaryChud, true), false);
    const check = canDeleteSavedPersona({
      savedPersonas: [creatorPersona, secondaryChud],
      activePersona: creatorPersona,
      targetPersona: creatorPersona,
      isAccountCreator: true,
    });
    assert.equal(check.allowed, false);

    const serverAttempt = deleteSavedPersonaInUniverse(creatorAcc, uni.id, 'sahnenmann');
    assert.equal(serverAttempt.ok, false);
  });

  test('Deleting active secondary persona auto-switches to @sahnenmann & keeps Global Library copy unless confirmed', () => {
    // Switch active persona to chud first
    const switched = updateUniverseForAccount(creatorAcc, uni.id, {
      state: { ...getUniverseForAccount(creatorAcc.id, uni.id)!.state, persona: structuredClone(secondaryChud) },
    });
    assert.equal(switched.ok, true);

    // Delete active chud WITHOUT deleting Global Persona Library template
    const delRes = deleteSavedPersonaInUniverse(creatorAcc, uni.id, 'chudmaxxer636');
    if (!delRes.ok) throw new Error(delRes.error);

    assert.equal(delRes.switchedToFallback?.handle, 'sahnenmann');
    assert.equal(delRes.universe.state.persona.handle, 'sahnenmann');
    assert.equal(
      delRes.universe.state.savedPersonas?.some((p) => p.handle === 'chudmaxxer636'),
      false
    );
    assert.equal(
      delRes.universe.state.deletedSavedPersonaHandles?.includes('chudmaxxer636'),
      true
    );

    // DMs, Bond, memories, titles remain completely intact
    assert.equal(delRes.universe.state.dms['ikuno-dictus']?.length, 2);
    assert.equal(delRes.universe.state.relations['ikuno-dictus']?.affinity, 12.5);
    assert.deepEqual(delRes.universe.state.relations['ikuno-dictus']?.unlockedTitles, ['Trackside Strategist']);

    // Global Persona Library copy was NOT deleted!
    const globalList = listPersonasForAccount(creatorAcc);
    assert.equal(globalList.some((g) => g.id === chudGlobalId), true);
  });

  test('Deleted saved persona never resurrects on subsequent save/merge or backup import', () => {
    const current = getUniverseForAccount(creatorAcc.id, uni.id)!;
    // Simulate a stale client/merge save trying to send old savedPersonas without tombstone awareness
    const staleIncoming = structuredClone(current.state);
    delete staleIncoming.deletedSavedPersonaHandles;
    staleIncoming.savedPersonas = [structuredClone(creatorPersona), structuredClone(secondaryChud)];
    const mergeSave = updateUniverseForAccount(creatorAcc, uni.id, { state: staleIncoming });
    assert.equal(mergeSave.ok, true);
    if (mergeSave.ok) {
      assert.equal(
        mergeSave.universe.state.savedPersonas?.some((p) => p.handle === 'chudmaxxer636'),
        false
      );
    }

    // Restore older backup that had chud: chud stays deleted from savedPersonas!
    const restoreRes = restoreAccountBackupBundle(creatorAcc, backupBeforeDelete);
    assert.equal(restoreRes.ok, true);
    const afterRestore = getUniverseForAccount(creatorAcc.id, uni.id)!;
    assert.equal(
      afterRestore.state.savedPersonas?.some((p) => p.handle === 'chudmaxxer636'),
      false
    );
  });

  test('Deleting last remaining persona is blocked so account always has an active persona', () => {
    const stateSingle = createInitialWorldState();
    stateSingle.personaConfigured = true;
    stateSingle.persona = {
      displayName: 'OnlyMe',
      handle: 'only_me',
      role: 'Classmate',
      bio: 'Solo',
      avatarUrl: '',
      avatarColor: '#1D9BF0',
      followers: 10000,
      reputationTitle: 'Classmate',
    };
    stateSingle.savedPersonas = [structuredClone(stateSingle.persona)];
    const res = deleteSavedPersonaFromWorldState({
      state: stateSingle,
      targetHandle: 'only_me',
      isAccountCreator: false,
    });
    assert.equal(res.ok, false);
  });

  test('Explicit opt-in alsoDeleteGlobalTemplateId deletes Global Persona Library copy cleanly', () => {
    const current = getUniverseForAccount(creatorAcc.id, uni.id)!;
    // Re-add chud locally then delete with explicit Global Library removal
    const reAddedState = structuredClone(current.state);
    reAddedState.deletedSavedPersonaHandles = [];
    reAddedState.savedPersonas = [structuredClone(creatorPersona), structuredClone(secondaryChud)];
    const savedAgain = updateUniverseForAccount(creatorAcc, uni.id, { state: reAddedState });
    assert.equal(savedAgain.ok, true);

    const delWithGlobal = deleteSavedPersonaInUniverse(creatorAcc, uni.id, 'chudmaxxer636', {
      alsoDeleteGlobalTemplateId: chudGlobalId,
    });
    assert.equal(delWithGlobal.ok, true);
    if (delWithGlobal.ok) {
      assert.equal(delWithGlobal.deletedGlobalTemplateId, chudGlobalId);
    }
    assert.equal(listPersonasForAccount(creatorAcc).some((g) => g.id === chudGlobalId), false);
  });

  // =========================================================================
  // PART 11: Auto-Texts Cooldowns, Suppression, & Context Continuity
  // =========================================================================
  test('New universes default Auto-texts to OFF until explicitly enabled by user', () => {
    const fresh = createInitialWorldState();
    assert.equal(fresh.autoDmsEnabled, false);
    assert.equal(
      evaluateGlobalAutoTextGate({
        autoDmsEnabled: Boolean(fresh.autoDmsEnabled),
        isInFlight: false,
        nowMs: Date.parse('2026-12-24T12:00:00.000Z'),
      }).reason,
      'disabled'
    );

    const omittedState = structuredClone(fresh);
    delete omittedState.autoDmsEnabled;
    const createdDefault = createUniverseForAccount(regularAcc, 'Quiet New Universe', omittedState);
    assert.equal(createdDefault.state.autoDmsEnabled, false);
  });

  test('Auto-Texts stay suppressed while actively chatting or during cooldown/inactivity windows', () => {
    const now = Date.parse('2026-12-24T12:00:00.000Z');

    // Tab hidden blocks auto-texts
    assert.equal(
      evaluateGlobalAutoTextGate({
        autoDmsEnabled: true,
        isInFlight: false,
        isDocumentHidden: true,
        nowMs: now,
      }).reason,
      'tab_hidden'
    );

    // Recent user DM blocks within grace window (4 min)
    const afterUserDm = recordUserDmActivityState(
      undefined,
      'ikuno-dictus',
      new Date(now - 2 * 60 * 1000).toISOString()
    );
    assert.equal(
      evaluateGlobalAutoTextGate({
        autoDmsEnabled: true,
        isInFlight: false,
        nowMs: now,
        autoTextState: afterUserDm,
      }).reason,
      'recent_user_dm'
    );

    // Viewing that exact open DM thread blocks that character
    assert.equal(
      evaluateCharacterAutoTextEligibility({
        charId: 'ikuno-dictus',
        activeTab: 'messages',
        activeDmCharId: 'ikuno-dictus',
        nowMs: now,
      }).reason,
      'viewing_active_thread'
    );

    // Recent conversation inactivity window (8 min) blocks that character
    const recentChatState = recordUserDmActivityState(
      undefined,
      'ikuno-dictus',
      new Date(now - 5 * 60 * 1000).toISOString()
    );
    assert.equal(
      evaluateCharacterAutoTextEligibility({
        charId: 'ikuno-dictus',
        activeTab: 'feed',
        autoTextState: recentChatState,
        nowMs: now,
      }).reason,
      'recent_conversation'
    );

    // Per-character cooldown (45 min) blocks same character while allowing other idle characters
    const afterIkunoAuto = recordAutoTextDeliveryState(
      undefined,
      'ikuno-dictus',
      new Date(now - 20 * 60 * 1000).toISOString()
    );
    assert.equal(
      evaluateGlobalAutoTextGate({
        autoDmsEnabled: true,
        isInFlight: false,
        nowMs: now,
        autoTextState: afterIkunoAuto,
      }).allowed,
      true
    );
    const picked = pickEligibleAutoTextCharacter({
      candidateIds: ['ikuno-dictus', 'admire-vega'],
      activeTab: 'feed',
      dms: {
        'ikuno-dictus': [{ id: '1', senderId: 'ikuno-dictus', text: 'hi', createdAt: new Date(now - 20 * 60 * 1000).toISOString() }],
        'admire-vega': [{ id: '2', senderId: 'admire-vega', text: 'yo', createdAt: new Date(now - 120 * 60 * 1000).toISOString() }],
      },
      autoTextState: afterIkunoAuto,
      nowMs: now,
    });
    assert.equal(picked, 'admire-vega');

    // Global cooldown (15 min) blocks rapid back-to-back Auto-Texts
    const justFired = recordAutoTextDeliveryState(
      undefined,
      'admire-vega',
      new Date(now - 5 * 60 * 1000).toISOString()
    );
    assert.equal(
      evaluateGlobalAutoTextGate({
        autoDmsEnabled: true,
        isInFlight: false,
        nowMs: now,
        autoTextState: justFired,
      }).reason,
      'global_cooldown'
    );

    // Randomized delay stays cleanly inside configured range
    const d0 = computeNextRandomizedAutoTextDelayMs(() => 0);
    const d1 = computeNextRandomizedAutoTextDelayMs(() => 1);
    assert.equal(d0, AUTO_TEXT_CONFIG.schedulerMinIntervalMs);
    assert.equal(d1, AUTO_TEXT_CONFIG.schedulerMaxIntervalMs);

    // Context window includes up to 14 recent messages in order
    const manyMsgs = Array.from({ length: 20 }, (_, i) => ({
      id: `m_${i}`,
      senderId: i % 2 === 0 ? 'user' : 'ikuno-dictus',
      text: `msg ${i}`,
      createdAt: new Date(now - (20 - i) * 60_000).toISOString(),
    }));
    const ctx = buildAutoTextHistoryPayload(manyMsgs);
    assert.equal(ctx.length, AUTO_TEXT_CONFIG.contextMessageWindow);
    assert.equal(ctx[0].text, 'msg 6');
    assert.equal(ctx[ctx.length - 1].text, 'msg 19');

    // Merge preserves latest timestamps
    const mergedAuto = mergeAutoTextPersistedStates(afterIkunoAuto, justFired);
    assert.equal(mergedAuto?.lastGlobalAutoTextAt, justFired.lastGlobalAutoTextAt);
    assert.ok(mergedAuto?.lastCharAutoTextAt?.['ikuno-dictus']);
    assert.ok(mergedAuto?.lastCharAutoTextAt?.['admire-vega']);
  });

  // =========================================================================
  // PART 12: Exclusive Creator Badge vs Community Blue Verification
  // =========================================================================
  test('Exclusive Creator badge renders ONLY for authoritative creator + @sahnenmann (never secondary personas)', () => {
    assert.equal(
      getEffectivePersonaBadge({ persona: creatorPersona, isAccountCreator: true }),
      'creator'
    );
    // Switching creator account to chud does NOT keep Creator badge!
    assert.equal(
      getEffectivePersonaBadge({ persona: secondaryChud, isAccountCreator: true }),
      null
    );
    // Regular account NEVER gets creator badge even if handle string was tampered in client memory
    assert.equal(
      getEffectivePersonaBadge({ persona: creatorPersona, isAccountCreator: false }),
      null
    );
  });

  test('Community Blue Verification requires follower threshold, supports pending/approved/rejected, prevents client forgery, & resets on handle change', () => {
    // Setup regular user universe with persona < threshold (10,000)
    const regWorld = createInitialWorldState();
    regWorld.personaConfigured = true;
    regWorld.persona = {
      displayName: 'Sky Runner',
      handle: 'sky_runner',
      role: 'Tracen Trainer',
      bio: 'Chasing blue verified',
      avatarUrl: '',
      avatarColor: '#1D9BF0',
      followers: 10000,
      reputationTitle: 'Rising Member',
    };
    regWorld.savedPersonas = [structuredClone(regWorld.persona)];
    const regUni = createUniverseForAccount(regularAcc, 'My World', regWorld);

    // 1. Forge attempt via universe save is stripped by server
    const forgedState = structuredClone(regWorld);
    forgedState.persona.followers = 30000;
    forgedState.persona.verification = {
      status: 'approved',
      tier: 'blue',
      verifiedHandle: 'sky_runner',
      followerThresholdAtRequest: DEFAULT_BLUE_VERIFICATION_THRESHOLD,
    };
    const saveForged = updateUniverseForAccount(regularAcc, regUni.id, { state: forgedState });
    assert.equal(saveForged.ok, true);
    if (saveForged.ok) {
      assert.equal(saveForged.universe.state.persona.verification, undefined);
    }

    // 2. Below threshold request fails & marks rejected
    const resetLow = structuredClone(regWorld);
    resetLow.persona.followers = 12000;
    updateUniverseForAccount(regularAcc, regUni.id, { state: resetLow });
    const lowReq = requestPersonaBlueVerification(regularAcc, {
      universeId: regUni.id,
      personaHandle: 'sky_runner',
    });
    assert.equal(lowReq.ok, false);
    if (!lowReq.ok) {
      assert.equal(lowReq.code, 'BELOW_FOLLOWER_THRESHOLD');
      assert.equal(lowReq.verification?.status, 'rejected');
    }

    // 3. Creator handle exempt from community blue verification
    const creatorBlueReq = requestPersonaBlueVerification(creatorAcc, {
      universeId: uni.id,
      personaHandle: 'sahnenmann',
    });
    assert.equal(creatorBlueReq.ok, false);
    if (!creatorBlueReq.ok) {
      assert.equal(creatorBlueReq.code, 'CREATOR_HANDLE_EXEMPT');
    }

    // 4. Meet threshold -> pending -> reject -> re-apply -> approve
    const eligibleState = structuredClone(getUniverseForAccount(regularAcc.id, regUni.id)!.state);
    eligibleState.persona.followers = DEFAULT_BLUE_VERIFICATION_THRESHOLD;
    updateUniverseForAccount(regularAcc, regUni.id, { state: eligibleState });

    const reqOk = requestPersonaBlueVerification(regularAcc, {
      universeId: regUni.id,
      personaHandle: 'sky_runner',
    });
    assert.equal(reqOk.ok, true);
    if (reqOk.ok) {
      assert.equal(reqOk.verification.status, 'pending');
    }

    const rejectedReview = reviewPersonaBlueVerification(regularAcc, {
      universeId: regUni.id,
      personaHandle: 'sky_runner',
      decision: 'rejected',
      reason: 'Missing bio check simulation',
    });
    assert.equal(rejectedReview.ok, true);
    if (rejectedReview.ok) {
      assert.equal(rejectedReview.verification.status, 'rejected');
      assert.equal(
        getEffectivePersonaBadge({ persona: rejectedReview.persona, isAccountCreator: false }),
        null
      );
    }

    // Re-apply and approve
    const reReq = requestPersonaBlueVerification(regularAcc, {
      universeId: regUni.id,
      personaHandle: 'sky_runner',
    });
    assert.equal(reReq.ok, true);
    const approvedReview = reviewPersonaBlueVerification(regularAcc, {
      universeId: regUni.id,
      personaHandle: 'sky_runner',
      decision: 'approved',
    });
    assert.equal(approvedReview.ok, true);
    if (!approvedReview.ok) throw new Error('Expected approval');
    assert.equal(approvedReview.verification.status, 'approved');
    assert.equal(
      getEffectivePersonaBadge({ persona: approvedReview.persona, isAccountCreator: false }),
      'blue'
    );

    // 5. Handle rename invalidates blue verification on both client helper & server!
    const renamedClient = resetVerificationIfHandleChanged(
      { ...approvedReview.persona, handle: 'sky_renamed' },
      approvedReview.persona.handle
    );
    assert.equal(renamedClient.reset, true);
    assert.equal(renamedClient.persona.verification, undefined);

    const serverAfterApprove = getUniverseForAccount(regularAcc.id, regUni.id)!.state;
    const renamedState = structuredClone(serverAfterApprove);
    renamedState.persona.handle = 'sky_renamed';
    const saveRenamed = updateUniverseForAccount(regularAcc, regUni.id, { state: renamedState });
    assert.equal(saveRenamed.ok, true);
    if (saveRenamed.ok) {
      assert.equal(saveRenamed.universe.state.persona.verification, undefined);
      assert.equal(
        getEffectivePersonaBadge({
          persona: saveRenamed.universe.state.persona,
          isAccountCreator: false,
        }),
        null
      );
    }

    // Also confirm template handle change resets GlobalPersonaRecord verification
    const regTpl = createPersonaForAccount(regularAcc, {
      displayName: 'Template User',
      handle: 'tpl_user',
      role: 'Classmate',
    });
    assert.equal(regTpl.ok, true);
    if (regTpl.ok) {
      const upd = updatePersonaForAccount(regularAcc, regTpl.persona.id, {
        handle: 'tpl_user_2',
      });
      assert.equal(upd.ok, true);
      if (upd.ok) {
        assert.equal(upd.persona.verification, undefined);
      }
    }

    // Eligibility summary check
    const eligCheck = evaluateBlueVerificationEligibility({
      persona: {
        displayName: 'Test',
        handle: 'test_u',
        followers: 15_000,
      },
      isAccountCreator: false,
    });
    assert.equal(eligCheck.eligible, false);
    assert.equal(eligCheck.remainingFollowers, 10_000);
  });

  console.log(`\nALL ${passed} PART 10–12 TESTS PASSED!`);
} finally {
  fs.rmSync(tempDir, { recursive: true, force: true });
}
