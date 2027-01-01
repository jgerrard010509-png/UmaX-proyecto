import assert from 'node:assert/strict';
import { spawn, type ChildProcess } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { CHARACTER_BY_ID } from '../src/data/characters.js';
import { getRaceById } from '../src/data/racesLorebook.js';
import {
  getDocumentedRivalsForCharacter,
  getRoommateIdsForCharacter,
} from '../src/data/relationships/characterConnections.js';
import { getAnyRaceById } from '../src/data/trainer/internationalRaces.js';
import type {
  PostItem,
  RaceDayOutcome,
  TraineeRecord,
  WorldState,
} from '../src/types/social.js';
import {
  ACTIVE_FEED_WINDOW_DAYS,
  MIN_ACTIVE_FEED_POSTS,
  generatePostRaceSocialWave,
  getVerifiedRacePurseInfo,
  mergeAndRetainFeedPosts,
  partitionFeedPostsForDisplay,
  syncFeedForDayTransition,
} from '../src/utils/dynamicSocialFeed.js';
import { DEFAULT_SIMULATION_START_DATE } from '../src/utils/simulationCalendar.js';
import { buildRandomizedDayOnePosts } from '../src/utils/starterTimeline.js';
import {
  createTraineeRecord,
  ensureTrainerState,
  simulateRaceDay,
} from '../src/utils/trainerEngine.js';

const __filename = fileURLToPath(import.meta.url);

// Child server mode for real OS restart persistence tests (strictly uses temp UMAX_DATA_DIR)
async function runChildServerProcess() {
  process.env.UMAX_TEST_MODE = '1';
  const { app } = await import('../server.js');
  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address() as AddressInfo;
  process.stdout.write(`UMAX_FEED_CHILD_READY:${port}:${process.pid}\n`);

  const shutdown = () => {
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(0), 1500).unref();
  };
  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}

interface ChildHandle {
  baseUrl: string;
  stop: () => Promise<void>;
}

async function spawnChildServer(dataDir: string): Promise<ChildHandle> {
  const tsxBin = path.resolve(process.cwd(), 'node_modules/.bin/tsx');
  const cmd = fs.existsSync(tsxBin) ? tsxBin : 'npx';
  const args = fs.existsSync(tsxBin) ? [__filename] : ['tsx', __filename];

  const proc: ChildProcess = spawn(cmd, args, {
    cwd: process.cwd(),
    env: {
      ...process.env,
      UMAX_DATA_DIR: dataDir,
      UMAX_TEST_MODE: '1',
      UMAX_FEED_CHILD_SERVER: '1',
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  let stdoutBuf = '';
  let stderrBuf = '';

  const readyInfo = await new Promise<{ port: number }>((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error(`Timed out waiting for child server. stdout=${stdoutBuf} stderr=${stderrBuf}`));
    }, 15_000);

    proc.stdout?.on('data', (chunk: Buffer) => {
      stdoutBuf += chunk.toString('utf8');
      const match = stdoutBuf.match(/UMAX_FEED_CHILD_READY:(\d+):(\d+)/);
      if (match) {
        clearTimeout(timer);
        resolve({ port: Number(match[1]) });
      }
    });
    proc.stderr?.on('data', (chunk: Buffer) => {
      stderrBuf += chunk.toString('utf8');
    });
    proc.once('exit', (code) => {
      clearTimeout(timer);
      reject(new Error(`Child exited early (code=${code}). stderr=${stderrBuf}`));
    });
  });

  return {
    baseUrl: `http://127.0.0.1:${readyInfo.port}`,
    stop: async () => {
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
    },
  };
}

function makeTestWorld(name = 'Test Universe A', starterCharId = 'oguri-cap'): WorldState {
  const tr = createTraineeRecord(starterCharId, 1, 'direct-pitch');
  // Give starter completed Debut so G1/G2 tests can run directly
  tr.raceHistory = [
    {
      id: 'rh-debut-seed',
      occurrenceKey: 'make-debut-turf::2027',
      raceId: 'make-debut-turf',
      raceName: 'Make Debut (Turf)',
      grade: 'Debut',
      country: 'Japan',
      racetrack: 'Tokyo',
      surface: 'Turf',
      distance: '1600m',
      isInternational: false,
      year: 2027,
      month: 1,
      day: 1,
      dayNumber: 1,
      finishPosition: 1,
      fieldSize: 12,
      status: 'won',
      notableRivals: [],
      triggeredSkills: [],
      encouragementChoice: 'calm',
      score: 185,
      rewards: { skillPointsGain: 30, bondDelta: 2, reputationDelta: 2, statGain: { speed: 2 } },
      recordedAt: new Date('2027-01-01T09:00:00.000Z').toISOString(),
    },
  ];
  const relations: WorldState['relations'] = {
    [starterCharId]: {
      affinity: 48,
      statusLabel: 'Close Friends',
      mood: 'Focused',
      following: true,
      followsUser: true,
      memories: [],
    },
  };
  const worldState: WorldState = {
    world: {
      id: `world-${name.toLowerCase().replace(/[^a-z0-9]/g, '-')}`,
      name,
      premise: 'Tracen Academy dynamic racing test world',
      tone: 'Authentic',
      createdAt: new Date('2027-01-01T00:00:00.000Z').toISOString(),
    },
    persona: {
      displayName: 'Trainer Test',
      handle: 'trainer_test',
      role: 'Tracen Trainer',
      bio: 'Testing dynamic timeline',
      avatarUrl: '',
      avatarColor: '#1D9BF0',
      followers: 2400,
      reputationTitle: 'Tracen Trainer',
    },
    personaConfigured: true,
    starterCharId,
    portraitStyle: 'racing',
    characterPortraits: {},
    posts: buildRandomizedDayOnePosts(),
    stories: [],
    dms: {},
    relations,
    trends: [],
    events: [],
    activities: [],
    notifications: [],
    dayNumber: 1,
    simulationStartDate: DEFAULT_SIMULATION_START_DATE,
    timeOfDayHour: 9,
    postsTowardNextDay: 0,
    totalActions: 0,
    raceRecords: {},
    trainer: {
      reputation: 35,
      scoutAttempts: {},
      trainees: { [starterCharId]: tr },
      inventory: { hotSpringTickets: 0, plushies: [], lotteryRewards: [], carrotVouchers: 0 },
      totalActionsCompleted: 0,
    },
    feedLifecycle: {
      lastSyncedDay: 1,
      processedEventKeys: [],
    },
  };
  worldState.trainer = ensureTrainerState(worldState);
  return worldState;
}

async function runTests() {
  console.log('Running Dynamic Social Feed & Racing Coverage verification...');

  // ── Test 1 & 3: Day 1 -> Day 30 progression, chronological order & historical retention ──
  let worldA = makeTestWorld('Alpha Universe', 'oguri-cap');
  const day1UserPost: PostItem = {
    id: 'post-user-day1',
    authorId: 'user',
    content: 'Day 1 opening check-in at Tracen Academy!',
    createdAt: new Date('2027-01-01T08:00:00.000Z').toISOString(),
    dayPosted: 1,
    likes: 12,
    reposts: 1,
    likedByUser: false,
    repostedByUser: false,
    bookmarkedByUser: false,
    hashtags: ['Day1'],
    feedCategory: 'user',
    replies: [],
  };
  worldA.posts = mergeAndRetainFeedPosts([day1UserPost], worldA.posts);

  for (let nextDay = 2; nextDay <= 30; nextDay++) {
    const sync = syncFeedForDayTransition(worldA, {
      fromDay: worldA.dayNumber,
      toDay: nextDay,
    });
    worldA = {
      ...worldA,
      dayNumber: nextDay,
      posts: sync.posts,
      trends: sync.trends,
      feedLifecycle: sync.feedLifecycle,
    };
  }

  assert.equal(worldA.dayNumber, 30);
  const day30Posts = worldA.posts.filter((p) => p.dayPosted === 30);
  assert.ok(day30Posts.length >= 1, 'Day 30 must have fresh timeline posts');
  assert.ok(
    worldA.posts.some((p) => p.id === 'post-user-day1' && p.dayPosted === 1),
    'Historical Day 1 post must remain retained rather than deleted'
  );

  // Verify chronological sorting (dayPosted DESC, createdAt DESC)
  for (let i = 1; i < worldA.posts.length; i++) {
    const prev = worldA.posts[i - 1];
    const curr = worldA.posts[i];
    const dPrev = prev.dayPosted ?? 1;
    const dCurr = curr.dayPosted ?? 1;
    assert.ok(dPrev >= dCurr, `Posts must stay sorted chronologically (${dPrev} < ${dCurr})`);
    if (dPrev === dCurr) {
      assert.ok(
        Date.parse(prev.createdAt) >= Date.parse(curr.createdAt),
        'Same-day posts must be sorted newest-first by createdAt'
      );
    }
  }

  // Verify windowing/archival separation
  const partitioned = partitionFeedPostsForDisplay(worldA.posts, 30);
  assert.ok(partitioned.activePosts.every((p) => (p.dayPosted ?? 1) >= 30 - ACTIVE_FEED_WINDOW_DAYS + 1 || partitioned.activePosts.length <= MIN_ACTIVE_FEED_POSTS));
  assert.ok(partitioned.archivedPosts.length > 0, 'Older days must rotate cleanly into archived history');
  assert.ok(
    partitioned.archivedPosts.some((p) => p.id === 'post-user-day1'),
    'Day 1 post should live inside archived history without being deleted'
  );
  console.log('✓ Test 1 & 3 passed: Day 1 -> Day 30 updates, chronological order & historical retention');

  // ── Test 2: Reopening/Re-running sync on same day produces ZERO duplicates ──
  const postCountBeforeReopen = worldA.posts.length;
  for (let reopen = 0; reopen < 5; reopen++) {
    const resync = syncFeedForDayTransition(worldA, {
      fromDay: 30,
      toDay: 30,
    });
    assert.equal(resync.addedPosts.length, 0, 'Reopening feed on Day 30 must add 0 new posts');
    assert.equal(resync.posts.length, postCountBeforeReopen, 'Post count must stay identical on reopen');
  }
  const uniqueIds = new Set(worldA.posts.map((p) => p.id));
  const uniqueEventKeys = worldA.posts.map((p) => p.eventKey).filter(Boolean);
  assert.equal(uniqueIds.size, worldA.posts.length, 'Every post ID must be unique');
  assert.equal(new Set(uniqueEventKeys).size, uniqueEventKeys.length, 'Every eventKey must be unique');
  console.log('✓ Test 2 passed: Repeated feed revisits produce zero duplicate posts');

  // ── Test 4: Approaching Major G1 (February Stakes, Feb 21 = Day 52 from 2027-01-01) ──
  const febStakes = getRaceById('february-stakes')!;
  assert.ok(febStakes && febStakes.grade === 'G1');
  // Put trainee targeting february-stakes and advance Day 30 -> Day 52
  worldA.trainer!.trainees['oguri-cap'].scheduledRaceId = 'february-stakes';
  for (let d = 31; d <= 52; d++) {
    const sync = syncFeedForDayTransition(worldA, {
      fromDay: worldA.dayNumber,
      toDay: d,
    });
    worldA = {
      ...worldA,
      dayNumber: d,
      posts: sync.posts,
      trends: sync.trends,
      feedLifecycle: sync.feedLifecycle,
    };
  }
  const febPreviews = worldA.posts.filter(
    (p) => p.feedCategory === 'race-preview' && p.raceId === 'february-stakes'
  );
  assert.ok(
    febPreviews.length >= 2,
    `Expected lead-up + race-day G1 coverage for February Stakes, got ${febPreviews.length}`
  );
  assert.ok(
    febPreviews.some((p) => p.npcAuthor?.mediaCategory === 'sports' || p.npcAuthor?.handle === 'URA_Press'),
    'G1 coverage must come from authentic sports media or URA_Press'
  );
  assert.ok(
    febPreviews.some((p) => p.content.includes('@oguri_eats')),
    'G1 preview should mention confirmed/targeted participant @oguri_eats'
  );
  console.log('✓ Test 4 passed: Upcoming major G1 race generates scaled sports previews');

  // ── Test 5, 7 & 8: Winning a G1 -> Sports coverage + trainee post + purse accuracy + relationship replies ──
  const boostedTrainee: TraineeRecord = {
    ...worldA.trainer!.trainees['oguri-cap'],
    stats: { speed: 1120, stamina: 980, power: 1080, guts: 940, wit: 920 },
    aptitudes: {
      ...worldA.trainer!.trainees['oguri-cap'].aptitudes,
      dirt: 'A',
      mile: 'A',
    },
    mood: 'Great',
    energy: 95,
  };
  const winSim = simulateRaceDay({
    trainee: boostedTrainee,
    race: febStakes,
    encouragement: 'hype',
    paddockCallLocked: true,
    dayNumber: 52,
    epochDateKey: DEFAULT_SIMULATION_START_DATE,
    rng: () => 0.92,
  });
  assert.equal(winSim.outcome.status, 'won');
  assert.equal(winSim.outcome.finishPosition, 1);

  const spBeforePurse = winSim.trainee.skillPoints;
  const plushieCountBefore = worldA.trainer!.inventory.plushies.length;
  const repBefore = worldA.trainer!.reputation;

  const winSocial = generatePostRaceSocialWave(worldA, {
    trainee: winSim.trainee,
    race: febStakes,
    outcome: winSim.outcome,
    dayNumber: 52,
    forcePursePost: true,
  });

  // Assert zero extra currency / SP / items / reputation granted by social feed
  assert.equal(winSim.trainee.skillPoints, spBeforePurse);
  assert.equal(worldA.trainer!.inventory.plushies.length, plushieCountBefore);
  assert.equal(worldA.trainer!.reputation, repBefore);

  const winMedia = winSocial.addedPosts.find(
    (p) => p.feedCategory === 'race-result' && p.authorId === 'npc'
  );
  const winTraineePost = winSocial.addedPosts.find(
    (p) => p.feedCategory === 'race-result' && p.authorId === 'oguri-cap'
  );
  const winPursePost = winSocial.addedPosts.find(
    (p) => p.feedCategory === 'purse' && p.authorId === 'oguri-cap'
  );

  assert.ok(winMedia, 'Sports media post must be generated on G1 win');
  assert.ok(winTraineePost, 'Trainee own victory post must be generated');
  assert.ok(winPursePost, 'Purse post should generate on verified G1 win');

  const verifiedPurse = getVerifiedRacePurseInfo(febStakes);
  assert.ok(verifiedPurse.hasNumericPurse);
  assert.ok(
    winPursePost.content.includes(verifiedPurse.displayLabel),
    `Purse post must cite exact verified race purse (${verifiedPurse.displayLabel}), got: ${winPursePost.content}`
  );

  // Verify relationship-driven reactions (friends / roommates / rivals of Oguri Cap)
  const oguriCircle = new Set([
    ...(CHARACTER_BY_ID['oguri-cap']?.closeFriends || []),
    ...getRoommateIdsForCharacter('oguri-cap'),
    ...getDocumentedRivalsForCharacter('oguri-cap'),
  ]);
  const traineeUmaReplies = winTraineePost.replies.filter((r) => r.authorId !== 'npc' && r.authorId !== 'user');
  assert.ok(traineeUmaReplies.length >= 2 && traineeUmaReplies.length <= 4, 'Selective relationship replies expected');
  assert.ok(
    traineeUmaReplies.every((r) => oguriCircle.has(r.authorId)),
    'Every Uma replying to Oguri Cap should come from her authentic circle/rivals, not strangers'
  );

  // Re-running generatePostRaceSocialWave for exact same race occurrence must produce 0 duplicates
  const worldAfterWin: WorldState = {
    ...worldA,
    posts: winSocial.posts,
    feedLifecycle: winSocial.feedLifecycle,
  };
  const winDupCheck = generatePostRaceSocialWave(worldAfterWin, {
    trainee: winSim.trainee,
    race: febStakes,
    outcome: winSim.outcome,
    dayNumber: 52,
  });
  assert.equal(winDupCheck.addedPosts.length, 0, 'Duplicate post-race call must add 0 posts');
  console.log('✓ Test 5, 7 & 8 passed: Victory coverage, relationship reactions, purse accuracy & zero currency grants');

  // ── Test 6 & 8b: Finishing outside 1st place (Placed #2/#3 AND Lost #6+) + Distinct character voices ──
  const arimaRace = getRaceById('arima-kinen')!;
  const placedOutcome: RaceDayOutcome = {
    ...winSim.outcome,
    raceId: arimaRace.id,
    raceName: arimaRace.name,
    grade: arimaRace.grade,
    gradeLabel: 'JRA G1',
    charId: 'rice-shower',
    finishPosition: 2,
    fieldSize: 18,
    status: 'placed',
    occurrenceKey: 'arima-kinen::2027',
    fullFieldOrder: [
      { name: 'Symboli Rudolf', charId: 'symboli-rudolf', isMob: false, runningStyle: 'Pace', estimatedScore: 240, finishPosition: 1 },
      { name: 'Rice Shower', charId: 'rice-shower', isMob: false, runningStyle: 'Pace', estimatedScore: 235, finishPosition: 2 },
    ],
    recordedAt: new Date('2027-02-25T14:00:00.000Z').toISOString(),
  };
  const riceTrainee = createTraineeRecord('rice-shower', 56, 'direct-pitch');
  const riceWorld = makeTestWorld('Rice Check', 'rice-shower');
  const riceSocial = generatePostRaceSocialWave(riceWorld, {
    trainee: riceTrainee,
    race: arimaRace,
    outcome: placedOutcome,
    dayNumber: 56,
  });
  const riceMedia = riceSocial.addedPosts.find((p) => p.authorId === 'npc');
  const riceOwn = riceSocial.addedPosts.find((p) => p.authorId === 'rice-shower');
  assert.ok(riceMedia && riceOwn);
  assert.ok(riceMedia.content.includes('#2/18') && riceMedia.content.includes('@prez_rudolf'));
  assert.ok(!/\bVICTORY\b|\bwon arima\b/i.test(riceOwn.content), '2nd-place post must NOT claim victory');
  assert.ok(riceOwn.content.includes('#2/18'), 'Trainee podium post must reflect #2 finish honestly');

  // Unplaced #9 finish by Gold Ship -> voice distinct from Rice Shower & zero false win claim
  const gsWorld = makeTestWorld('GS Check', 'gold-ship');
  const gsTrainee = createTraineeRecord('gold-ship', 60, 'direct-pitch');
  const lostOutcome: RaceDayOutcome = {
    ...placedOutcome,
    charId: 'gold-ship',
    finishPosition: 9,
    fieldSize: 18,
    status: 'lost',
    occurrenceKey: 'arima-kinen::2027-gs',
    recordedAt: new Date('2027-03-01T14:00:00.000Z').toISOString(),
  };
  const gsSocial = generatePostRaceSocialWave(gsWorld, {
    trainee: gsTrainee,
    race: arimaRace,
    outcome: lostOutcome,
    dayNumber: 60,
  });
  const gsMedia = gsSocial.addedPosts.find((p) => p.authorId === 'npc');
  const gsOwn = gsSocial.addedPosts.find((p) => p.authorId === 'gold-ship');
  assert.ok(gsMedia && gsOwn);
  assert.ok(gsMedia.content.includes('#9/18') && !/\bVICTORY\b/i.test(gsMedia.content));
  assert.ok(gsOwn.content.includes('#9/18'));
  assert.notEqual(gsOwn.content.slice(0, 20), riceOwn.content.slice(0, 20));
  assert.equal(
    gsSocial.addedPosts.some((p) => p.feedCategory === 'purse'),
    false,
    '9th-place loss must NOT generate a prize purse spending post'
  );

  // Unverified purse race ('Unavailable (varies by year)') must NOT invent a numeric purse post
  const unverifiedRace = getRaceById('new-years-stakes') || getAnyRaceById('kyoto-kimpai')!;
  if (unverifiedRace && !getVerifiedRacePurseInfo(unverifiedRace).hasNumericPurse) {
    const noPurseSocial = generatePostRaceSocialWave(gsWorld, {
      trainee: gsTrainee,
      race: unverifiedRace,
      outcome: { ...winSim.outcome, raceId: unverifiedRace.id, raceName: unverifiedRace.name, charId: 'gold-ship' },
      dayNumber: 65,
      forcePursePost: true,
    });
    assert.equal(
      noPurseSocial.addedPosts.some((p) => p.feedCategory === 'purse'),
      false,
      'Unverified purse races must never fabricate prize amounts'
    );
  }
  console.log('✓ Test 6 & 8b passed: Non-winner truth accuracy, unverified purse safety & character voice distinction');

  // ── Test 8c: Same-archetype victory uniqueness, media variety & context-aware trainee daily posts ──
  const rudolfWorld = makeTestWorld('Rudolf Win', 'symboli-rudolf');
  const rudolfTrainee = createTraineeRecord('symboli-rudolf', 62, 'direct-pitch');
  const mcqueenWorld = makeTestWorld('McQueen Win', 'mejiro-mcqueen');
  const mcqueenTrainee = createTraineeRecord('mejiro-mcqueen', 62, 'direct-pitch');

  const rudolfWinOutcome: RaceDayOutcome = {
    ...placedOutcome,
    charId: 'symboli-rudolf',
    finishPosition: 1,
    status: 'won',
    occurrenceKey: 'arima-kinen::2027-rudolf',
    fullFieldOrder: [
      { name: 'Symboli Rudolf', charId: 'symboli-rudolf', isMob: false, runningStyle: 'Pace', estimatedScore: 255, finishPosition: 1 },
      { name: 'Mejiro McQueen', charId: 'mejiro-mcqueen', isMob: false, runningStyle: 'Pace', estimatedScore: 245, finishPosition: 2 },
    ],
  };
  const mcqueenWinOutcome: RaceDayOutcome = {
    ...rudolfWinOutcome,
    charId: 'mejiro-mcqueen',
    occurrenceKey: 'arima-kinen::2027-mcqueen',
    fullFieldOrder: [
      { name: 'Mejiro McQueen', charId: 'mejiro-mcqueen', isMob: false, runningStyle: 'Pace', estimatedScore: 255, finishPosition: 1 },
      { name: 'Symboli Rudolf', charId: 'symboli-rudolf', isMob: false, runningStyle: 'Pace', estimatedScore: 245, finishPosition: 2 },
    ],
  };

  const rudolfSocial = generatePostRaceSocialWave(rudolfWorld, {
    trainee: rudolfTrainee,
    race: arimaRace,
    outcome: rudolfWinOutcome,
    dayNumber: 62,
  });
  const mcqueenSocial = generatePostRaceSocialWave(mcqueenWorld, {
    trainee: mcqueenTrainee,
    race: arimaRace,
    outcome: mcqueenWinOutcome,
    dayNumber: 62,
  });
  const rudolfVictory = rudolfSocial.addedPosts.find((p) => p.authorId === 'symboli-rudolf');
  const mcqueenVictory = mcqueenSocial.addedPosts.find((p) => p.authorId === 'mejiro-mcqueen');
  const rudolfMedia = rudolfSocial.addedPosts.find((p) => p.authorId === 'npc');
  const mcqueenMedia = mcqueenSocial.addedPosts.find((p) => p.authorId === 'npc');
  assert.ok(rudolfVictory && mcqueenVictory && rudolfMedia && mcqueenMedia);
  assert.notEqual(
    rudolfVictory.content,
    mcqueenVictory.content,
    'Characters sharing the same archetype must still publish unique victory messages'
  );
  assert.notEqual(
    rudolfMedia.content,
    mcqueenMedia.content,
    'Sports media congratulations must vary across winners/races rather than repeating one canned line'
  );

  // Context-aware trainee daily posts & circle reactions without consecutive prefix repetition
  let mauriceWorld = makeTestWorld('Maurice Daily', 'maurice');
  const mauriceTr = mauriceWorld.trainer!.trainees['maurice'];
  mauriceTr.scheduledRaceId = 'tenno-sho-autumn';
  mauriceTr.g1Wins = 1;
  mauriceTr.learnedSkillIds = ['skill-corner-adept'];
  mauriceTr.history = [
    {
      id: 'hist-spd-1',
      dayNumber: 1,
      period: 'morning',
      kind: 'training',
      title: 'Speed Trackwork',
      summary: 'Crisp final furlong burst',
      stat: 'speed',
      energyDelta: -18,
      createdAt: new Date('2027-01-01T10:00:00.000Z').toISOString(),
    },
  ];
  // Clear pre-existing posts so maurice daily posts generate cleanly across consecutive days
  mauriceWorld.posts = [];
  for (let d = 2; d <= 14; d++) {
    if (d === 6) {
      mauriceTr.history.push({
        id: 'hist-shrine-1',
        dayNumber: 6,
        period: 'afternoon',
        kind: 'shrine',
        title: 'Temple Shrine Outing',
        summary: 'Quiet afternoon stroll',
        energyDelta: 15,
        createdAt: new Date('2027-01-06T12:00:00.000Z').toISOString(),
      });
    }
    const sync = syncFeedForDayTransition(mauriceWorld, {
      fromDay: mauriceWorld.dayNumber,
      toDay: d,
    });
    mauriceWorld = {
      ...mauriceWorld,
      dayNumber: d,
      posts: sync.posts,
      trends: sync.trends,
      feedLifecycle: sync.feedLifecycle,
    };
  }
  const mauriceDailyPosts = mauriceWorld.posts.filter(
    (p) => p.authorId === 'maurice' && p.feedCategory === 'daily'
  );
  assert.ok(mauriceDailyPosts.length >= 2, `Expected multiple daily posts from active trainee, got ${mauriceDailyPosts.length}`);
  const mauricePrefixes = mauriceDailyPosts.map((p) => p.content.slice(0, 26).toLowerCase());
  assert.ok(
    new Set(mauricePrefixes).size >= Math.min(mauriceDailyPosts.length, 10),
    `Expected broad trainee post variety, got ${new Set(mauricePrefixes).size} unique openings across ${mauriceDailyPosts.length} posts`
  );
  for (let i = 1; i < mauricePrefixes.length; i++) {
    assert.notEqual(
      mauricePrefixes[i],
      mauricePrefixes[i - 1],
      'Consecutive trainee daily posts must never repeat the same opening phrase'
    );
  }
  assert.ok(
    mauriceDailyPosts.some(
      (p) => /Tenno Sho|Speed|breather|Make Debut|trophy|whiteboard/i.test(p.content)
    ),
    'Trainee posts should reflect recent activities, race history, achievements, or upcoming targets'
  );
  const mauriceCircle = new Set([
    ...(CHARACTER_BY_ID['maurice']?.closeFriends || []),
    ...getRoommateIdsForCharacter('maurice'),
    ...getDocumentedRivalsForCharacter('maurice'),
  ]);
  const circleRepliers = mauriceDailyPosts
    .flatMap((p) => p.replies)
    .filter((r) => r.authorId !== 'npc' && r.authorId !== 'user');
  assert.ok(circleRepliers.length >= 1, 'Close friends, roommates, or rivals should react to trainee daily posts');
  assert.ok(
    circleRepliers.every((r) => mauriceCircle.has(r.authorId)),
    'Trainee daily post character reactions must come from authentic friends/roommates/rivals'
  );
  console.log('✓ Test 8c passed: Unique same-archetype victory voices, media variety & context-aware trainee posts');

  // ── Test 9 & 10: Real Server Restart Persistence & Multi-Universe Isolation (Isolated Temp UMAX_DATA_DIR) ──
  const tmpDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'umax-feed-test-'));
  let server1: ChildHandle | null = null;
  let server2: ChildHandle | null = null;

  try {
    server1 = await spawnChildServer(tmpDataDir);

    // Register isolated test user on Server 1
    const regRes = await fetch(`${server1.baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: 'feedtester',
        publicHandle: 'feedtester_hp',
        password: 'TestPassword123!',
      }),
    });
    assert.equal(regRes.status, 201);
    const cookieHeader = (regRes.headers.get('set-cookie') || '').split(';')[0];
    assert.ok(cookieHeader, 'Session cookie must be issued');

    // Create Universe A (with Day 52 + G1 win posts) & Universe B (fresh Day 1, NO G1 win)
    const uniBState = makeTestWorld('Beta Fresh Universe', 'special-week');

    const createARes = await fetch(`${server1.baseUrl}/api/universes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: cookieHeader },
      body: JSON.stringify({ name: 'Alpha Feed Universe', state: worldAfterWin }),
    });
    assert.equal(createARes.status, 201);
    const uniA = (await createARes.json()).universe;

    const createBRes = await fetch(`${server1.baseUrl}/api/universes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: cookieHeader },
      body: JSON.stringify({ name: 'Beta Fresh Universe', state: uniBState }),
    });
    assert.equal(createBRes.status, 201);
    const uniB = (await createBRes.json()).universe;

    // Reload Universe A immediately (HTTP reload simulation)
    const reloadARes = await fetch(`${server1.baseUrl}/api/universes/${uniA.id}`, {
      headers: { Cookie: cookieHeader },
    });
    assert.equal(reloadARes.status, 200);
    const loadedA = (await reloadARes.json()).state as WorldState;
    assert.equal(loadedA.dayNumber, 52);
    assert.ok(
      loadedA.posts.some((p) => p.feedCategory === 'purse' && p.authorId === 'oguri-cap'),
      'Reloaded Universe A must keep purse and post-race coverage posts'
    );

    // Full OS process restart on same temp data directory
    await server1.stop();
    server1 = null;
    server2 = await spawnChildServer(tmpDataDir);

    const afterRestartARes = await fetch(`${server2.baseUrl}/api/universes/${uniA.id}`, {
      headers: { Cookie: cookieHeader },
    });
    assert.equal(afterRestartARes.status, 200);
    const restartedA = (await afterRestartARes.json()).state as WorldState;
    assert.equal(restartedA.dayNumber, 52);
    assert.equal(restartedA.posts.length, worldAfterWin.posts.length);
    assert.ok(
      (restartedA.feedLifecycle?.processedEventKeys?.length || 0) >= 10,
      'Idempotency event keys must persist across full server restart'
    );

    // Verify Universe B isolation: Beta must NOT contain Alpha's Day 30..52 posts or G1 win/purse posts
    const afterRestartBRes = await fetch(`${server2.baseUrl}/api/universes/${uniB.id}`, {
      headers: { Cookie: cookieHeader },
    });
    assert.equal(afterRestartBRes.status, 200);
    const restartedB = (await afterRestartBRes.json()).state as WorldState;
    assert.equal(restartedB.dayNumber, 1);
    assert.equal(
      restartedB.posts.some((p) => p.dayPosted && p.dayPosted > 1),
      false,
      'Universe B must stay at Day 1 with zero leaked posts from Universe A'
    );
    assert.equal(
      restartedB.posts.some((p) => p.raceId === 'february-stakes'),
      false,
      'Universe B must never receive Universe A race result/preview posts'
    );

    console.log('✓ Test 9 & 10 passed: Reload + OS server restart persistence & strict multi-universe isolation');
  } finally {
    if (server1) await server1.stop();
    if (server2) await server2.stop();
    fs.rmSync(tmpDataDir, { recursive: true, force: true });
  }

  console.log('\nALL 10 DYNAMIC SOCIAL FEED & RACING COVERAGE SCENARIOS PASSED ✅');
}

if (process.env.UMAX_FEED_CHILD_SERVER === '1') {
  runChildServerProcess().catch((err) => {
    console.error(err);
    process.exit(1);
  });
} else {
  runTests().catch((err) => {
    console.error('Dynamic social feed verification FAILED:', err);
    process.exit(1);
  });
}
