const CONTACT_RATE_LIMIT_KEY = 'aditya-portfolio-contact-rate-limit-v1';
const CONTACT_DEVICE_KEY = 'aditya-portfolio-contact-device-id-v1';
const CONTACT_IP_CACHE_KEY = 'aditya-portfolio-contact-ip-cache-v1';
export const DAILY_CONTACT_LIMIT = 5;

const IP_ENDPOINT = 'https://api.ipify.org?format=json';
const IP_TIMEOUT_MS = 1800;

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

const getSessionStorage = (): Storage | null => {
  if (typeof window === 'undefined') return null;
  try {
    return window.sessionStorage ?? null;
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

const getCachedIp = (): string | null => {
  const session = getSessionStorage();
  if (!session) return null;
  try {
    const ip = session.getItem(CONTACT_IP_CACHE_KEY);
    return ip && ip.trim() ? ip.trim() : null;
  } catch {
    return null;
  }
};

const setCachedIp = (ip: string) => {
  const session = getSessionStorage();
  if (!session) return;
  try {
    session.setItem(CONTACT_IP_CACHE_KEY, ip);
  } catch {
    // Ignore sessionStorage errors.
  }
};

/**
 * Best-effort non-blocking IP warmup so future rate-limit checks can key by IP
 * without stalling the submit click or scooter animation.
 */
let ipWarmupStarted = false;
export const warmClientIpCache = () => {
  if (ipWarmupStarted || typeof window === 'undefined' || getCachedIp()) return;
  ipWarmupStarted = true;

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), IP_TIMEOUT_MS);

  void fetch(IP_ENDPOINT, { signal: controller.signal })
    .then((res) => (res.ok ? res.json() : null))
    .then((data: unknown) => {
      if (
        typeof data === 'object' &&
        data !== null &&
        'ip' in data &&
        typeof (data as { ip?: unknown }).ip === 'string'
      ) {
        setCachedIp((data as { ip: string }).ip);
      }
    })
    .catch(() => {
      // Ad-blockers or offline environments gracefully use the device ID key.
    })
    .finally(() => {
      window.clearTimeout(timeoutId);
    });
};

export const resetIpWarmupForTests = () => {
  ipWarmupStarted = false;
};

const getRateKey = (): string => {
  const cachedIp = getCachedIp();
  return cachedIp ? `ip:${cachedIp}` : `browser:${getStoredDeviceId()}`;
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

/** Synchronous check so form submission starts immediately with zero network stall. */
export const getContactRateStatus = (): ContactRateStatus => {
  const store = readStore();
  const deviceKey = `browser:${getStoredDeviceId()}`;
  const ipKey = getCachedIp() ? `ip:${getCachedIp()}` : null;

  // Enforce whichever key has more sends recorded today.
  const deviceStatus = statusForKey(store, deviceKey);
  if (!ipKey) return deviceStatus;
  const ipStatus = statusForKey(store, ipKey);
  return ipStatus.remaining <= deviceStatus.remaining ? ipStatus : deviceStatus;
};

/**
 * Re-reads storage fresh before incrementing so concurrent tabs don't clobber
 * each other's counts. Call ONLY after a confirmed 2xx response.
 */
export const recordContactMailSent = (): ContactRateStatus => {
  const store = readStore();
  const deviceKey = `browser:${getStoredDeviceId()}`;
  const primaryKey = getRateKey();
  const keys = primaryKey === deviceKey ? [deviceKey] : [primaryKey, deviceKey];
  const nowIso = new Date().toISOString();

  for (const key of keys) {
    const existing = store.byIp[key];
    const prevCount =
      existing &&
      typeof existing.count === 'number' &&
      Number.isFinite(existing.count)
        ? Math.max(0, existing.count)
        : 0;
    const prevSentAt = Array.isArray(existing?.sentAt) ? existing.sentAt : [];
    store.byIp[key] = {
      count: Math.min(prevCount + 1, DAILY_CONTACT_LIMIT),
      sentAt: [...prevSentAt, nowIso].slice(-DAILY_CONTACT_LIMIT),
    };
  }

  writeStore(store);
  return statusForKey(store, primaryKey);
};

export const CONTACT_RATE_STORAGE_KEY = CONTACT_RATE_LIMIT_KEY;
