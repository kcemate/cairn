import { initializeApp } from 'firebase/app';
import {
  initializeAuth,
  indexedDBLocalPersistence,
  browserLocalPersistence,
  browserPopupRedirectResolver,
  GoogleAuthProvider,
  signInWithPopup,
  reauthenticateWithPopup,
  deleteUser,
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
  writeBatch,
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
const SLOT_ID_RE = /^s[0-9]{2}$/;
const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const MAX_WORKBENCH_PER_KIND = 100;
const MAX_COMPLETED_PER_TRACK = 50;
const MAX_RULES_LIST = 200;
const MAX_ACTIVITY_DATES = 400;
const MAX_STREAK_VALUE = 10000;
const MAX_CLIENT_ID_LEN = 80;
const MAX_TITLE_LEN = 240;
const MAX_PAYLOAD_LEN = 20000;
const MAX_ISO_LEN = 30;
const META_STORAGE_KEY = 'gt-v4-sunlit-meta';
const AUTH_HINT_KEY = 'gt-v4-sunlit-auth-hint';
const MAX_BATCH_OPS = 400;

export const EXTERNAL_BROWSER_AUTH_CODES = new Set(['auth/popup-blocked']);

function isOfflineError(err) {
  if (!err) return false;
  const code = typeof err.code === 'string' ? err.code.toLowerCase() : '';
  const msg = err instanceof Error ? err.message.toLowerCase() : String(err).toLowerCase();
  return (
    code === 'unavailable' ||
    code === 'failed-precondition' ||
    code === 'auth/network-request-failed' ||
    msg.includes('client is offline') ||
    msg.includes('network error') ||
    msg.includes('offline')
  );
}

function safeReadMeta(win) {
  try {
    if (!win || !win.localStorage) return {};
    const raw = win.localStorage.getItem(META_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

function safeWriteMeta(win, patch) {
  try {
    if (!win || !win.localStorage) return;
    const prev = safeReadMeta(win);
    const next = { ...prev, ...patch };
    win.localStorage.setItem(META_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore storage quota/security errors on metadata
  }
}

function safeSetAuthHint(win, active) {
  try {
    if (!win || !win.localStorage) return;
    if (active) {
      win.localStorage.setItem(AUTH_HINT_KEY, '1');
    } else {
      win.localStorage.removeItem(AUTH_HINT_KEY);
    }
  } catch {
    // ignore storage errors
  }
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

export function isValidSlotId(id) {
  return typeof id === 'string' && SLOT_ID_RE.test(id);
}

export function toSlotId(rawId) {
  const s = String(rawId || '').trim();
  if (SLOT_ID_RE.test(s)) return s;
  let hash = 2166136261;
  for (let i = 0; i < s.length; i += 1) {
    hash ^= s.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const slot = (hash >>> 0) % MAX_WORKBENCH_PER_KIND;
  return `s${String(slot).padStart(2, '0')}`;
}

export function allocateSlotId(existingList = []) {
  const used = new Set();
  if (Array.isArray(existingList)) {
    for (const item of existingList) {
      const candidate = item && (item.clientId || item.id);
      if (isValidSlotId(candidate)) {
        used.add(candidate);
      }
    }
  }
  for (let i = 0; i < MAX_WORKBENCH_PER_KIND; i += 1) {
    const slot = `s${String(i).padStart(2, '0')}`;
    if (!used.has(slot)) return slot;
  }
  // All 100 slots full: recycle the oldest entry's slot
  if (Array.isArray(existingList) && existingList.length > 0) {
    const oldest = existingList[existingList.length - 1];
    const oldId = oldest && (oldest.clientId || oldest.id);
    if (isValidSlotId(oldId)) return oldId;
  }
  return 's00';
}

export function sanitizeClientId(rawId, fallbackPrefix = 'item') {
  const raw = String(rawId || '').trim();
  if (SLOT_ID_RE.test(raw)) return raw;
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, MAX_CLIENT_ID_LEN);
  if (cleaned && CLIENT_ID_RE.test(cleaned)) {
    return cleaned;
  }
  const generated = `${fallbackPrefix}_${Date.now().toString(36)}_${Math.random()
    .toString(36)
    .slice(2, 8)}`.replace(/[^a-zA-Z0-9_-]/g, '_');
  return generated.slice(0, MAX_CLIENT_ID_LEN);
}

function sanitizePlainValue(val, depth = 0, maxStr = 1000) {
  if (val === null || val === undefined) return '';
  if (typeof val === 'string') return val.slice(0, maxStr);
  if (typeof val === 'boolean') return val;
  if (typeof val === 'number') return Number.isFinite(val) ? val : 0;
  if (depth >= 2) return '';
  if (Array.isArray(val)) {
    return val.slice(0, 24).map((item) => {
      if (typeof item === 'string') return item.slice(0, 500);
      if (item && typeof item === 'object' && !Array.isArray(item)) {
        const cleanObj = Object.create(null);
        for (const [k, v] of Object.entries(item)) {
          if (FORBIDDEN_KEYS.has(k)) continue;
          if (typeof v === 'string') cleanObj[k] = v.slice(0, 500);
          else if (typeof v === 'boolean') cleanObj[k] = v;
          else if (typeof v === 'number' && Number.isFinite(v)) cleanObj[k] = v;
        }
        return { ...cleanObj };
      }
      return '';
    });
  }
  return '';
}

function sanitizeWorkbenchObject(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const clean = Object.create(null);
  for (const [k, v] of Object.entries(raw)) {
    if (FORBIDDEN_KEYS.has(k)) continue;
    if (k === 'beliefs') {
      if (Array.isArray(v)) {
        clean.beliefs = v
          .filter((b) => b && typeof b === 'object' && !Array.isArray(b))
          .slice(0, 20)
          .map((b) => ({
            tag: typeof b.tag === 'string' ? b.tag.slice(0, 40) : 'habit',
            text: typeof b.text === 'string' ? b.text.slice(0, 500) : '',
          }));
      } else {
        clean.beliefs = [];
      }
      continue;
    }
    clean[k] = sanitizePlainValue(v, 0, 2000);
  }
  return { ...clean };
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
  const safeBase = sanitizeWorkbenchObject(normalizedEntry);
  let json = JSON.stringify(safeBase);
  if (json.length <= MAX_PAYLOAD_LEN) {
    return json;
  }
  // Gracefully clamp oversized strings & nested object arrays using prototype-free container
  const shrunk = Object.create(null);
  for (const [k, v] of Object.entries(safeBase)) {
    if (FORBIDDEN_KEYS.has(k)) continue;
    if (typeof v === 'string' && v.length > 800) {
      shrunk[k] = v.slice(0, 800);
    } else if (Array.isArray(v)) {
      shrunk[k] = v.slice(0, 20).map((item) => {
        if (typeof item === 'string') return item.slice(0, 350);
        if (item && typeof item === 'object' && !Array.isArray(item)) {
          const nested = Object.create(null);
          for (const [nk, nv] of Object.entries(item)) {
            if (FORBIDDEN_KEYS.has(nk)) continue;
            nested[nk] = typeof nv === 'string' ? nv.slice(0, 350) : nv;
          }
          return { ...nested };
        }
        return item;
      });
    } else {
      shrunk[k] = v;
    }
  }
  json = JSON.stringify(shrunk);
  if (json.length <= MAX_PAYLOAD_LEN) {
    return json;
  }
  return JSON.stringify({
    id: safeBase.id,
    title: extractEntryTitle('entry', safeBase),
    createdAt: safeBase.createdAt,
    updatedAt: safeBase.updatedAt,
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
  if (!VALID_WORKBENCH_SET.has(kind) || !entry || typeof entry !== 'object' || Array.isArray(entry)) {
    return null;
  }
  const nowIso = new Date().toISOString();
  const rawId = sanitizeClientId(entry.clientId || entry.id, kind);
  const clientId = toSlotId(rawId);
  const createdAt = toIsoString(entry.createdAt || entry.date, nowIso);
  const updatedAt = toIsoString(entry.updatedAt || entry.createdAt || entry.date, createdAt);
  const cleanEntry = sanitizeWorkbenchObject(entry);
  const title = extractEntryTitle(kind, cleanEntry);
  const normalizedEntry = {
    ...cleanEntry,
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

export function parseRemoteWorkbenchDoc(docData, rawDocId = null) {
  if (!docData || typeof docData !== 'object' || Array.isArray(docData)) return null;
  const kind = docData.kind;
  if (!VALID_WORKBENCH_SET.has(kind)) return null;
  const rawClientId = sanitizeClientId(docData.clientId, kind);
  let parsed = {};
  if (typeof docData.payloadJson === 'string') {
    try {
      const obj = JSON.parse(docData.payloadJson);
      if (obj && typeof obj === 'object' && !Array.isArray(obj)) {
        parsed = sanitizeWorkbenchObject(obj);
      }
    } catch {
      parsed = {};
    }
  }
  const createdAt = toIsoString(docData.createdAt || parsed.createdAt || parsed.date);
  const updatedAt = toIsoString(docData.updatedAt || parsed.updatedAt || createdAt, createdAt);
  const entry = {
    ...parsed,
    id: rawClientId,
    createdAt,
    updatedAt,
  };
  return {
    kind,
    clientId: rawClientId,
    isLegacyId: !isValidSlotId(rawClientId),
    rawDocId: rawDocId || null,
    createdAt,
    updatedAt,
    entry,
  };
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
      if (!item || typeof item !== 'object' || Array.isArray(item)) continue;
      const cid = sanitizeClientId(item.clientId || item.id, kind);
      if (deletedKeys && deletedKeys.has(`${kind}:${cid}`)) {
        continue;
      }
      const createdAt = toIsoString(item.createdAt || item.date);
      const updatedAt = toIsoString(item.updatedAt || createdAt, createdAt);
      const normalized = { ...sanitizeWorkbenchObject(item), id: cid, createdAt, updatedAt };
      const prev = byId.get(cid);
      if (!prev || getEntryTimestamp(normalized) >= getEntryTimestamp(prev)) {
        byId.set(cid, normalized);
      }
    }
  }

  if (Array.isArray(localList)) {
    for (const item of localList) {
      if (!item || typeof item !== 'object' || Array.isArray(item)) continue;
      const cid = sanitizeClientId(item.clientId || item.id, kind);
      if (deletedKeys && deletedKeys.has(`${kind}:${cid}`)) {
        continue;
      }
      const createdAt = toIsoString(item.createdAt || item.date);
      const updatedAt = toIsoString(item.updatedAt || createdAt, createdAt);
      const normalized = { ...sanitizeWorkbenchObject(item), id: cid, createdAt, updatedAt };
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

/**
 * Assign bounded slot IDs (s00..s99) to any entries still carrying legacy IDs
 * without colliding with already-slotted entries.
 */
export function assignSlotsToList(list) {
  if (!Array.isArray(list)) return [];
  const used = new Set();
  for (const item of list) {
    if (item && isValidSlotId(item.id)) {
      used.add(item.id);
    }
  }
  const nextFreeSlot = () => {
    for (let i = 0; i < MAX_WORKBENCH_PER_KIND; i += 1) {
      const slot = `s${String(i).padStart(2, '0')}`;
      if (!used.has(slot)) {
        used.add(slot);
        return slot;
      }
    }
    return null;
  };
  const out = [];
  for (const item of list) {
    if (!item || typeof item !== 'object') continue;
    if (isValidSlotId(item.id)) {
      out.push(item);
    } else {
      const slot = nextFreeSlot();
      if (!slot) break;
      out.push({ ...item, id: slot });
    }
  }
  return out.slice(0, MAX_WORKBENCH_PER_KIND);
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

  // On live updates where remote is authoritative, preserve remote.updatedAt to avoid fast-clock LWW drift (CRN-32)
  if (isLiveUpdate && remote && remoteUpdated > localUpdated) {
    merged.updatedAt = new Date(remoteUpdated).toISOString();
  } else {
    merged.updatedAt = new Date(Math.max(localUpdated, remoteUpdated, Date.now())).toISOString();
  }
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
    writeBatch: writeBatchFn = null,
    onSnapshot: onSnapshotFn,
    onAuthStateChanged: onAuthStateChangedFn,
    signInWithPopup: signInWithPopupFn,
    reauthenticateWithPopup: reauthenticateWithPopupFn = null,
    deleteUser: deleteUserFn = null,
    popupRedirectResolver = null,
    signOut: signOutFn,
    GoogleAuthProvider: GoogleAuthProviderCtor,
    getWindow = () => (typeof window !== 'undefined' ? window : null),
  } = deps;

  let syncStatus = 'idle'; // 'idle' | 'syncing' | 'synced' | 'offline' | 'error'
  const syncStatusCallbacks = new Set();

  function setSyncStatus(next) {
    if (syncStatus === next) return;
    syncStatus = next;
    for (const cb of syncStatusCallbacks) {
      try {
        cb(syncStatus);
      } catch {
        // ignore listener errors
      }
    }
  }

  // CRN-09: Strictly PII-free diagnostic error handling (never logs uid, email, displayName, photoUrl, providerData)
  function handleFirestoreError(error, operationType, collectionName) {
    const code = error && typeof error.code === 'string' ? error.code : 'unknown';
    const offline = isOfflineError(error);
    setSyncStatus(offline ? 'offline' : 'error');
    if (offline) {
      return { offline: true, code, operationType, collection: collectionName || null };
    }
    const errInfo = {
      code,
      operationType,
      collection: collectionName || null,
      signedIn: Boolean(authInst && authInst.currentUser),
    };
    console.error('Sync Error:', JSON.stringify(errInfo));
    return errInfo;
  }

  function isEmbedded() {
    const win = getWindow();
    if (!win) return false;
    try {
      if (win.self !== win.top) return true;
      const ua = win.navigator && typeof win.navigator.userAgent === 'string' ? win.navigator.userAgent : '';
      if (/FBAN|FBAV|Instagram|Line\/|MicroMessenger|; wv\)/i.test(ua)) return true;
      return false;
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
  let onlineCleanup = null;
  let syncSessionId = 0;
  let initialSyncHydrated = false;
  let syncBound = false;

  // Session-scoped remote cache & pending delete tracking (prevents delete resurrection)
  let activePendingDeletedKeys = new Set();
  let activeRemoteWorkbenches = emptyWorkbenchMap();
  let activeSyncedKeys = new Set();

  function resetActiveSessionCaches() {
    activePendingDeletedKeys = new Set();
    activeRemoteWorkbenches = emptyWorkbenchMap();
    activeSyncedKeys = new Set();
    initialSyncHydrated = false;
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
    if (onlineCleanup) {
      try {
        onlineCleanup();
      } catch {
        // ignore
      }
      onlineCleanup = null;
    }
  }

  async function commitBatchedOps(ops) {
    if (!ops.length) return true;
    if (typeof writeBatchFn === 'function') {
      for (let i = 0; i < ops.length; i += MAX_BATCH_OPS) {
        const chunk = ops.slice(i, i + MAX_BATCH_OPS);
        const batch = writeBatchFn(dbInst);
        for (const op of chunk) {
          if (op.type === 'set') batch.set(op.ref, op.data);
          else if (op.type === 'delete') batch.delete(op.ref);
        }
        await batch.commit();
      }
      return true;
    }
    // Fallback when unit-test double does not provide writeBatch
    for (const op of ops) {
      if (op.type === 'set') await setDocFn(op.ref, op.data);
      else if (op.type === 'delete') await deleteDocFn(op.ref);
    }
    return true;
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
    const win = getWindow();
    safeSetAuthHint(win, Boolean(currentUser));
    if (!currentUser) {
      setSyncStatus('idle');
    }
    notifyAuthCallbacks(currentUser);
  });

  const api = {
    isReady() {
      return true;
    },

    getUser() {
      return currentUser ? { ...currentUser } : null;
    },

    getSyncStatus() {
      return syncStatus;
    },

    isHydrated() {
      return initialSyncHydrated;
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

    onSyncStatusChange(cb) {
      if (typeof cb !== 'function') return () => {};
      syncStatusCallbacks.add(cb);
      try {
        cb(syncStatus);
      } catch {
        // ignore
      }
      return () => {
        syncStatusCallbacks.delete(cb);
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
        const result = popupRedirectResolver
          ? await signInWithPopupFn(authInst, provider, popupRedirectResolver)
          : await signInWithPopupFn(authInst, provider);
        const userObj = formatUser(result.user);
        currentUser = userObj;
        safeSetAuthHint(win, true);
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
      const win = getWindow();
      try {
        await signOutFn(authInst);
      } catch (err) {
        console.error('Sign out error:', err && err.code ? err.code : 'unknown');
        return { ok: false, code: err && err.code ? err.code : 'auth/signout-failed' };
      }
      syncSessionId += 1;
      stopFirestoreListeners();
      resetActiveSessionCaches();
      currentUser = null;
      safeSetAuthHint(win, false);
      safeWriteMeta(win, { lastSyncedUid: null });
      setSyncStatus('idle');
      return { ok: true };
    },

    async deleteAccountAndCloudData() {
      const user = authInst && authInst.currentUser;
      if (!user) return { ok: false, code: 'auth/no-current-user' };
      const uid = user.uid;
      const win = getWindow();

      // Pause listeners first so deletions do not trigger live re-merges
      syncSessionId += 1;
      stopFirestoreListeners();
      setSyncStatus('syncing');

      try {
        const wbQuery = queryFn(
          collectionFn(dbInst, 'workbenchEntries'),
          whereFn('ownerId', '==', uid)
        );
        const snap = await getDocsFn(wbQuery);
        const deleteOps = [];
        snap.forEach((docSnap) => {
          const ref = docSnap && docSnap.ref
            ? docSnap.ref
            : docFn(dbInst, 'workbenchEntries', docSnap.id);
          deleteOps.push({ type: 'delete', ref });
        });
        deleteOps.push({ type: 'delete', ref: docFn(dbInst, 'studioProfiles', uid) });
        await commitBatchedOps(deleteOps);
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, 'accountCleanup');
        return {
          ok: false,
          code: err && typeof err.code === 'string' ? err.code : 'delete-data-failed',
        };
      }

      // Delete the Auth account (with single reauth retry if session is stale)
      if (typeof deleteUserFn === 'function') {
        try {
          await deleteUserFn(user);
        } catch (err) {
          const code = err && typeof err.code === 'string' ? err.code : 'auth/delete-failed';
          if (code === 'auth/requires-recent-login' && typeof reauthenticateWithPopupFn === 'function') {
            try {
              const provider = new GoogleAuthProviderCtor();
              if (popupRedirectResolver) {
                await reauthenticateWithPopupFn(user, provider, popupRedirectResolver);
              } else {
                await reauthenticateWithPopupFn(user, provider);
              }
              await deleteUserFn(user);
            } catch (reauthErr) {
              setSyncStatus('error');
              return {
                ok: false,
                code:
                  reauthErr && typeof reauthErr.code === 'string'
                    ? reauthErr.code
                    : 'auth/reauth-failed',
              };
            }
          } else {
            setSyncStatus('error');
            return { ok: false, code };
          }
        }
      }

      resetActiveSessionCaches();
      currentUser = null;
      safeSetAuthHint(win, false);
      safeWriteMeta(win, { lastSyncedUid: null });
      setSyncStatus('idle');
      return { ok: true };
    },

    startSync(localStateGetter, onRemoteMerge) {
      if (typeof localStateGetter !== 'function' || typeof onRemoteMerge !== 'function') {
        return () => {};
      }
      if (syncBound && authUnsub) {
        // Prevent third-party rebinding hijack once app.js has attached (CRN-33)
        return () => {};
      }
      syncBound = true;

      stopFirestoreListeners();

      const runUserSync = async (user) => {
        const mySession = ++syncSessionId;
        stopFirestoreListeners();
        resetActiveSessionCaches();

        if (!user) {
          setSyncStatus('idle');
          return;
        }

        const win = getWindow();
        const uid = user.uid;
        setSyncStatus('syncing');

        const profileRef = docFn(dbInst, 'studioProfiles', uid);
        const wbQuery = queryFn(collectionFn(dbInst, 'workbenchEntries'), whereFn('ownerId', '==', uid));

        let latestRemoteProfile = null;
        let profileFetchedOk = false;
        let wbFetchedOk = false;
        const remoteDocMap = new Map();
        const legacyDocsToDelete = [];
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
          handleFirestoreError(err, OperationType.GET, 'studioProfiles');
        }

        if (mySession !== syncSessionId) return;

        // 2. Fetch existing workbench entries
        try {
          const snap = await getDocsFn(wbQuery);
          if (mySession !== syncSessionId) return;
          wbFetchedOk = true;
          snap.forEach((docSnap) => {
            const parsed = parseRemoteWorkbenchDoc(docSnap.data(), docSnap.id);
            if (!parsed) return;
            const key = `${parsed.kind}:${parsed.clientId}`;
            if (sessionPendingDeletes.has(key)) return;
            sessionRemoteWb[parsed.kind].push(parsed.entry);
            sessionSyncedKeys.add(key);
            remoteDocMap.set(key, parsed);
            if (parsed.isLegacyId) {
              const oldDocId = parsed.rawDocId || `${uid}_${parsed.kind}_${parsed.clientId}`;
              legacyDocsToDelete.push(docFn(dbInst, 'workbenchEntries', oldDocId));
            }
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.LIST, 'workbenchEntries');
        }

        if (mySession !== syncSessionId) return;

        // 3 & 4. Only run initial lossless merge + cloud writeback if server reads succeeded.
        // Never overwrite cloud profile data when offline/initial read fails (CRN-08).
        if (profileFetchedOk && wbFetchedOk) {
          // CRN-01 defense-in-depth: if localStorage belongs to a DIFFERENT signed-in account,
          // NEVER merge User A's local state into User B — replace strictly with User B's remote state!
          const meta = safeReadMeta(win);
          const foreignLocalOwner = Boolean(meta.lastSyncedUid && meta.lastSyncedUid !== uid);
          const localState = foreignLocalOwner ? {} : localStateGetter() || {};

          const merged = mergeStates(
            localState,
            latestRemoteProfile,
            sessionRemoteWb,
            sessionPendingDeletes,
            { isLiveUpdate: false }
          );

          // Normalize all workbench arrays into bounded s00..s99 slots (CRN-05)
          for (const kind of WORKBENCH_KINDS) {
            merged[kind] = assignSlotsToList(merged[kind]);
          }

          let writeFailed = false;
          const profilePayload = buildProfilePayload(uid, merged);
          try {
            await setDocFn(profileRef, profilePayload);
          } catch (err) {
            writeFailed = true;
            handleFirestoreError(err, OperationType.WRITE, 'studioProfiles');
          }

          if (mySession !== syncSessionId) return;

          const batchOps = [];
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
              if (!existingRemote || existingRemote.isLegacyId || localTs > remoteTs) {
                sessionSyncedKeys.add(key);
                batchOps.push({
                  type: 'set',
                  ref: docFn(dbInst, 'workbenchEntries', built.docId),
                  data: built.payload,
                });
              }
            }
          }
          for (const legacyRef of legacyDocsToDelete) {
            batchOps.push({ type: 'delete', ref: legacyRef });
          }

          if (batchOps.length > 0) {
            try {
              await commitBatchedOps(batchOps);
            } catch (err) {
              writeFailed = true;
              handleFirestoreError(err, OperationType.WRITE, 'workbenchEntries');
            }
          }

          if (mySession !== syncSessionId) return;

          initialSyncHydrated = true;
          safeWriteMeta(win, { lastSyncedUid: uid });
          setSyncStatus(writeFailed ? 'error' : 'synced');

          // 5. Push merged state to app
          try {
            onRemoteMerge(merged);
          } catch (err) {
            console.error('onRemoteMerge callback error:', err);
          }
        } else if (win && typeof win.addEventListener === 'function') {
          // Retry full hydration cleanly once connectivity returns (CRN-08)
          const onOnline = () => {
            if (mySession === syncSessionId && authInst.currentUser && !initialSyncHydrated) {
              runUserSync(authInst.currentUser);
            }
          };
          win.addEventListener('online', onOnline);
          onlineCleanup = () => win.removeEventListener('online', onOnline);
        }

        // 6. Attach live listeners for cross-device updates (even if initial fetch failed offline)
        profileUnsub = onSnapshotFn(
          profileRef,
          (snap) => {
            if (mySession !== syncSessionId) return;
            if (snap.metadata && snap.metadata.hasPendingWrites) return;
            if (!snap.exists()) return;
            const fromCache = Boolean(snap.metadata && snap.metadata.fromCache);
            if (!fromCache) {
              initialSyncHydrated = true;
              setSyncStatus('synced');
            }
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
            handleFirestoreError(err, OperationType.GET, 'studioProfiles');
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
              const parsed = parseRemoteWorkbenchDoc(docSnap.data(), docSnap.id);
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
      };

      authUnsub = onAuthStateChangedFn(authInst, runUserSync);

      return () => {
        syncSessionId += 1;
        syncBound = false;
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
      // CRN-08: Never overwrite remote cloud profile before initial remote hydration succeeds
      if (!initialSyncHydrated) {
        return { ok: false, deferred: true };
      }
      const payload = buildProfilePayload(user.uid, stateSnapshot);
      try {
        await setDocFn(docFn(dbInst, 'studioProfiles', user.uid), payload);
        setSyncStatus('synced');
        return { ok: true };
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, 'studioProfiles');
        return { ok: false, code: err && err.code ? err.code : 'write-failed' };
      }
    },

    async saveWorkbenchEntry(kind, entry) {
      const user = authInst.currentUser;
      if (!user) return { ok: false, skipped: true };
      if (!initialSyncHydrated) return { ok: false, deferred: true };
      const built = buildWorkbenchPayload(user.uid, kind, entry);
      if (!built) return { ok: false, error: 'Invalid workbench entry' };
      const key = `${kind}:${built.clientId}`;
      activePendingDeletedKeys.delete(key);
      try {
        await setDocFn(docFn(dbInst, 'workbenchEntries', built.docId), built.payload);
        setSyncStatus('synced');
        return { ok: true, id: built.clientId, docId: built.docId };
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, 'workbenchEntries');
        return { ok: false, code: err && err.code ? err.code : 'write-failed' };
      }
    },

    async deleteWorkbenchEntry(kind, clientId) {
      const user = authInst.currentUser;
      if (!user) return { ok: false, skipped: true };
      if (!VALID_WORKBENCH_SET.has(kind)) return { ok: false, error: 'Invalid workbench kind' };
      const safeId = isValidSlotId(clientId) ? clientId : sanitizeClientId(clientId, kind);
      const key = `${kind}:${safeId}`;
      activePendingDeletedKeys.add(key);
      activeSyncedKeys.delete(key);
      if (Array.isArray(activeRemoteWorkbenches[kind])) {
        activeRemoteWorkbenches[kind] = activeRemoteWorkbenches[kind].filter(
          (item) => sanitizeClientId(item && (item.clientId || item.id), kind) !== safeId
        );
      }
      const docId = `${user.uid}_${kind}_${safeId}`;
      try {
        await deleteDocFn(docFn(dbInst, 'workbenchEntries', docId));
        setSyncStatus('synced');
        return { ok: true, docId };
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, 'workbenchEntries');
        return { ok: false, code: err && err.code ? err.code : 'delete-failed' };
      }
    },
  };

  return Object.freeze(api);
}

let GroundTruthSync = null;
if (typeof window !== 'undefined') {
  try {
    const app = initializeApp(firebaseConfig);
    const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
    // CRN-06: Use initializeAuth WITHOUT eager popupRedirectResolver so Safari/WebKit/mobile
    // never proactively inject apis.google.com/js/api.js on load; resolver is passed only to popup calls.
    const auth = initializeAuth(app, {
      persistence: [indexedDBLocalPersistence, browserLocalPersistence],
    });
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
      writeBatch,
      onSnapshot,
      onAuthStateChanged,
      signInWithPopup,
      reauthenticateWithPopup,
      deleteUser,
      popupRedirectResolver: browserPopupRedirectResolver,
      signOut: firebaseSignOut,
      GoogleAuthProvider,
    });
    Object.defineProperty(window, 'GroundTruthSync', {
      value: GroundTruthSync,
      writable: false,
      configurable: false,
      enumerable: true,
    });
  } catch (err) {
    console.error('Sync bridge initialization skipped:', err && err.code ? err.code : 'unknown');
  }
}

export default GroundTruthSync;
