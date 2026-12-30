import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const appJsSource = fs.readFileSync(path.join(rootDir, 'public/app.js'), 'utf8');
const syncSource = fs.readFileSync(path.join(rootDir, 'src/firebase-sync.js'), 'utf8');
const syncBundle = fs.readFileSync(path.join(rootDir, 'public/assets/firebase-sync.js'), 'utf8');
const rulesSource = fs.readFileSync(path.join(rootDir, 'firestore.rules'), 'utf8');

/**
 * Evaluate the genuine streak helper section directly from public/app.js
 * without duplicating any implementation logic.
 */
function loadAppJsStreakHelpers() {
  const start = appJsSource.indexOf('const WORKBENCH_MAX_ITEMS = 100;');
  const end = appJsSource.indexOf('function makeEntryId(prefix)');
  assert.ok(start > 0 && end > start, 'Could not locate streak helper slice in public/app.js');
  const slice = appJsSource.slice(start, end);
  return new Function(
    `${slice}\nreturn { WORKBENCH_MAX_ITEMS, ACTIVITY_DATE_MAX, MAX_STREAK_VALUE, MAX_RULES_LIST, getLocalDateKey, isValidCalendarDate, dateKeyToDayIndex, clampStreakValue, sanitizeActivityDates, computeStreakStats };`
  )();
}

/**
 * Load the genuine src/firebase-sync.js module in Node by replacing only the
 * external Firebase SDK imports with no-op stubs so exported pure functions and
 * createGroundTruthSync(deps) execute directly against test doubles.
 */
async function loadRealFirebaseSyncModule() {
  const withoutExternalImports = syncSource.replace(
    /^import[\s\S]*?from\s+['"]\.\.\/firebase-applet-config\.json['"];\s*/m,
    `
const initializeApp = () => ({});
const initializeAuth = () => ({ currentUser: null });
const indexedDBLocalPersistence = {};
const browserLocalPersistence = {};
const browserPopupRedirectResolver = {};
class GoogleAuthProvider {}
const signInWithPopup = async () => { throw new Error('stub'); };
const reauthenticateWithPopup = async () => { throw new Error('stub'); };
const deleteUser = async () => {};
const firebaseSignOut = async () => {};
const onAuthStateChanged = () => () => {};
const getFirestore = () => ({});
const doc = (_db, col, id) => ({ col, id });
const collection = (_db, col) => ({ col });
const query = () => ({});
const where = () => ({});
const getDocFromServer = async () => ({ exists: () => false });
const getDocs = async () => ({ forEach: () => {} });
const setDoc = async () => {};
const deleteDoc = async () => {};
const writeBatch = () => ({ set: () => {}, delete: () => {}, commit: async () => {} });
const onSnapshot = () => () => {};
const firebaseConfig = {};
`
  );
  const dataUrl = `data:text/javascript;base64,${Buffer.from(withoutExternalImports, 'utf8').toString('base64')}`;
  return import(dataUrl);
}

const appHelpers = loadAppJsStreakHelpers();
const syncMod = await loadRealFirebaseSyncModule();

describe('Real date-based daily streaks (app.js + src/firebase-sync.js parity)', () => {
  const today = '2026-06-15';

  it('handles empty, single day today, yesterday active, and missed day gap preserving longest', () => {
    for (const [label, fn] of [
      ['app.js', (dates) => appHelpers.computeStreakStats(dates, today)],
      ['firebase-sync.js', (dates) => syncMod.computeStreaks(dates, 0, today)],
    ]) {
      assert.equal(fn([]).streakCurrent, 0, `${label} empty current`);
      assert.equal(fn([]).streakLongest, 0, `${label} empty longest`);

      const single = fn([today]);
      assert.equal(single.streakCurrent, 1, `${label} today current`);
      assert.equal(single.streakLongest, 1, `${label} today longest`);

      const yesterdayActive = fn(['2026-06-12', '2026-06-13', '2026-06-14']);
      assert.equal(yesterdayActive.streakCurrent, 3, `${label} yesterday-ending streak stays active`);
      assert.equal(yesterdayActive.streakLongest, 3, `${label} yesterday-ending longest`);

      const missedDay = fn(['2026-06-10', '2026-06-11', '2026-06-12', '2026-06-13']);
      assert.equal(missedDay.streakCurrent, 0, `${label} 2-day gap resets current to 0`);
      assert.equal(missedDay.streakLongest, 4, `${label} 2-day gap preserves longest`);
    }
  });

  it('deduplicates same-day entries and handles DST spring-forward and fall-back transitions', () => {
    const dupes = [today, today, '2026-06-14', '2026-06-14'];
    assert.equal(appHelpers.computeStreakStats(dupes, today).streakCurrent, 2);
    assert.equal(syncMod.computeStreaks(dupes, 0, today).streakCurrent, 2);

    // US DST spring-forward (2026-03-08)
    const spring = ['2026-03-07', '2026-03-08', '2026-03-09'];
    assert.equal(appHelpers.computeStreakStats(spring, '2026-03-09').streakCurrent, 3);
    assert.equal(syncMod.computeStreaks(spring, 0, '2026-03-09').streakCurrent, 3);

    // US DST fall-back (2026-11-01)
    const fall = ['2026-10-31', '2026-11-01', '2026-11-02'];
    assert.equal(appHelpers.computeStreakStats(fall, '2026-11-02').streakCurrent, 3);
    assert.equal(syncMod.computeStreaks(fall, 0, '2026-11-02').streakCurrent, 3);
  });

  it('caps activityDates at 400 and filters invalid calendar dates (e.g., 2026-02-31)', () => {
    const dates = [];
    const baseMs = Date.UTC(2025, 0, 1);
    for (let i = 0; i < 401; i++) {
      const dt = new Date(baseMs + i * 86400000);
      const y = dt.getUTCFullYear();
      const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
      const d = String(dt.getUTCDate()).padStart(2, '0');
      dates.push(`${y}-${m}-${d}`);
    }
    const appClean = appHelpers.sanitizeActivityDates(dates);
    const syncClean = syncMod.sanitizeActivityDates(dates);
    assert.equal(appClean.length, 400);
    assert.equal(syncClean.length, 400);
    assert.equal(appClean[0], dates[1], 'keeps newest 400 dates');
    assert.deepEqual(appClean, syncClean);

    const bogus = ['2026-02-31', '2026-04-31', '2026-13-01', '2026-02-29', '2024-02-29', 'bad'];
    assert.deepEqual(appHelpers.sanitizeActivityDates(bogus), ['2024-02-29']);
    assert.deepEqual(syncMod.sanitizeActivityDates(bogus), ['2024-02-29']);
  });

  it('preserves active streak across timezones when today+1 is present (D-02) and clamps streakLongest to 10000', () => {
    // Device in UTC+9 synced 2026-06-16 while UTC-8 device is still on 2026-06-15
    const crossTz = ['2026-06-14', '2026-06-15', '2026-06-16'];
    assert.equal(appHelpers.computeStreakStats(crossTz, '2026-06-15').streakCurrent, 3);
    assert.equal(syncMod.computeStreaks(crossTz, 0, '2026-06-15').streakCurrent, 3);

    // Tomorrow-only (single action on UTC+9 device before UTC-8 midnight)
    assert.equal(appHelpers.computeStreakStats(['2026-06-16'], '2026-06-15').streakCurrent, 1);
    assert.equal(syncMod.computeStreaks(['2026-06-16'], 0, '2026-06-15').streakCurrent, 1);

    // Far-future stray date does not corrupt active streak anchored on today
    const withFarFuture = ['2026-06-14', '2026-06-15', '2026-06-25'];
    assert.equal(appHelpers.computeStreakStats(withFarFuture, '2026-06-15').streakCurrent, 2);
    assert.equal(syncMod.computeStreaks(withFarFuture, 0, '2026-06-15').streakCurrent, 2);

    // Clamp streakLongest to 0..10000 with Number.isFinite
    assert.equal(syncMod.computeStreaks([today], 999999, today).streakLongest, 10000);
    assert.equal(syncMod.computeStreaks([today], Infinity, today).streakLongest, 1);
    assert.equal(syncMod.computeStreaks([], Number.NaN, today).streakLongest, 0);
    assert.equal(appHelpers.clampStreakValue(50000), 10000);
    assert.equal(appHelpers.clampStreakValue(Infinity), 0);
  });
});

describe('src/firebase-sync.js merge, payload compliance & runtime controller tests', () => {
  it('mergeWorkbenchArrays enforces 100-item cap, newest-first sort, and honors deletedKeys', () => {
    const local = [];
    for (let i = 0; i < 60; i++) {
      local.push({
        id: `peel-${i}`,
        problem: `Local ${i}`,
        createdAt: new Date(Date.UTC(2026, 0, 1, 0, i)).toISOString(),
        updatedAt: new Date(Date.UTC(2026, 0, 1, 0, i)).toISOString(),
      });
    }
    const remote = [];
    for (let i = 55; i < 115; i++) {
      remote.push({
        id: `peel-${i}`,
        problem: `Remote ${i}`,
        createdAt: new Date(Date.UTC(2026, 0, 1, 0, i)).toISOString(),
        updatedAt: new Date(Date.UTC(2026, 0, 1, 1, i)).toISOString(),
      });
    }

    const deleted = new Set(['savedPeels:peel-114']);
    const merged = syncMod.mergeWorkbenchArrays('savedPeels', local, remote, deleted);
    assert.equal(merged.length, 100);
    assert.equal(merged[0].id, 'peel-113', 'newest non-deleted entry is first');
    assert.ok(!merged.some((x) => x.id === 'peel-114'), 'deleted key excluded');
    assert.equal(
      merged.find((x) => x.id === 'peel-58')?.problem,
      'Remote 58',
      'newer updatedAt wins on collision'
    );
  });

  it('buildProfilePayload complies with firestore.rules limits (50/200/400/10000) and encodeEntryPayload shrinks >20k', () => {
    const manyIds = Array.from({ length: 80 }, (_, i) => `stone-${i}`);
    const manyRules = Array.from({ length: 260 }, (_, i) => `fp:${String(i).padStart(3, '0')}`);
    const payload = syncMod.buildProfilePayload('uid-test-123', {
      completedIds: manyIds,
      completedFp2Ids: manyIds,
      completedSecondOrderIds: manyIds,
      completedSo2Ids: manyIds,
      completedSystemsIds: manyIds,
      completedSys2Ids: manyIds,
      savedRules: manyRules,
      usedRules: manyRules,
      activityDates: ['2026-06-15', '2026-02-31'],
      streakLongest: 25000,
      activeTopic: 'systems-thinking',
      activeSysPart: 2,
      soundOn: false,
      updatedAt: '2026-06-15T12:00:00.000Z',
    });

    assert.equal(payload.completedIds.length, 50);
    assert.equal(payload.completedFp2Ids.length, 50);
    assert.equal(payload.completedSecondOrderIds.length, 50);
    assert.equal(payload.completedSo2Ids.length, 50);
    assert.equal(payload.completedSystemsIds.length, 50);
    assert.equal(payload.completedSys2Ids.length, 50);
    assert.equal(payload.savedRules.length, 200);
    assert.equal(payload.usedRules.length, 200);
    assert.deepEqual(payload.activityDates, ['2026-06-15']);
    assert.equal(payload.streakLongest, 10000);
    assert.equal(payload.activeTopic, 'sys2');
    assert.equal(payload.soundOn, false);

    // encodeEntryPayload shrinks >20,000 char payloads into valid <=20,000 JSON
    const huge = {
      id: 'bd-huge',
      title: 'Huge entry',
      problem: 'x'.repeat(25000),
      goal: 'y'.repeat(12000),
      createdAt: '2026-06-15T12:00:00.000Z',
      updatedAt: '2026-06-15T12:00:00.000Z',
    };
    const encoded = syncMod.encodeEntryPayload(huge);
    assert.ok(encoded.length <= 20000, `Expected <=20000 chars, got ${encoded.length}`);
    assert.doesNotThrow(() => JSON.parse(encoded));
  });

  it('mergeStates preserves set-union on initial sign-in and honors remote un-save on live updates (D6)', () => {
    const local = {
      savedRules: ['fp:01', 'fp:02'],
      usedRules: ['fp:01'],
      updatedAt: '2026-06-15T10:00:00.000Z',
      activeTopic: 'first-principles',
      activeFpPart: 1,
    };
    const remote = {
      savedRules: ['fp:02', 'fp:03'],
      usedRules: [],
      updatedAt: '2026-06-15T11:00:00.000Z',
      activeTopic: 'so2',
    };

    // Initial sign-in merge: union preserves all local + remote bookmarks
    const initial = syncMod.mergeStates(local, remote, null, null, { isLiveUpdate: false });
    assert.deepEqual(initial.savedRules.sort(), ['fp:01', 'fp:02', 'fp:03']);
    assert.deepEqual(initial.usedRules, ['fp:01']);
    assert.equal(initial._authoritativeRules, false);

    // Live snapshot update where remote is newer: un-saving fp:01 propagates!
    const live = syncMod.mergeStates(local, remote, null, null, { isLiveUpdate: true });
    assert.deepEqual(live.savedRules, ['fp:02', 'fp:03']);
    assert.deepEqual(live.usedRules, []);
    assert.equal(live._authoritativeRules, true);
    assert.equal(live.activeTopic, 'second-order');
    assert.equal(live.activeSoPart, 2);
  });

  it('startSync offline failure NEVER calls setDoc and still attaches live listeners (D2)', async () => {
    let authCb = null;
    const setDocCalls = [];
    const snapshotListeners = [];
    const loggedErrors = [];
    const origError = console.error;
    console.error = (...args) => loggedErrors.push(args.join(' '));

    try {
      const controller = syncMod.createGroundTruthSync({
        auth: { currentUser: { uid: 'u1', email: 'a@b.com' } },
        db: {},
        doc: (_db, col, id) => ({ col, id }),
        collection: (_db, col) => ({ col }),
        query: (ref, cond) => ({ ref, cond }),
        where: (field, op, val) => ({ field, op, val }),
        getDocFromServer: async () => {
          const err = new Error('Failed to get document because the client is offline.');
          err.code = 'unavailable';
          throw err;
        },
        getDocs: async () => {
          const err = new Error('Failed to get documents because the client is offline.');
          err.code = 'unavailable';
          throw err;
        },
        setDoc: async (...args) => {
          setDocCalls.push(args);
        },
        deleteDoc: async () => {},
        onSnapshot: (target, onNext) => {
          snapshotListeners.push({ target, onNext });
          return () => {};
        },
        onAuthStateChanged: (_auth, cb) => {
          authCb = cb;
          return () => {};
        },
        signInWithPopup: async () => {
          throw new Error('unused');
        },
        signOut: async () => {},
        GoogleAuthProvider: class {},
      });

      const merges = [];
      controller.startSync(
        () => ({ completedIds: [], activityDates: [], updatedAt: '' }),
        (m) => merges.push(m)
      );

      await authCb({ uid: 'u1', email: 'a@b.com' });

      assert.equal(setDocCalls.length, 0, 'Offline initial read failure must NEVER call setDoc');
      assert.equal(snapshotListeners.length, 2, 'Live profile + workbench listeners must still attach');
      assert.ok(
        !loggedErrors.some((e) => e.includes('Please check your Firebase configuration')),
        'Must not emit misleading Firebase configuration error when offline'
      );
    } finally {
      console.error = origError;
    }
  });

  it('deleteWorkbenchEntry prunes cache immediately so profileUnsub cannot resurrect deleted items (D5)', async () => {
    let authCb = null;
    let profileSnapshotCb = null;
    const remoteProfileDoc = {
      ownerId: 'u2',
      completedIds: ['fp-late-morning'],
      savedRules: [],
      usedRules: [],
      activityDates: ['2026-06-15'],
      streakCurrent: 1,
      streakLongest: 1,
      activeTopic: 'fp',
      soundOn: true,
      updatedAt: '2026-06-15T10:00:00.000Z',
    };
    const remoteWbEntry = {
      ownerId: 'u2',
      kind: 'savedPeels',
      clientId: 'peel-keep-or-delete',
      title: 'Test Peel',
      payloadJson: JSON.stringify({
        id: 'peel-keep-or-delete',
        problem: 'Test Peel',
        createdAt: '2026-06-15T09:00:00.000Z',
        updatedAt: '2026-06-15T09:00:00.000Z',
      }),
      createdAt: '2026-06-15T09:00:00.000Z',
      updatedAt: '2026-06-15T09:00:00.000Z',
    };

    const user = { uid: 'u2', email: 'u2@test.dev' };
    let localState = {
      completedIds: [],
      savedPeels: [],
      savedRules: [],
      usedRules: [],
      activityDates: [],
      updatedAt: '2026-06-15T09:30:00.000Z',
    };

    const controller = syncMod.createGroundTruthSync({
      auth: { currentUser: user },
      db: {},
      doc: (_db, col, id) => ({ col, id }),
      collection: (_db, col) => ({ col }),
      query: (ref, cond) => ({ ref, cond }),
      where: (field, op, val) => ({ field, op, val }),
      getDocFromServer: async () => ({ exists: () => true, data: () => remoteProfileDoc }),
      getDocs: async () => ({
        forEach: (fn) => fn({ data: () => remoteWbEntry }),
      }),
      setDoc: async () => {},
      deleteDoc: async () => {},
      onSnapshot: (target, onNext) => {
        if (target.col === 'studioProfiles') {
          profileSnapshotCb = onNext;
        }
        return () => {};
      },
      onAuthStateChanged: (_auth, cb) => {
        authCb = cb;
        return () => {};
      },
      signInWithPopup: async () => {
        throw new Error('unused');
      },
      signOut: async () => {},
      GoogleAuthProvider: class {},
    });

    const merges = [];
    controller.startSync(
      () => localState,
      (merged) => {
        localState = merged;
        merges.push(merged);
      }
    );

    await authCb(user);
    assert.equal(localState.savedPeels.length, 1);

    // User deletes entry locally + calls deleteWorkbenchEntry before workbenchUnsub fires
    localState = { ...localState, savedPeels: [] };
    await controller.deleteWorkbenchEntry('savedPeels', 'peel-keep-or-delete');

    // Profile snapshot fires BEFORE workbench snapshot arrives
    profileSnapshotCb({
      exists: () => true,
      metadata: { hasPendingWrites: false },
      data: () => ({ ...remoteProfileDoc, updatedAt: '2026-06-15T10:05:00.000Z' }),
    });

    assert.equal(
      localState.savedPeels.length,
      0,
      'profileUnsub must NOT resurrect locally deleted workbench entry'
    );
  });

  it('signIn returns needsExternalBrowser: false for auth/popup-closed-by-user outside embedded views (D3)', async () => {
    const makeController = ({ code, embedded }) => {
      const fakeWin = embedded
        ? { self: {}, top: {}, location: { hostname: 'ground-truth.cloud.run', href: 'https://ground-truth.cloud.run/' } }
        : (() => {
            const w = { location: { hostname: 'ground-truth.cloud.run', href: 'https://ground-truth.cloud.run/' } };
            w.self = w;
            w.top = w;
            return w;
          })();

      return syncMod.createGroundTruthSync({
        auth: { currentUser: null },
        db: {},
        doc: () => ({}),
        collection: () => ({}),
        query: () => ({}),
        where: () => ({}),
        getDocFromServer: async () => ({ exists: () => false }),
        getDocs: async () => ({ forEach: () => {} }),
        setDoc: async () => {},
        deleteDoc: async () => {},
        onSnapshot: () => () => {},
        onAuthStateChanged: () => () => {},
        signInWithPopup: async () => {
          const e = new Error(code);
          e.code = code;
          throw e;
        },
        signOut: async () => {},
        GoogleAuthProvider: class {},
        getWindow: () => fakeWin,
      });
    };

    const closed = await makeController({ code: 'auth/popup-closed-by-user', embedded: false }).signIn();
    assert.equal(closed.ok, false);
    assert.equal(closed.code, 'auth/popup-closed-by-user');
    assert.equal(closed.needsExternalBrowser, false);

    const blocked = await makeController({ code: 'auth/popup-blocked', embedded: false }).signIn();
    assert.equal(blocked.ok, false);
    assert.equal(blocked.needsExternalBrowser, true);

    const embeddedClosed = await makeController({
      code: 'auth/popup-closed-by-user',
      embedded: true,
    }).signIn();
    assert.equal(embeddedClosed.ok, false);
    assert.equal(embeddedClosed.needsExternalBrowser, true);
  });
});

describe('app.js, compiled firebase-sync.js bundle & firestore.rules contracts', () => {
  it('public/app.js has no undefined renderPath() call and applyRemoteMerge invokes renderAll()', () => {
    assert.doesNotMatch(appJsSource, /\brenderPath\s*\(/, 'Undefined renderPath() must not exist in app.js');
    const mergeStart = appJsSource.indexOf('function applyRemoteMerge(');
    const mergeEnd = appJsSource.indexOf('async function handleGoogleSignIn(');
    assert.ok(mergeStart > 0 && mergeEnd > mergeStart);
    const mergeFn = appJsSource.slice(mergeStart, mergeEnd);
    assert.match(mergeFn, /\brenderAll\(\)/, 'applyRemoteMerge must call renderAll()');
  });

  it('compiled public/assets/firebase-sync.js matches fixed src/firebase-sync.js behavior', () => {
    assert.ok(syncBundle.includes('ground-truth-db'), 'Bundle targets ground-truth-db');
    assert.ok(
      syncBundle.includes('https://apis.google.com/js/api.js'),
      'Bundle uses Firebase Auth popup transport'
    );
    assert.ok(syncBundle.includes('_authoritativeRules'), 'Bundle includes D6 live un-save fix');
    assert.ok(
      !syncBundle.includes('Please check your Firebase configuration.'),
      'Bundle removes misleading offline configuration log (D2)'
    );
  });

  it('firestore.rules enforces owner isolation, Google verified auth, default deny, bounded s00..s99 slots, and token/streak bounds', () => {
    assert.match(rulesSource, /request\.auth\.token\.email_verified == true/);
    assert.match(rulesSource, /request\.auth\.token\.firebase\.sign_in_provider == 'google\.com'/);
    assert.match(rulesSource, /match \/studioProfiles\/\{userId\}/);
    assert.match(rulesSource, /allow list:\s*if false;/);
    assert.match(rulesSource, /allow get:\s*if isOwner\(userId\);/);
    assert.match(rulesSource, /match \/workbenchEntries\/\{entryId\}/);
    assert.match(rulesSource, /resource\.data\.ownerId == request\.auth\.uid/);
    assert.match(rulesSource, /ownsEntryIdPrefix\(entryId\)/);
    assert.match(rulesSource, /data\.clientId\.matches\('\^s\[0-9\]\{2\}\$'\)/);
    assert.match(
      rulesSource,
      /entryId == request\.auth\.uid \+ '_' \+ request\.resource\.data\.kind \+ '_' \+ request\.resource\.data\.clientId/
    );
    assert.match(rulesSource, /match \/\{document=\*\*\}\s*\{\s*allow read, write: if false;\s*\}/);
    assert.match(rulesSource, /isValidStoneIdList\(data\.completedIds,\s*50\)/);
    assert.match(rulesSource, /isValidStoneIdList\(data\.completedGameTheoryIds,\s*50\)/);
    assert.match(rulesSource, /isValidStoneIdList\(data\.completedGt2Ids,\s*50\)/);
    assert.match(rulesSource, /'savedGtPlaybooks'/);
    assert.match(rulesSource, /'savedGt2Mechanisms'/);
    assert.match(rulesSource, /'gt',\s*'gt2'/);
    assert.match(rulesSource, /isValidRuleKeyList\(data\.savedRules,\s*200\)/);
    assert.match(rulesSource, /isValidDateList\(data\.activityDates,\s*400\)/);
    assert.match(rulesSource, /data\.streakLongest <= 10000/);
    assert.match(rulesSource, /data\.streakLongest >= data\.streakCurrent/);
    assert.match(rulesSource, /data\.payloadJson\.size\(\) <= 20000/);
    assert.match(rulesSource, /data\.updatedAt\[0:19\] >= data\.createdAt\[0:19\]/);
  });

  it('supports Game Theory Part 1 & Part 2 cloud sync payloads, topic slugs, and bounded slot workbenches', () => {
    const profile = syncMod.buildProfilePayload('uid-gt', {
      activeTopic: 'game-theory',
      activeGtPart: 2,
      completedGameTheoryIds: ['gt-prisoners-dilemma'],
      completedGt2Ids: ['gt2-costly-signal'],
      gameTheoryUnlockedEarly: true,
      gt2UnlockedEarly: true,
      activityDates: ['2026-12-27'],
    });
    assert.equal(profile.activeTopic, 'gt2');
    assert.deepEqual(profile.completedGameTheoryIds, ['gt-prisoners-dilemma']);
    assert.deepEqual(profile.completedGt2Ids, ['gt2-costly-signal']);
    assert.equal(profile.gameTheoryUnlockedEarly, true);
    assert.equal(profile.gt2UnlockedEarly, true);

    const parsedTopic = syncMod.fromTopicSlug('gt', {});
    assert.equal(parsedTopic.activeTopic, 'game-theory');
    assert.equal(parsedTopic.activeGtPart, 1);

    const pb = syncMod.buildWorkbenchPayload('uid-gt', 'savedGtPlaybooks', {
      id: 's00',
      situation: 'Vendor price negotiation',
      move: 'Build a credible outside option',
    });
    assert.ok(pb && pb.docId === 'uid-gt_savedGtPlaybooks_s00');
    assert.equal(pb.payload.clientId, 's00');
    assert.equal(pb.payload.title, 'Vendor price negotiation');

    const mech = syncMod.buildWorkbenchPayload('uid-gt', 'savedGt2Mechanisms', {
      id: 'gt2-456',
      situation: 'Interview take-home screening',
      move: 'Offer paid 2-hour pairing',
    });
    assert.ok(mech && /^uid-gt_savedGt2Mechanisms_s\d\d$/.test(mech.docId));
    assert.equal(mech.payload.title, 'Interview take-home screening');

    assert.ok(syncBundle.includes('savedGtPlaybooks'), 'Compiled bundle includes savedGtPlaybooks');
    assert.ok(syncBundle.includes('savedGt2Mechanisms'), 'Compiled bundle includes savedGt2Mechanisms');
    assert.ok(syncBundle.includes('deleteAccountAndCloudData'), 'Compiled bundle includes CRN-03 deletion API');
    assert.ok(syncBundle.includes('onSyncStatusChange'), 'Compiled bundle includes CRN-10 status API');
    assert.ok(appJsSource.includes("syncWorkbenchSave('savedGtPlaybooks', entry)"));
    assert.ok(appJsSource.includes("syncWorkbenchSave('savedGt2Mechanisms', entry)"));
  });
});

describe('Phase 0 hardening unit tests (CRN-01, CRN-03, CRN-05, CRN-08, CRN-09, CRN-10, CRN-18)', () => {
  function makeMockWindow(initialStorage = {}) {
    const store = new Map(Object.entries(initialStorage));
    return {
      location: { hostname: 'cairn-studio.cloud.run', href: 'https://cairn-studio.cloud.run/' },
      self: null,
      top: null,
      localStorage: {
        getItem: (k) => (store.has(k) ? store.get(k) : null),
        setItem: (k, v) => store.set(k, String(v)),
        removeItem: (k) => store.delete(k),
      },
      addEventListener: () => {},
      removeEventListener: () => {},
    };
  }

  it('CRN-01: prevents User A local state from merging into User B when lastSyncedUid differs', async () => {
    let authCb = null;
    const win = makeMockWindow({
      'gt-v4-sunlit-meta': JSON.stringify({ lastSyncedUid: 'user-A' }),
    });
    win.self = win;
    win.top = win;

    const batchSets = [];
    const controller = syncMod.createGroundTruthSync({
      auth: { currentUser: { uid: 'user-B', email: 'b@example.com' } },
      db: {},
      doc: (_db, col, id) => ({ col, id }),
      collection: (_db, col) => ({ col }),
      query: () => ({}),
      where: () => ({}),
      getDocFromServer: async () => ({ exists: () => false }),
      getDocs: async () => ({ forEach: () => {} }),
      setDoc: async () => {},
      deleteDoc: async () => {},
      writeBatch: () => ({
        set: (ref, data) => batchSets.push({ ref, data }),
        delete: () => {},
        commit: async () => {},
      }),
      onSnapshot: () => () => {},
      onAuthStateChanged: (_auth, cb) => {
        authCb = cb;
        return () => {};
      },
      signInWithPopup: async () => {
        throw new Error('unused');
      },
      signOut: async () => {},
      GoogleAuthProvider: class {},
      getWindow: () => win,
    });

    const merges = [];
    controller.startSync(
      () => ({
        completedIds: ['fp-late-morning'],
        savedPeels: [
          {
            id: 's00',
            problem: 'User A Private Journal',
            createdAt: '2026-06-15T09:00:00.000Z',
            updatedAt: '2026-06-15T09:00:00.000Z',
          },
        ],
        activityDates: ['2026-06-15'],
        updatedAt: '2026-06-15T10:00:00.000Z',
      }),
      (merged) => merges.push(merged)
    );

    await authCb({ uid: 'user-B', email: 'b@example.com' });

    assert.equal(merges.length, 1);
    assert.deepEqual(merges[0].completedIds, [], 'Foreign user completedIds must NOT leak into User B');
    assert.deepEqual(merges[0].savedPeels, [], 'Foreign user savedPeels must NOT leak into User B');
    assert.equal(batchSets.length, 0, 'Must not upload User A workbench entries into User B cloud');
  });

  it('CRN-03: deleteAccountAndCloudData chunks >500 docs and retries deleteUser on requires-recent-login', async () => {
    const win = makeMockWindow({ 'gt-v4-sunlit-auth-hint': '1' });
    win.self = win;
    win.top = win;

    const committedBatchSizes = [];
    const deletedDocIds = [];
    let deleteUserCalls = 0;
    let reauthCalls = 0;
    const docs = Array.from({ length: 450 }, (_, i) => ({
      id: `u-del_savedPeels_s${String(i % 100).padStart(2, '0')}-${i}`,
      ref: { col: 'workbenchEntries', id: `doc-${i}` },
    }));

    const controller = syncMod.createGroundTruthSync({
      auth: { currentUser: { uid: 'u-del', email: 'del@example.com' } },
      db: {},
      doc: (_db, col, id) => ({ col, id }),
      collection: (_db, col) => ({ col }),
      query: () => ({}),
      where: () => ({}),
      getDocFromServer: async () => ({ exists: () => false }),
      getDocs: async () => ({
        forEach: (fn) => docs.forEach(fn),
      }),
      setDoc: async () => {},
      deleteDoc: async () => {},
      writeBatch: () => {
        const ops = [];
        return {
          set: () => {},
          delete: (ref) => {
            ops.push(ref);
            deletedDocIds.push(ref.id);
          },
          commit: async () => {
            committedBatchSizes.push(ops.length);
          },
        };
      },
      deleteUser: async () => {
        deleteUserCalls += 1;
        if (deleteUserCalls === 1) {
          const err = new Error('Requires recent login');
          err.code = 'auth/requires-recent-login';
          throw err;
        }
      },
      reauthenticateWithPopup: async () => {
        reauthCalls += 1;
      },
      onSnapshot: () => () => {},
      onAuthStateChanged: () => () => {},
      signInWithPopup: async () => {
        throw new Error('unused');
      },
      signOut: async () => {},
      GoogleAuthProvider: class {},
      getWindow: () => win,
    });

    const res = await controller.deleteAccountAndCloudData();
    assert.equal(res.ok, true);
    assert.equal(committedBatchSizes.length, 2, '451 deletes must split into 2 batches (<=400 each)');
    assert.deepEqual(committedBatchSizes, [400, 51]);
    assert.ok(deletedDocIds.includes('u-del'), 'Must delete studioProfiles/{uid}');
    assert.equal(reauthCalls, 1, 'Must reauthenticate once on requires-recent-login');
    assert.equal(deleteUserCalls, 2, 'Must retry deleteUser after reauth');
    assert.equal(win.localStorage.getItem('gt-v4-sunlit-auth-hint'), null);
  });

  it('CRN-05: allocateSlotId and assignSlotsToList enforce bounded s00..s99 slots and recycle oldest on 101st', () => {
    assert.equal(syncMod.allocateSlotId([]), 's00');
    assert.equal(syncMod.allocateSlotId([{ id: 's00' }, { id: 's01' }]), 's02');

    // Fill all 100 slots ordered newest-first with oldest at the tail (s37)
    const full = [];
    for (let i = 0; i < 100; i += 1) {
      if (i === 37) continue;
      full.push({
        id: `s${String(i).padStart(2, '0')}`,
        updatedAt: new Date(Date.UTC(2026, 0, 1, 0, 100 - i)).toISOString(),
      });
    }
    full.push({ id: 's37', updatedAt: '2025-01-01T00:00:00.000Z' });
    assert.equal(syncMod.allocateSlotId(full), 's37', '101st entry must recycle oldest slot s37');

    const normalized = syncMod.assignSlotsToList([
      { id: 'legacy-peel-1', problem: 'A' },
      { id: 's05', problem: 'B' },
      { id: 'legacy-peel-2', problem: 'C' },
    ]);
    assert.equal(normalized[1].id, 's05', 'Valid slot ID preserved');
    assert.ok(syncMod.isValidSlotId(normalized[0].id));
    assert.ok(syncMod.isValidSlotId(normalized[2].id));
    assert.equal(new Set(normalized.map((x) => x.id)).size, 3);
  });

  it('CRN-08, CRN-09 & CRN-10: defers saves until hydrated, omits PII from error logs, and reports sync status', async () => {
    let authCb = null;
    const setDocCalls = [];
    const logged = [];
    const statuses = [];
    const origError = console.error;
    console.error = (...args) => logged.push(args.join(' '));

    try {
      const controller = syncMod.createGroundTruthSync({
        auth: { currentUser: { uid: 'u-pii', email: 'secret-user@private.example' } },
        db: {},
        doc: (_db, col, id) => ({ col, id }),
        collection: (_db, col) => ({ col }),
        query: () => ({}),
        where: () => ({}),
        getDocFromServer: async () => {
          const err = new Error('permission denied');
          err.code = 'permission-denied';
          throw err;
        },
        getDocs: async () => ({ forEach: () => {} }),
        setDoc: async (...args) => setDocCalls.push(args),
        deleteDoc: async () => {},
        onSnapshot: () => () => {},
        onAuthStateChanged: (_auth, cb) => {
          authCb = cb;
          return () => {};
        },
        signInWithPopup: async () => {
          throw new Error('unused');
        },
        signOut: async () => {},
        GoogleAuthProvider: class {},
      });

      controller.onSyncStatusChange((s) => statuses.push(s));

      // Before hydration completes, saveProfile must defer instead of writing
      const deferred = await controller.saveProfile({ completedIds: ['fp-late-morning'] });
      assert.equal(deferred.ok, false);
      assert.equal(deferred.deferred, true);
      assert.equal(setDocCalls.length, 0);

      controller.startSync(
        () => ({ completedIds: [], activityDates: [] }),
        () => {}
      );
      await authCb({ uid: 'u-pii', email: 'secret-user@private.example' });

      assert.ok(statuses.includes('syncing'));
      assert.ok(statuses.includes('error'));
      assert.ok(logged.length > 0, 'Error should still be logged structurally');
      assert.ok(
        !logged.some((line) => line.includes('secret-user@private.example') || line.includes('u-pii')),
        `CRN-09 regression: PII leaked to console.error: ${logged.join(' | ')}`
      );
    } finally {
      console.error = origError;
    }
  });

  it('CRN-18: strips prototype-pollution keys and sanitizes nested beliefs in encodeEntryPayload', () => {
    const hostile = JSON.parse(
      '{"id":"s00","title":"Test","__proto__":{"polluted":true},"constructor":{"bad":1},"beliefs":[{"tag":"F","text":"Valid"},null,["bad"],{"tag":123,"text":"Coerced"}]}'
    );
    const encoded = syncMod.encodeEntryPayload(hostile);
    const parsed = JSON.parse(encoded);
    assert.equal(Object.prototype.hasOwnProperty.call(parsed, '__proto__'), false);
    assert.equal(Object.prototype.hasOwnProperty.call(parsed, 'constructor'), false);
    assert.equal(({}).polluted, undefined);
    assert.deepEqual(parsed.beliefs, [
      { tag: 'F', text: 'Valid' },
      { tag: 'habit', text: 'Coerced' },
    ]);
  });
});
