const CONTACT_RATE_LIMIT_KEY = 'aditya-portfolio-contact-rate-limit-v1';
const CONTACT_DEVICE_KEY = 'aditya-portfolio-contact-device-id-v1';
export const DAILY_CONTACT_LIMIT = 5;

interface RateLimitRecord {
  count: number;
  sentAt: string[];
}

interface RateLimitStore {
  date: string;
  byIp: Record<string, RateLimitRecord>;
}

export interface ContactRateStatus {
  allowed: boolean;
  count: number;
  key: string;
  limit: number;
  remaining: number;
}

const getStorage = (): Storage | null => {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage ?? null;
  } catch {
    return null;
  }
};

export const getTodayKey = (now: Date = new Date()): string => {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const emptyStore = (): RateLimitStore => ({ date: getTodayKey(), byIp: {} });

const readStore = (): RateLimitStore => {
  const storage = getStorage();
  if (!storage) return emptyStore();

  try {
    const raw = storage.getItem(CONTACT_RATE_LIMIT_KEY);
    if (!raw) return emptyStore();
    const parsed: unknown = JSON.parse(raw);
    if (
      typeof parsed === 'object' &&
      parsed !== null &&
      !Array.isArray(parsed)
    ) {
      const store = parsed as Partial<RateLimitStore>;
      if (
        store.date === getTodayKey() &&
        typeof store.byIp === 'object' &&
        store.byIp !== null &&
        !Array.isArray(store.byIp)
      ) {
        return { date: store.date, byIp: store.byIp };
      }
    }
    return emptyStore();
  } catch {
    try {
      storage.removeItem(CONTACT_RATE_LIMIT_KEY);
    } catch {
      // Storage unavailable; fall back to an empty in-memory store.
    }
    return emptyStore();
  }
};

const writeStore = (store: RateLimitStore) => {
  const storage = getStorage();
  if (!storage) return;
  try {
    storage.setItem(CONTACT_RATE_LIMIT_KEY, JSON.stringify(store));
  } catch {
    // Quota exceeded or storage blocked; backend rate limiting still applies.
  }
};

const getStoredDeviceId = (): string => {
  const storage = getStorage();
  if (!storage) return 'fallback-device-id';

  try {
    const existing = storage.getItem(CONTACT_DEVICE_KEY);
    if (existing) return existing;

    const nextId =
      window.crypto?.randomUUID?.() ||
      `device-${Date.now()}-${Math.random().toString(16).slice(2)}`;
    storage.setItem(CONTACT_DEVICE_KEY, nextId);
    return nextId;
  } catch {
    return 'fallback-device-id';
  }
};

const statusForKey = (
  store: RateLimitStore,
  key: string,
): ContactRateStatus => {
  const record = store.byIp[key];
  const count =
    record && typeof record.count === 'number' && Number.isFinite(record.count)
      ? Math.max(0, record.count)
      : 0;
  const remaining = Math.max(DAILY_CONTACT_LIMIT - count, 0);
  return {
    allowed: remaining > 0,
    count,
    key,
    limit: DAILY_CONTACT_LIMIT,
    remaining,
  };
};

/**
 * Synchronous UX check keyed by local browser ID. No third-party IP lookup
 * is performed; authoritative IP-based rate limiting lives on the backend.
 */
export const getContactRateStatus = (): ContactRateStatus => {
  const store = readStore();
  const deviceKey = `browser:${getStoredDeviceId()}`;
  return statusForKey(store, deviceKey);
};

/**
 * Re-reads storage fresh before incrementing so concurrent tabs don't clobber
 * each other's counts. Call ONLY after a confirmed 2xx response.
 */
export const recordContactMailSent = (): ContactRateStatus => {
  const store = readStore();
  const deviceKey = `browser:${getStoredDeviceId()}`;
  const nowIso = new Date().toISOString();

  const existing = store.byIp[deviceKey];
  const prevCount =
    existing &&
    typeof existing.count === 'number' &&
    Number.isFinite(existing.count)
      ? Math.max(0, existing.count)
      : 0;
  const prevSentAt = Array.isArray(existing?.sentAt) ? existing.sentAt : [];
  store.byIp[deviceKey] = {
    count: Math.min(prevCount + 1, DAILY_CONTACT_LIMIT),
    sentAt: [...prevSentAt, nowIso].slice(-DAILY_CONTACT_LIMIT),
  };

  writeStore(store);
  return statusForKey(store, deviceKey);
};

export const CONTACT_RATE_STORAGE_KEY = CONTACT_RATE_LIMIT_KEY;
