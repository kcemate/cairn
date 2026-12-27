import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut as firebaseSignOut,
  onAuthStateChanged,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  collection,
  query,
  where,
  getDocFromServer,
  getDocs,
  setDoc,
  deleteDoc,
  onSnapshot,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
const auth = getAuth(app);

const OperationType = Object.freeze({
  CREATE: 'create',
  UPDATE: 'update',
  DELETE: 'delete',
  LIST: 'list',
  GET: 'get',
  WRITE: 'write',
});

const COMPLETED_FIELDS = [
  'completedIds',
  'completedFp2Ids',
  'completedSecondOrderIds',
  'completedSo2Ids',
  'completedSystemsIds',
  'completedSys2Ids',
];

const UNLOCK_FIELDS = [
  'fp2UnlockedEarly',
  'secondOrderUnlockedEarly',
  'so2UnlockedEarly',
  'systemsUnlockedEarly',
  'sys2UnlockedEarly',
];

const WORKBENCH_KINDS = [
  'savedPeels',
  'savedBreakdowns',
  'savedChains',
  'savedSo2Maps',
  'savedSystems',
  'savedSys2Blueprints',
];

const VALID_WORKBENCH_SET = new Set(WORKBENCH_KINDS);
const VALID_TOPIC_SLUGS = new Set(['fp', 'fp2', 'so', 'so2', 'sys', 'sys2']);
const DATE_RE = /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/;
const CLIENT_ID_RE = /^[a-zA-Z0-9_-]+$/;
const MAX_WORKBENCH_PER_KIND = 100;
const MAX_ACTIVITY_DATES = 400;
const MAX_CLIENT_ID_LEN = 80;
const MAX_TITLE_LEN = 240;
const MAX_PAYLOAD_LEN = 20000;
const MAX_ISO_LEN = 64;

const EXTERNAL_BROWSER_AUTH_CODES = new Set([
  'auth/popup-blocked',
  'auth/popup-closed-by-user',
  'auth/cancelled-popup-request',
  'auth/unauthorized-domain',
]);

function handleFirestoreError(error, operationType, path) {
  const currentUser = auth.currentUser;
  const errInfo = {
    error: error instanceof Error ? error.message : String(error),
    operationType,
    path: path || null,
    authInfo: {
      userId: currentUser ? currentUser.uid : null,
      email: currentUser ? currentUser.email : null,
      emailVerified: currentUser ? Boolean(currentUser.emailVerified) : false,
      isAnonymous: currentUser ? Boolean(currentUser.isAnonymous) : false,
      tenantId: currentUser ? currentUser.tenantId : null,
      providerInfo:
        currentUser && Array.isArray(currentUser.providerData)
          ? currentUser.providerData.map((provider) => ({
              providerId: provider.providerId,
              displayName: provider.displayName,
              email: provider.email,
              photoUrl: provider.photoURL,
            }))
          : [],
    },
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  return errInfo;
}

function formatUser(user) {
  if (!user) return null;
  return {
    uid: user.uid,
    displayName: user.displayName || '',
    email: user.email || '',
    photoURL: user.photoURL || '',
  };
}

function isEmbedded() {
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

function getStandaloneUrl() {
  try {
    const url = new URL(window.location.href);
    if (url.hostname === '127.0.0.1') {
      url.hostname = 'localhost';
    }
    return url.toString();
  } catch {
    return String(window.location.href || '').replace('127.0.0.1', 'localhost');
  }
}

function formatLocalDate(dateObj) {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function dateToUtcDay(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  return Math.floor(Date.UTC(y, m - 1, d) / 86400000);
}

function sanitizeStringArray(arr, maxItemLen, maxItems = 500) {
  if (!Array.isArray(arr)) return [];
  const out = [];
  const seen = new Set();
  for (const raw of arr) {
    if (typeof raw !== 'string') continue;
    const trimmed = raw.trim().slice(0, maxItemLen);
    if (!trimmed || seen.has(trimmed)) continue;
    seen.add(trimmed);
    out.push(trimmed);
    if (out.length >= maxItems) break;
  }
  return out;
}

function sanitizeActivityDates(arr) {
  if (!Array.isArray(arr)) return [];
  const seen = new Set();
  for (const raw of arr) {
    if (typeof raw !== 'string') continue;
    const val = raw.trim().slice(0, 10);
    if (DATE_RE.test(val)) {
      seen.add(val);
    }
  }
  const sorted = Array.from(seen).sort();
  return sorted.length > MAX_ACTIVITY_DATES
    ? sorted.slice(sorted.length - MAX_ACTIVITY_DATES)
    : sorted;
}

function computeStreaks(activityDates, existingLongest = 0) {
  const sorted = sanitizeActivityDates(activityDates);
  if (sorted.length === 0) {
    return {
      activityDates: [],
      streakCurrent: 0,
      streakLongest: Math.max(0, Math.floor(Number(existingLongest) || 0)),
    };
  }

  const days = sorted.map(dateToUtcDay);
  let longest = 1;
  let run = 1;
  for (let i = 1; i < days.length; i += 1) {
    if (days[i] === days[i - 1] + 1) {
      run += 1;
      if (run > longest) longest = run;
    } else if (days[i] > days[i - 1] + 1) {
      run = 1;
    }
  }

  const today = dateToUtcDay(formatLocalDate(new Date()));
  const lastDay = days[days.length - 1];
  let current = 0;
  if (lastDay === today || lastDay === today - 1) {
    current = 1;
    for (let i = days.length - 2; i >= 0; i -= 1) {
      if (days[i] === days[i + 1] - 1) {
        current += 1;
      } else {
        break;
      }
    }
  }

  return {
    activityDates: sorted,
    streakCurrent: current,
    streakLongest: Math.max(longest, current, Math.floor(Number(existingLongest) || 0)),
  };
}

function toTopicSlug(stateSnapshot) {
  if (!stateSnapshot || typeof stateSnapshot !== 'object') return 'fp';
  const raw = stateSnapshot.activeTopic;
  if (typeof raw === 'string' && VALID_TOPIC_SLUGS.has(raw)) {
    return raw;
  }
  if (raw === 'second-order') {
    return stateSnapshot.activeSoPart === 2 ? 'so2' : 'so';
  }
  if (raw === 'systems-thinking') {
    return stateSnapshot.activeSysPart === 2 ? 'sys2' : 'sys';
  }
  return stateSnapshot.activeFpPart === 2 ? 'fp2' : 'fp';
}

function fromTopicSlug(slug, localState) {
  const base = {
    activeTopic:
      localState &&
      (localState.activeTopic === 'second-order' || localState.activeTopic === 'systems-thinking')
        ? localState.activeTopic
        : 'first-principles',
    activeFpPart: localState && localState.activeFpPart === 2 ? 2 : 1,
    activeSoPart: localState && localState.activeSoPart === 2 ? 2 : 1,
    activeSysPart: localState && localState.activeSysPart === 2 ? 2 : 1,
  };
  switch (slug) {
    case 'fp':
      return { ...base, activeTopic: 'first-principles', activeFpPart: 1 };
    case 'fp2':
      return { ...base, activeTopic: 'first-principles', activeFpPart: 2 };
    case 'so':
      return { ...base, activeTopic: 'second-order', activeSoPart: 1 };
    case 'so2':
      return { ...base, activeTopic: 'second-order', activeSoPart: 2 };
    case 'sys':
      return { ...base, activeTopic: 'systems-thinking', activeSysPart: 1 };
    case 'sys2':
      return { ...base, activeTopic: 'systems-thinking', activeSysPart: 2 };
    default:
      return base;
  }
}

function toIsoString(value, fallbackIso) {
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (trimmed) {
      if (DATE_RE.test(trimmed)) {
        return `${trimmed}T00:00:00.000Z`;
      }
      const parsed = Date.parse(trimmed);
      if (!Number.isNaN(parsed)) {
        return new Date(parsed).toISOString().slice(0, MAX_ISO_LEN);
      }
    }
  }
  return (fallbackIso || new Date().toISOString()).slice(0, MAX_ISO_LEN);
}

function sanitizeClientId(rawId, fallbackPrefix = 'item') {
  const raw = String(rawId || '').trim();
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, MAX_CLIENT_ID_LEN);
  if (cleaned && CLIENT_ID_RE.test(cleaned)) {
    return cleaned;
  }
  const generated = `${fallbackPrefix}_${Date.now().toString(36)}_${Math.random()
    .toString(36)
    .slice(2, 8)}`.replace(/[^a-zA-Z0-9_-]/g, '_');
  return generated.slice(0, MAX_CLIENT_ID_LEN);
}

function extractEntryTitle(kind, entry) {
  const candidates = [
    entry && entry.title,
    entry && entry.problem,
    entry && entry.decision,
    entry && entry.move,
    entry && entry.goal,
  ];
  for (const c of candidates) {
    if (typeof c === 'string' && c.trim()) {
      return c.trim().slice(0, MAX_TITLE_LEN);
    }
  }
  return String(kind).slice(0, MAX_TITLE_LEN);
}

function encodeEntryPayload(normalizedEntry) {
  let json = JSON.stringify(normalizedEntry);
  if (json.length <= MAX_PAYLOAD_LEN) {
    return json;
  }
  // Gracefully clamp oversized string fields while keeping valid JSON
  const shrunk = {};
  for (const [k, v] of Object.entries(normalizedEntry)) {
    if (typeof v === 'string' && v.length > 1000) {
      shrunk[k] = v.slice(0, 1000);
    } else if (Array.isArray(v)) {
      shrunk[k] = v.slice(0, 20).map((item) => (typeof item === 'string' ? item.slice(0, 500) : item));
    } else {
      shrunk[k] = v;
    }
  }
  json = JSON.stringify(shrunk);
  if (json.length <= MAX_PAYLOAD_LEN) {
    return json;
  }
  return JSON.stringify({
    id: normalizedEntry.id,
    title: extractEntryTitle('entry', normalizedEntry),
    createdAt: normalizedEntry.createdAt,
    updatedAt: normalizedEntry.updatedAt,
  }).slice(0, MAX_PAYLOAD_LEN);
}

function buildProfilePayload(uid, stateSnapshot) {
  const src = stateSnapshot && typeof stateSnapshot === 'object' ? stateSnapshot : {};
  const streaks = computeStreaks(src.activityDates, src.streakLongest);
  const nowIso = new Date().toISOString();

  return {
    ownerId: String(uid).slice(0, 128),
    completedIds: sanitizeStringArray(src.completedIds, 64),
    completedFp2Ids: sanitizeStringArray(src.completedFp2Ids, 64),
    completedSecondOrderIds: sanitizeStringArray(src.completedSecondOrderIds, 64),
    completedSo2Ids: sanitizeStringArray(src.completedSo2Ids, 64),
    completedSystemsIds: sanitizeStringArray(src.completedSystemsIds, 64),
    completedSys2Ids: sanitizeStringArray(src.completedSys2Ids, 64),
    fp2UnlockedEarly: Boolean(src.fp2UnlockedEarly),
    secondOrderUnlockedEarly: Boolean(src.secondOrderUnlockedEarly),
    so2UnlockedEarly: Boolean(src.so2UnlockedEarly),
    systemsUnlockedEarly: Boolean(src.systemsUnlockedEarly),
    sys2UnlockedEarly: Boolean(src.sys2UnlockedEarly),
    savedRules: sanitizeStringArray(src.savedRules, 32),
    usedRules: sanitizeStringArray(src.usedRules, 32),
    activityDates: streaks.activityDates,
    streakCurrent: streaks.streakCurrent,
    streakLongest: streaks.streakLongest,
    activeTopic: toTopicSlug(src),
    soundOn: typeof src.soundOn === 'boolean' ? src.soundOn : true,
    updatedAt: toIsoString(src.updatedAt, nowIso),
  };
}

function buildWorkbenchPayload(uid, kind, entry) {
  if (!VALID_WORKBENCH_SET.has(kind) || !entry || typeof entry !== 'object') {
    return null;
  }
  const nowIso = new Date().toISOString();
  const clientId = sanitizeClientId(entry.clientId || entry.id, kind);
  const createdAt = toIsoString(entry.createdAt || entry.date, nowIso);
  const updatedAt = toIsoString(entry.updatedAt || entry.createdAt || entry.date, createdAt);
  const title = extractEntryTitle(kind, entry);
  const normalizedEntry = {
    ...entry,
    id: clientId,
    createdAt,
    updatedAt,
  };
  const payloadJson = encodeEntryPayload(normalizedEntry);
  const docId = `${uid}_${kind}_${clientId}`;

  return {
    docId,
    clientId,
    normalizedEntry,
    payload: {
      ownerId: String(uid).slice(0, 128),
      kind,
      clientId,
      title,
      payloadJson,
      createdAt,
      updatedAt,
    },
  };
}

function parseRemoteWorkbenchDoc(docData) {
  if (!docData || typeof docData !== 'object') return null;
  const kind = docData.kind;
  if (!VALID_WORKBENCH_SET.has(kind)) return null;
  const clientId = sanitizeClientId(docData.clientId, kind);
  let parsed = {};
  if (typeof docData.payloadJson === 'string') {
    try {
      const obj = JSON.parse(docData.payloadJson);
      if (obj && typeof obj === 'object') {
        parsed = obj;
      }
    } catch {
      parsed = {};
    }
  }
  const createdAt = toIsoString(docData.createdAt || parsed.createdAt || parsed.date);
  const updatedAt = toIsoString(docData.updatedAt || parsed.updatedAt || createdAt, createdAt);
  const entry = {
    ...parsed,
    id: clientId,
    createdAt,
    updatedAt,
  };
  return { kind, clientId, createdAt, updatedAt, entry };
}

function getEntryTimestamp(entry) {
  if (!entry || typeof entry !== 'object') return 0;
  const iso = entry.updatedAt || entry.createdAt || (DATE_RE.test(String(entry.date || '')) ? `${entry.date}T00:00:00.000Z` : '');
  const t = Date.parse(iso);
  return Number.isNaN(t) ? 0 : t;
}

function emptyWorkbenchMap() {
  const map = {};
  for (const kind of WORKBENCH_KINDS) {
    map[kind] = [];
  }
  return map;
}

function mergeWorkbenchArrays(kind, localList, remoteList, deletedKeys = null) {
  const byId = new Map();

  if (Array.isArray(remoteList)) {
    for (const item of remoteList) {
      if (!item || typeof item !== 'object') continue;
      const cid = sanitizeClientId(item.clientId || item.id, kind);
      const createdAt = toIsoString(item.createdAt || item.date);
      const updatedAt = toIsoString(item.updatedAt || createdAt, createdAt);
      const normalized = { ...item, id: cid, createdAt, updatedAt };
      const prev = byId.get(cid);
      if (!prev || getEntryTimestamp(normalized) >= getEntryTimestamp(prev)) {
        byId.set(cid, normalized);
      }
    }
  }

  if (Array.isArray(localList)) {
    for (const item of localList) {
      if (!item || typeof item !== 'object') continue;
      const cid = sanitizeClientId(item.clientId || item.id, kind);
      if (deletedKeys && deletedKeys.has(`${kind}:${cid}`)) {
        continue;
      }
      const createdAt = toIsoString(item.createdAt || item.date);
      const updatedAt = toIsoString(item.updatedAt || createdAt, createdAt);
      const normalized = { ...item, id: cid, createdAt, updatedAt };
      const prev = byId.get(cid);
      if (!prev || getEntryTimestamp(normalized) > getEntryTimestamp(prev)) {
        byId.set(cid, normalized);
      }
    }
  }

  return Array.from(byId.values())
    .sort((a, b) => getEntryTimestamp(b) - getEntryTimestamp(a))
    .slice(0, MAX_WORKBENCH_PER_KIND);
}

function mergeStates(localState, remoteProfile, remoteWorkbenches, deletedKeys = null) {
  const local = localState && typeof localState === 'object' ? localState : {};
  const remote = remoteProfile && typeof remoteProfile === 'object' ? remoteProfile : null;
  const remoteWb = remoteWorkbenches || emptyWorkbenchMap();

  const merged = { ...local };

  for (const field of COMPLETED_FIELDS) {
    const union = new Set([
      ...sanitizeStringArray(local[field], 64),
      ...(remote ? sanitizeStringArray(remote[field], 64) : []),
    ]);
    merged[field] = Array.from(union);
  }

  for (const field of UNLOCK_FIELDS) {
    merged[field] = Boolean(local[field]) || Boolean(remote && remote[field]);
  }

  merged.savedRules = Array.from(
    new Set([
      ...sanitizeStringArray(local.savedRules, 32),
      ...(remote ? sanitizeStringArray(remote.savedRules, 32) : []),
    ])
  );

  merged.usedRules = Array.from(
    new Set([
      ...sanitizeStringArray(local.usedRules, 32),
      ...(remote ? sanitizeStringArray(remote.usedRules, 32) : []),
    ])
  );

  const combinedDates = [
    ...sanitizeActivityDates(local.activityDates),
    ...(remote ? sanitizeActivityDates(remote.activityDates) : []),
  ];
  const longestSeed = Math.max(
    Number(local.streakLongest) || 0,
    Number(remote && remote.streakLongest) || 0
  );
  const streaks = computeStreaks(combinedDates, longestSeed);
  merged.activityDates = streaks.activityDates;
  merged.streakCurrent = streaks.streakCurrent;
  merged.streakLongest = streaks.streakLongest;
  merged.day = Math.max(1, streaks.streakCurrent || streaks.activityDates.length || Number(local.day) || 1);

  const localUpdated = Date.parse(local.updatedAt || '') || 0;
  const remoteUpdated = remote ? Date.parse(remote.updatedAt || '') || 0 : 0;
  if (remote && remoteUpdated > localUpdated) {
    const topicFields = fromTopicSlug(remote.activeTopic, local);
    merged.activeTopic = topicFields.activeTopic;
    merged.activeFpPart = topicFields.activeFpPart;
    merged.activeSoPart = topicFields.activeSoPart;
    merged.activeSysPart = topicFields.activeSysPart;
    if (typeof remote.soundOn === 'boolean') {
      merged.soundOn = remote.soundOn;
    }
  } else {
    merged.activeTopic =
      local.activeTopic === 'second-order' || local.activeTopic === 'systems-thinking'
        ? local.activeTopic
        : 'first-principles';
    merged.activeFpPart = local.activeFpPart === 2 ? 2 : 1;
    merged.activeSoPart = local.activeSoPart === 2 ? 2 : 1;
    merged.activeSysPart = local.activeSysPart === 2 ? 2 : 1;
    merged.soundOn = typeof local.soundOn === 'boolean' ? local.soundOn : true;
  }

  for (const kind of WORKBENCH_KINDS) {
    merged[kind] = mergeWorkbenchArrays(kind, local[kind], remoteWb[kind], deletedKeys);
  }

  merged.updatedAt = new Date(Math.max(localUpdated, remoteUpdated, Date.now())).toISOString();
  return merged;
}

// Runtime listener & sync state
let currentUser = null;
const authCallbacks = new Set();
let authUnsub = null;
let profileUnsub = null;
let workbenchUnsub = null;
let syncSessionId = 0;

function stopFirestoreListeners() {
  if (profileUnsub) {
    try {
      profileUnsub();
    } catch {
      // ignore cleanup errors
    }
    profileUnsub = null;
  }
  if (workbenchUnsub) {
    try {
      workbenchUnsub();
    } catch {
      // ignore cleanup errors
    }
    workbenchUnsub = null;
  }
}

function notifyAuthCallbacks(userObj) {
  for (const cb of authCallbacks) {
    try {
      cb(userObj);
    } catch (err) {
      console.error('Auth listener error:', err);
    }
  }
}

// Keep currentUser updated even before startSync is called
onAuthStateChanged(auth, (user) => {
  currentUser = formatUser(user);
  notifyAuthCallbacks(currentUser);
});

const GroundTruthSync = {
  isReady() {
    return true;
  },

  getUser() {
    return currentUser ? { ...currentUser } : null;
  },

  isEmbedded,

  getStandaloneUrl,

  onAuthChange(cb) {
    if (typeof cb !== 'function') return () => {};
    authCallbacks.add(cb);
    try {
      cb(currentUser ? { ...currentUser } : null);
    } catch (err) {
      console.error('Auth listener error:', err);
    }
    return () => {
      authCallbacks.delete(cb);
    };
  },

  async signIn() {
    if (window.location.hostname === '127.0.0.1') {
      const target = getStandaloneUrl();
      window.location.replace(target);
      return { ok: false, redirected: true, standaloneUrl: target };
    }

    const standaloneUrl = getStandaloneUrl();
    const provider = new GoogleAuthProvider();
    try {
      const result = await signInWithPopup(auth, provider);
      const userObj = formatUser(result.user);
      currentUser = userObj;
      return { ok: true, user: userObj };
    } catch (err) {
      const code = err && typeof err.code === 'string' ? err.code : 'auth/unknown';
      const message = err instanceof Error ? err.message : String(err);
      const needsExternalBrowser = isEmbedded() || EXTERNAL_BROWSER_AUTH_CODES.has(code);
      return {
        ok: false,
        code,
        message,
        needsExternalBrowser,
        standaloneUrl,
      };
    }
  },

  async signOut() {
    syncSessionId += 1;
    stopFirestoreListeners();
    try {
      await firebaseSignOut(auth);
      currentUser = null;
      return { ok: true };
    } catch (err) {
      console.error('Sign out error:', err);
      return { ok: false, message: err instanceof Error ? err.message : String(err) };
    }
  },

  startSync(localStateGetter, onRemoteMerge) {
    if (typeof localStateGetter !== 'function' || typeof onRemoteMerge !== 'function') {
      return () => {};
    }

    if (authUnsub) {
      try {
        authUnsub();
      } catch {
        // ignore
      }
      authUnsub = null;
    }
    stopFirestoreListeners();

    authUnsub = onAuthStateChanged(auth, async (user) => {
      const mySession = ++syncSessionId;
      stopFirestoreListeners();

      if (!user) {
        return;
      }

      const uid = user.uid;
      const profileRef = doc(db, 'studioProfiles', uid);
      const profilePath = `studioProfiles/${uid}`;
      const wbQuery = query(collection(db, 'workbenchEntries'), where('ownerId', '==', uid));

      let latestRemoteProfile = null;
      let latestRemoteWorkbenches = emptyWorkbenchMap();
      const remoteDocMap = new Map();
      const syncedKeys = new Set();

      // 1. Validate live connection & fetch remote profile from server
      try {
        const snap = await getDocFromServer(profileRef);
        if (mySession !== syncSessionId) return;
        if (snap.exists()) {
          latestRemoteProfile = snap.data();
        }
      } catch (err) {
        if (err && typeof err.message === 'string' && err.message.includes('the client is offline')) {
          console.error('Please check your Firebase configuration.');
        }
        handleFirestoreError(err, OperationType.GET, profilePath);
      }

      if (mySession !== syncSessionId) return;

      // 2. Fetch existing workbench entries
      try {
        const snap = await getDocs(wbQuery);
        if (mySession !== syncSessionId) return;
        snap.forEach((docSnap) => {
          const parsed = parseRemoteWorkbenchDoc(docSnap.data());
          if (!parsed) return;
          latestRemoteWorkbenches[parsed.kind].push(parsed.entry);
          const key = `${parsed.kind}:${parsed.clientId}`;
          syncedKeys.add(key);
          remoteDocMap.set(key, parsed);
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, 'workbenchEntries');
      }

      if (mySession !== syncSessionId) return;

      // 3. Lossless initial merge
      const localState = localStateGetter() || {};
      const merged = mergeStates(localState, latestRemoteProfile, latestRemoteWorkbenches);

      // 4. Persist merged profile + any local-only/newer workbench entries to Firestore
      const profilePayload = buildProfilePayload(uid, merged);
      try {
        await setDoc(profileRef, profilePayload);
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, profilePath);
      }

      if (mySession !== syncSessionId) return;

      const writePromises = [];
      for (const kind of WORKBENCH_KINDS) {
        const list = Array.isArray(merged[kind]) ? merged[kind] : [];
        for (const item of list) {
          const built = buildWorkbenchPayload(uid, kind, item);
          if (!built) continue;
          const key = `${kind}:${built.clientId}`;
          const existingRemote = remoteDocMap.get(key);
          const localTs = getEntryTimestamp(built.normalizedEntry);
          const remoteTs = existingRemote ? getEntryTimestamp(existingRemote.entry) : -1;
          if (!existingRemote || localTs > remoteTs) {
            const entryPath = `workbenchEntries/${built.docId}`;
            syncedKeys.add(key);
            writePromises.push(
              setDoc(doc(db, 'workbenchEntries', built.docId), built.payload).catch((err) => {
                handleFirestoreError(err, OperationType.WRITE, entryPath);
              })
            );
          }
        }
      }
      if (writePromises.length > 0) {
        await Promise.all(writePromises);
      }

      if (mySession !== syncSessionId) return;

      // 5. Push merged state to app
      try {
        onRemoteMerge(merged);
      } catch (err) {
        console.error('onRemoteMerge callback error:', err);
      }

      // 6. Attach live listeners for cross-device updates
      profileUnsub = onSnapshot(
        profileRef,
        (snap) => {
          if (mySession !== syncSessionId) return;
          if (snap.metadata && snap.metadata.hasPendingWrites) return;
          if (!snap.exists()) return;
          latestRemoteProfile = snap.data();
          const currentLocal = localStateGetter() || {};
          const nextMerged = mergeStates(currentLocal, latestRemoteProfile, latestRemoteWorkbenches);
          try {
            onRemoteMerge(nextMerged);
          } catch (err) {
            console.error('onRemoteMerge profile snapshot error:', err);
          }
        },
        (err) => {
          handleFirestoreError(err, OperationType.GET, profilePath);
        }
      );

      workbenchUnsub = onSnapshot(
        wbQuery,
        (snap) => {
          if (mySession !== syncSessionId) return;
          if (snap.metadata && snap.metadata.hasPendingWrites) return;

          const nextRemoteWb = emptyWorkbenchMap();
          const currentRemoteKeys = new Set();
          snap.forEach((docSnap) => {
            const parsed = parseRemoteWorkbenchDoc(docSnap.data());
            if (!parsed) return;
            nextRemoteWb[parsed.kind].push(parsed.entry);
            currentRemoteKeys.add(`${parsed.kind}:${parsed.clientId}`);
          });

          const deletedKeys = new Set();
          for (const key of syncedKeys) {
            if (!currentRemoteKeys.has(key)) {
              deletedKeys.add(key);
            }
          }
          for (const key of deletedKeys) {
            syncedKeys.delete(key);
          }
          for (const key of currentRemoteKeys) {
            syncedKeys.add(key);
          }

          latestRemoteWorkbenches = nextRemoteWb;
          const currentLocal = localStateGetter() || {};
          const nextMerged = mergeStates(
            currentLocal,
            latestRemoteProfile,
            latestRemoteWorkbenches,
            deletedKeys
          );
          try {
            onRemoteMerge(nextMerged);
          } catch (err) {
            console.error('onRemoteMerge workbench snapshot error:', err);
          }
        },
        (err) => {
          handleFirestoreError(err, OperationType.LIST, 'workbenchEntries');
        }
      );
    });

    return () => {
      syncSessionId += 1;
      stopFirestoreListeners();
      if (authUnsub) {
        try {
          authUnsub();
        } catch {
          // ignore
        }
        authUnsub = null;
      }
    };
  },

  async saveProfile(stateSnapshot) {
    const user = auth.currentUser;
    if (!user) return { ok: false, skipped: true };
    const profilePath = `studioProfiles/${user.uid}`;
    const payload = buildProfilePayload(user.uid, stateSnapshot);
    try {
      await setDoc(doc(db, 'studioProfiles', user.uid), payload);
      return { ok: true };
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, profilePath);
      return { ok: false, error: err instanceof Error ? err.message : String(err) };
    }
  },

  async saveWorkbenchEntry(kind, entry) {
    const user = auth.currentUser;
    if (!user) return { ok: false, skipped: true };
    const built = buildWorkbenchPayload(user.uid, kind, entry);
    if (!built) return { ok: false, error: 'Invalid workbench entry' };
    const entryPath = `workbenchEntries/${built.docId}`;
    try {
      await setDoc(doc(db, 'workbenchEntries', built.docId), built.payload);
      return { ok: true, id: built.clientId, docId: built.docId };
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, entryPath);
      return { ok: false, error: err instanceof Error ? err.message : String(err) };
    }
  },

  async deleteWorkbenchEntry(kind, clientId) {
    const user = auth.currentUser;
    if (!user) return { ok: false, skipped: true };
    if (!VALID_WORKBENCH_SET.has(kind)) return { ok: false, error: 'Invalid workbench kind' };
    const safeId = sanitizeClientId(clientId, kind);
    const docId = `${user.uid}_${kind}_${safeId}`;
    const entryPath = `workbenchEntries/${docId}`;
    try {
      await deleteDoc(doc(db, 'workbenchEntries', docId));
      return { ok: true, docId };
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, entryPath);
      return { ok: false, error: err instanceof Error ? err.message : String(err) };
    }
  },
};

if (typeof window !== 'undefined') {
  window.GroundTruthSync = GroundTruthSync;
}

export default GroundTruthSync;
