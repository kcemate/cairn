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
  'completedGameTheoryIds',
  'completedGt2Ids',
];

const UNLOCK_FIELDS = [
  'fp2UnlockedEarly',
  'secondOrderUnlockedEarly',
  'so2UnlockedEarly',
  'systemsUnlockedEarly',
  'sys2UnlockedEarly',
  'gameTheoryUnlockedEarly',
  'gt2UnlockedEarly',
];

const WORKBENCH_KINDS = [
  'savedPeels',
  'savedBreakdowns',
  'savedChains',
  'savedSo2Maps',
  'savedSystems',
  'savedSys2Blueprints',
  'savedGtPlaybooks',
  'savedGt2Mechanisms',
];

const VALID_WORKBENCH_SET = new Set(WORKBENCH_KINDS);
const VALID_TOPIC_SLUGS = new Set(['fp', 'fp2', 'so', 'so2', 'sys', 'sys2', 'gt', 'gt2']);
const DATE_RE = /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/;
const CLIENT_ID_RE = /^[a-zA-Z0-9_-]+$/;
const MAX_WORKBENCH_PER_KIND = 100;
const MAX_COMPLETED_PER_TRACK = 50;
const MAX_RULES_LIST = 200;
const MAX_ACTIVITY_DATES = 400;
const MAX_STREAK_VALUE = 10000;
const MAX_CLIENT_ID_LEN = 80;
const MAX_TITLE_LEN = 240;
const MAX_PAYLOAD_LEN = 20000;
const MAX_ISO_LEN = 64;

export const EXTERNAL_BROWSER_AUTH_CODES = new Set([
  'auth/popup-blocked',
  'auth/cancelled-popup-request',
  'auth/unauthorized-domain',
]);

function isOfflineError(err) {
  if (!err) return false;
  const code = typeof err.code === 'string' ? err.code.toLowerCase() : '';
  const msg = err instanceof Error ? err.message.toLowerCase() : String(err).toLowerCase();
  return (
    code === 'unavailable' ||
    code === 'failed-precondition' ||
    msg.includes('client is offline') ||
    msg.includes('network error') ||
    msg.includes('offline')
  );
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

export function formatLocalDate(dateObj) {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function isValidCalendarDate(dateStr) {
  if (typeof dateStr !== 'string' || !DATE_RE.test(dateStr)) return false;
  const [y, m, d] = dateStr.split('-').map(Number);
  if (m < 1 || m > 12 || d < 1 || d > 31) return false;
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

export function dateToUtcDay(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  return Math.floor(Date.UTC(y, m - 1, d) / 86400000);
}

export function clampStreakValue(val) {
  const n = Number(val);
  if (!Number.isFinite(n) || n <= 0) return 0;
  return Math.min(MAX_STREAK_VALUE, Math.floor(n));
}

export function sanitizeStringArray(arr, maxItemLen, maxItems = 200) {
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

export function sanitizeActivityDates(arr) {
  if (!Array.isArray(arr)) return [];
  const seen = new Set();
  for (const raw of arr) {
    if (typeof raw !== 'string') continue;
    const val = raw.trim().slice(0, 10);
    if (isValidCalendarDate(val)) {
      seen.add(val);
    }
  }
  const sorted = Array.from(seen).sort();
  return sorted.length > MAX_ACTIVITY_DATES
    ? sorted.slice(sorted.length - MAX_ACTIVITY_DATES)
    : sorted;
}

export function computeStreaks(activityDates, existingLongest = 0, todayKey = null) {
  const sorted = sanitizeActivityDates(activityDates);
  const safeExistingLongest = clampStreakValue(existingLongest);
  if (sorted.length === 0) {
    return {
      activityDates: [],
      streakCurrent: 0,
      streakLongest: safeExistingLongest,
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

  const resolvedToday =
    todayKey && isValidCalendarDate(todayKey) ? todayKey : formatLocalDate(new Date());
  const today = dateToUtcDay(resolvedToday);
  let anchorIdx = -1;
  for (let i = days.length - 1; i >= 0; i -= 1) {
    if (days[i] <= today + 1) {
      anchorIdx = i;
      break;
    }
  }
  let current = 0;
  if (anchorIdx >= 0 && days[anchorIdx] >= today - 1) {
    current = 1;
    for (let i = anchorIdx - 1; i >= 0; i -= 1) {
      if (days[i] === days[i + 1] - 1) {
        current += 1;
      } else {
        break;
      }
    }
  }

  const streakCurrent = clampStreakValue(current);
  const streakLongest = Math.max(clampStreakValue(longest), streakCurrent, safeExistingLongest);

  return {
    activityDates: sorted,
    streakCurrent,
    streakLongest,
  };
}

export function toTopicSlug(stateSnapshot) {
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
  if (raw === 'game-theory') {
    return stateSnapshot.activeGtPart === 2 ? 'gt2' : 'gt';
  }
  return stateSnapshot.activeFpPart === 2 ? 'fp2' : 'fp';
}

export function fromTopicSlug(slug, localState) {
  const base = {
    activeTopic:
      localState &&
      (localState.activeTopic === 'second-order' ||
        localState.activeTopic === 'systems-thinking' ||
        localState.activeTopic === 'game-theory')
        ? localState.activeTopic
        : 'first-principles',
    activeFpPart: localState && localState.activeFpPart === 2 ? 2 : 1,
    activeSoPart: localState && localState.activeSoPart === 2 ? 2 : 1,
    activeSysPart: localState && localState.activeSysPart === 2 ? 2 : 1,
    activeGtPart: localState && localState.activeGtPart === 2 ? 2 : 1,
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
    case 'gt':
      return { ...base, activeTopic: 'game-theory', activeGtPart: 1 };
    case 'gt2':
      return { ...base, activeTopic: 'game-theory', activeGtPart: 2 };
    default:
      return base;
  }
}

export function toIsoString(value, fallbackIso) {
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

export function sanitizeClientId(rawId, fallbackPrefix = 'item') {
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
    entry && entry.situation,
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

export function encodeEntryPayload(normalizedEntry) {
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

export function buildProfilePayload(uid, stateSnapshot) {
  const src = stateSnapshot && typeof stateSnapshot === 'object' ? stateSnapshot : {};
  const streaks = computeStreaks(src.activityDates, src.streakLongest);
  const nowIso = new Date().toISOString();

  return {
    ownerId: String(uid).slice(0, 128),
    completedIds: sanitizeStringArray(src.completedIds, 64, MAX_COMPLETED_PER_TRACK),
    completedFp2Ids: sanitizeStringArray(src.completedFp2Ids, 64, MAX_COMPLETED_PER_TRACK),
    completedSecondOrderIds: sanitizeStringArray(
      src.completedSecondOrderIds,
      64,
      MAX_COMPLETED_PER_TRACK
    ),
    completedSo2Ids: sanitizeStringArray(src.completedSo2Ids, 64, MAX_COMPLETED_PER_TRACK),
    completedSystemsIds: sanitizeStringArray(src.completedSystemsIds, 64, MAX_COMPLETED_PER_TRACK),
    completedSys2Ids: sanitizeStringArray(src.completedSys2Ids, 64, MAX_COMPLETED_PER_TRACK),
    completedGameTheoryIds: sanitizeStringArray(
      src.completedGameTheoryIds,
      64,
      MAX_COMPLETED_PER_TRACK
    ),
    completedGt2Ids: sanitizeStringArray(src.completedGt2Ids, 64, MAX_COMPLETED_PER_TRACK),
    fp2UnlockedEarly: Boolean(src.fp2UnlockedEarly),
    secondOrderUnlockedEarly: Boolean(src.secondOrderUnlockedEarly),
    so2UnlockedEarly: Boolean(src.so2UnlockedEarly),
    systemsUnlockedEarly: Boolean(src.systemsUnlockedEarly),
    sys2UnlockedEarly: Boolean(src.sys2UnlockedEarly),
    gameTheoryUnlockedEarly: Boolean(src.gameTheoryUnlockedEarly),
    gt2UnlockedEarly: Boolean(src.gt2UnlockedEarly),
    savedRules: sanitizeStringArray(src.savedRules, 32, MAX_RULES_LIST),
    usedRules: sanitizeStringArray(src.usedRules, 32, MAX_RULES_LIST),
    activityDates: streaks.activityDates,
    streakCurrent: streaks.streakCurrent,
    streakLongest: streaks.streakLongest,
    activeTopic: toTopicSlug(src),
    soundOn: typeof src.soundOn === 'boolean' ? src.soundOn : true,
    updatedAt: toIsoString(src.updatedAt, nowIso),
  };
}

export function buildWorkbenchPayload(uid, kind, entry) {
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

export function parseRemoteWorkbenchDoc(docData) {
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
  const iso =
    entry.updatedAt ||
    entry.createdAt ||
    (DATE_RE.test(String(entry.date || '')) ? `${entry.date}T00:00:00.000Z` : '');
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

export function mergeWorkbenchArrays(kind, localList, remoteList, deletedKeys = null) {
  const byId = new Map();

  if (Array.isArray(remoteList)) {
    for (const item of remoteList) {
      if (!item || typeof item !== 'object') continue;
      const cid = sanitizeClientId(item.clientId || item.id, kind);
      if (deletedKeys && deletedKeys.has(`${kind}:${cid}`)) {
        continue;
      }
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

export function mergeStates(
  localState,
  remoteProfile,
  remoteWorkbenches,
  deletedKeys = null,
  options = {}
) {
  const local = localState && typeof localState === 'object' ? localState : {};
  const remote = remoteProfile && typeof remoteProfile === 'object' ? remoteProfile : null;
  const remoteWb = remoteWorkbenches || emptyWorkbenchMap();
  const isLiveUpdate = Boolean(options && options.isLiveUpdate);

  const merged = { ...local };

  for (const field of COMPLETED_FIELDS) {
    const union = new Set([
      ...sanitizeStringArray(local[field], 64, MAX_COMPLETED_PER_TRACK),
      ...(remote ? sanitizeStringArray(remote[field], 64, MAX_COMPLETED_PER_TRACK) : []),
    ]);
    merged[field] = Array.from(union).slice(0, MAX_COMPLETED_PER_TRACK);
  }

  for (const field of UNLOCK_FIELDS) {
    merged[field] = Boolean(local[field]) || Boolean(remote && remote[field]);
  }

  const localUpdated = Date.parse(local.updatedAt || '') || 0;
  const remoteUpdated = remote ? Date.parse(remote.updatedAt || '') || 0 : 0;

  if (isLiveUpdate) {
    if (remote && remoteUpdated > localUpdated) {
      merged.savedRules = sanitizeStringArray(remote.savedRules, 32, MAX_RULES_LIST);
      merged.usedRules = sanitizeStringArray(remote.usedRules, 32, MAX_RULES_LIST);
    } else {
      merged.savedRules = sanitizeStringArray(local.savedRules, 32, MAX_RULES_LIST);
      merged.usedRules = sanitizeStringArray(local.usedRules, 32, MAX_RULES_LIST);
    }
    merged._authoritativeRules = true;
  } else {
    merged.savedRules = Array.from(
      new Set([
        ...sanitizeStringArray(local.savedRules, 32, MAX_RULES_LIST),
        ...(remote ? sanitizeStringArray(remote.savedRules, 32, MAX_RULES_LIST) : []),
      ])
    ).slice(0, MAX_RULES_LIST);

    merged.usedRules = Array.from(
      new Set([
        ...sanitizeStringArray(local.usedRules, 32, MAX_RULES_LIST),
        ...(remote ? sanitizeStringArray(remote.usedRules, 32, MAX_RULES_LIST) : []),
      ])
    ).slice(0, MAX_RULES_LIST);
    merged._authoritativeRules = false;
  }

  const combinedDates = [
    ...sanitizeActivityDates(local.activityDates),
    ...(remote ? sanitizeActivityDates(remote.activityDates) : []),
  ];
  const longestSeed = Math.max(
    clampStreakValue(local.streakLongest),
    clampStreakValue(remote && remote.streakLongest)
  );
  const streaks = computeStreaks(combinedDates, longestSeed);
  merged.activityDates = streaks.activityDates;
  merged.streakCurrent = streaks.streakCurrent;
  merged.streakLongest = streaks.streakLongest;
  merged.day = Math.max(
    1,
    streaks.streakCurrent || streaks.activityDates.length || Number(local.day) || 1
  );

  if (remote && remoteUpdated > localUpdated) {
    const topicFields = fromTopicSlug(remote.activeTopic, local);
    merged.activeTopic = topicFields.activeTopic;
    merged.activeFpPart = topicFields.activeFpPart;
    merged.activeSoPart = topicFields.activeSoPart;
    merged.activeSysPart = topicFields.activeSysPart;
    merged.activeGtPart = topicFields.activeGtPart;
    if (typeof remote.soundOn === 'boolean') {
      merged.soundOn = remote.soundOn;
    }
  } else {
    merged.activeTopic =
      local.activeTopic === 'second-order' ||
      local.activeTopic === 'systems-thinking' ||
      local.activeTopic === 'game-theory'
        ? local.activeTopic
        : 'first-principles';
    merged.activeFpPart = local.activeFpPart === 2 ? 2 : 1;
    merged.activeSoPart = local.activeSoPart === 2 ? 2 : 1;
    merged.activeSysPart = local.activeSysPart === 2 ? 2 : 1;
    merged.activeGtPart = local.activeGtPart === 2 ? 2 : 1;
    merged.soundOn = typeof local.soundOn === 'boolean' ? local.soundOn : true;
  }

  for (const kind of WORKBENCH_KINDS) {
    merged[kind] = mergeWorkbenchArrays(kind, local[kind], remoteWb[kind], deletedKeys);
  }

  merged.updatedAt = new Date(Math.max(localUpdated, remoteUpdated, Date.now())).toISOString();
  return merged;
}

export function createGroundTruthSync(deps) {
  const {
    auth: authInst,
    db: dbInst,
    doc: docFn,
    collection: collectionFn,
    query: queryFn,
    where: whereFn,
    getDocFromServer: getDocFromServerFn,
    getDocs: getDocsFn,
    setDoc: setDocFn,
    deleteDoc: deleteDocFn,
    onSnapshot: onSnapshotFn,
    onAuthStateChanged: onAuthStateChangedFn,
    signInWithPopup: signInWithPopupFn,
    signOut: signOutFn,
    GoogleAuthProvider: GoogleAuthProviderCtor,
    getWindow = () => (typeof window !== 'undefined' ? window : null),
  } = deps;

  function handleFirestoreError(error, operationType, path) {
    if (isOfflineError(error)) {
      return { offline: true, operationType, path: path || null };
    }
    const currentUser = authInst.currentUser;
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

  function isEmbedded() {
    const win = getWindow();
    if (!win) return false;
    try {
      return win.self !== win.top;
    } catch {
      return true;
    }
  }

  function getStandaloneUrl() {
    const win = getWindow();
    const href = win && win.location ? String(win.location.href || '') : '';
    try {
      const url = new URL(href);
      if (url.hostname === '127.0.0.1') {
        url.hostname = 'localhost';
      }
      return url.toString();
    } catch {
      return href.replace('127.0.0.1', 'localhost');
    }
  }

  // Runtime listener & sync state
  let currentUser = null;
  const authCallbacks = new Set();
  let authUnsub = null;
  let profileUnsub = null;
  let workbenchUnsub = null;
  let syncSessionId = 0;

  // Session-scoped remote cache & pending delete tracking (prevents delete resurrection)
  let activePendingDeletedKeys = new Set();
  let activeRemoteWorkbenches = emptyWorkbenchMap();
  let activeSyncedKeys = new Set();

  function resetActiveSessionCaches() {
    activePendingDeletedKeys = new Set();
    activeRemoteWorkbenches = emptyWorkbenchMap();
    activeSyncedKeys = new Set();
  }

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

  onAuthStateChangedFn(authInst, (user) => {
    currentUser = formatUser(user);
    notifyAuthCallbacks(currentUser);
  });

  return {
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
      const win = getWindow();
      if (win && win.location && win.location.hostname === '127.0.0.1') {
        const target = getStandaloneUrl();
        win.location.replace(target);
        return { ok: false, redirected: true, standaloneUrl: target };
      }

      const standaloneUrl = getStandaloneUrl();
      const provider = new GoogleAuthProviderCtor();
      try {
        const result = await signInWithPopupFn(authInst, provider);
        const userObj = formatUser(result.user);
        currentUser = userObj;
        return { ok: true, user: userObj };
      } catch (err) {
        const code = err && typeof err.code === 'string' ? err.code : 'auth/unknown';
        const message = err instanceof Error ? err.message : String(err);
        const embedded = isEmbedded();
        const needsExternalBrowser = embedded || EXTERNAL_BROWSER_AUTH_CODES.has(code);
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
      resetActiveSessionCaches();
      try {
        await signOutFn(authInst);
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

      authUnsub = onAuthStateChangedFn(authInst, async (user) => {
        const mySession = ++syncSessionId;
        stopFirestoreListeners();
        resetActiveSessionCaches();

        if (!user) {
          return;
        }

        const uid = user.uid;
        const profileRef = docFn(dbInst, 'studioProfiles', uid);
        const profilePath = `studioProfiles/${uid}`;
        const wbQuery = queryFn(collectionFn(dbInst, 'workbenchEntries'), whereFn('ownerId', '==', uid));

        let latestRemoteProfile = null;
        let profileFetchedOk = false;
        let wbFetchedOk = false;
        const remoteDocMap = new Map();
        const sessionRemoteWb = activeRemoteWorkbenches;
        const sessionSyncedKeys = activeSyncedKeys;
        const sessionPendingDeletes = activePendingDeletedKeys;

        // 1. Validate live connection & fetch remote profile from server
        try {
          const snap = await getDocFromServerFn(profileRef);
          if (mySession !== syncSessionId) return;
          profileFetchedOk = true;
          if (snap.exists()) {
            latestRemoteProfile = snap.data();
          }
        } catch (err) {
          handleFirestoreError(err, OperationType.GET, profilePath);
        }

        if (mySession !== syncSessionId) return;

        // 2. Fetch existing workbench entries
        try {
          const snap = await getDocsFn(wbQuery);
          if (mySession !== syncSessionId) return;
          wbFetchedOk = true;
          snap.forEach((docSnap) => {
            const parsed = parseRemoteWorkbenchDoc(docSnap.data());
            if (!parsed) return;
            const key = `${parsed.kind}:${parsed.clientId}`;
            if (sessionPendingDeletes.has(key)) return;
            sessionRemoteWb[parsed.kind].push(parsed.entry);
            sessionSyncedKeys.add(key);
            remoteDocMap.set(key, parsed);
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.LIST, 'workbenchEntries');
        }

        if (mySession !== syncSessionId) return;

        // 3 & 4. Only run initial lossless merge + cloud writeback if server reads succeeded.
        // Never overwrite cloud profile data when offline/initial read fails.
        if (profileFetchedOk && wbFetchedOk) {
          const localState = localStateGetter() || {};
          const merged = mergeStates(
            localState,
            latestRemoteProfile,
            sessionRemoteWb,
            sessionPendingDeletes,
            { isLiveUpdate: false }
          );

          const profilePayload = buildProfilePayload(uid, merged);
          try {
            await setDocFn(profileRef, profilePayload);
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
              if (sessionPendingDeletes.has(key)) continue;
              const existingRemote = remoteDocMap.get(key);
              const localTs = getEntryTimestamp(built.normalizedEntry);
              const remoteTs = existingRemote ? getEntryTimestamp(existingRemote.entry) : -1;
              if (!existingRemote || localTs > remoteTs) {
                const entryPath = `workbenchEntries/${built.docId}`;
                sessionSyncedKeys.add(key);
                writePromises.push(
                  setDocFn(docFn(dbInst, 'workbenchEntries', built.docId), built.payload).catch(
                    (err) => {
                      handleFirestoreError(err, OperationType.WRITE, entryPath);
                    }
                  )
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
        }

        // 6. Attach live listeners for cross-device updates (even if initial fetch failed offline)
        profileUnsub = onSnapshotFn(
          profileRef,
          (snap) => {
            if (mySession !== syncSessionId) return;
            if (snap.metadata && snap.metadata.hasPendingWrites) return;
            if (!snap.exists()) return;
            latestRemoteProfile = snap.data();
            const currentLocal = localStateGetter() || {};
            const nextMerged = mergeStates(
              currentLocal,
              latestRemoteProfile,
              activeRemoteWorkbenches,
              activePendingDeletedKeys,
              { isLiveUpdate: true }
            );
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

        workbenchUnsub = onSnapshotFn(
          wbQuery,
          (snap) => {
            if (mySession !== syncSessionId) return;
            if (snap.metadata && snap.metadata.hasPendingWrites) return;

            const nextRemoteWb = emptyWorkbenchMap();
            const currentRemoteKeys = new Set();
            snap.forEach((docSnap) => {
              const parsed = parseRemoteWorkbenchDoc(docSnap.data());
              if (!parsed) return;
              const key = `${parsed.kind}:${parsed.clientId}`;
              if (activePendingDeletedKeys.has(key)) return;
              nextRemoteWb[parsed.kind].push(parsed.entry);
              currentRemoteKeys.add(key);
            });

            const deletedKeys = new Set(activePendingDeletedKeys);
            for (const key of activeSyncedKeys) {
              if (!currentRemoteKeys.has(key)) {
                deletedKeys.add(key);
              }
            }
            for (const key of deletedKeys) {
              activeSyncedKeys.delete(key);
            }
            for (const key of Array.from(activePendingDeletedKeys)) {
              if (!currentRemoteKeys.has(key)) {
                activePendingDeletedKeys.delete(key);
              }
            }
            for (const key of currentRemoteKeys) {
              activeSyncedKeys.add(key);
            }

            activeRemoteWorkbenches = nextRemoteWb;
            const currentLocal = localStateGetter() || {};
            const nextMerged = mergeStates(
              currentLocal,
              latestRemoteProfile,
              activeRemoteWorkbenches,
              deletedKeys,
              { isLiveUpdate: true }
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
        resetActiveSessionCaches();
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
      const user = authInst.currentUser;
      if (!user) return { ok: false, skipped: true };
      const profilePath = `studioProfiles/${user.uid}`;
      const payload = buildProfilePayload(user.uid, stateSnapshot);
      try {
        await setDocFn(docFn(dbInst, 'studioProfiles', user.uid), payload);
        return { ok: true };
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, profilePath);
        return { ok: false, error: err instanceof Error ? err.message : String(err) };
      }
    },

    async saveWorkbenchEntry(kind, entry) {
      const user = authInst.currentUser;
      if (!user) return { ok: false, skipped: true };
      const built = buildWorkbenchPayload(user.uid, kind, entry);
      if (!built) return { ok: false, error: 'Invalid workbench entry' };
      const key = `${kind}:${built.clientId}`;
      activePendingDeletedKeys.delete(key);
      const entryPath = `workbenchEntries/${built.docId}`;
      try {
        await setDocFn(docFn(dbInst, 'workbenchEntries', built.docId), built.payload);
        return { ok: true, id: built.clientId, docId: built.docId };
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, entryPath);
        return { ok: false, error: err instanceof Error ? err.message : String(err) };
      }
    },

    async deleteWorkbenchEntry(kind, clientId) {
      const user = authInst.currentUser;
      if (!user) return { ok: false, skipped: true };
      if (!VALID_WORKBENCH_SET.has(kind)) return { ok: false, error: 'Invalid workbench kind' };
      const safeId = sanitizeClientId(clientId, kind);
      const key = `${kind}:${safeId}`;
      activePendingDeletedKeys.add(key);
      activeSyncedKeys.delete(key);
      if (Array.isArray(activeRemoteWorkbenches[kind])) {
        activeRemoteWorkbenches[kind] = activeRemoteWorkbenches[kind].filter(
          (item) => sanitizeClientId(item && (item.clientId || item.id), kind) !== safeId
        );
      }
      const docId = `${user.uid}_${kind}_${safeId}`;
      const entryPath = `workbenchEntries/${docId}`;
      try {
        await deleteDocFn(docFn(dbInst, 'workbenchEntries', docId));
        return { ok: true, docId };
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, entryPath);
        return { ok: false, error: err instanceof Error ? err.message : String(err) };
      }
    },
  };
}

let GroundTruthSync = null;
if (typeof window !== 'undefined') {
  try {
    const app = initializeApp(firebaseConfig);
    const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
    const auth = getAuth(app);
    GroundTruthSync = createGroundTruthSync({
      auth,
      db,
      doc,
      collection,
      query,
      where,
      getDocFromServer,
      getDocs,
      setDoc,
      deleteDoc,
      onSnapshot,
      onAuthStateChanged,
      signInWithPopup,
      signOut: firebaseSignOut,
      GoogleAuthProvider,
    });
    window.GroundTruthSync = GroundTruthSync;
  } catch (err) {
    console.error('GroundTruthSync initialization skipped:', err);
  }
}

export default GroundTruthSync;
