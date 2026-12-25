import { beforeEach, describe, expect, test, vi } from 'vitest';

import {
  CONTACT_RATE_STORAGE_KEY,
  DAILY_CONTACT_LIMIT,
  getContactRateStatus,
  getTodayKey,
  recordContactMailSent,
  resetIpWarmupForTests,
} from './contactRateLimit';

const createMemoryStorage = (): Storage => {
  const map = new Map<string, string>();
  return {
    get length() {
      return map.size;
    },
    clear() {
      map.clear();
    },
    getItem(key: string) {
      return map.has(key) ? (map.get(key) ?? null) : null;
    },
    key(index: number) {
      return Array.from(map.keys())[index] ?? null;
    },
    removeItem(key: string) {
      map.delete(key);
    },
    setItem(key: string, value: string) {
      map.set(key, String(value));
    },
  };
};

let storage: Storage;
let session: Storage;

beforeEach(() => {
  storage = createMemoryStorage();
  session = createMemoryStorage();
  Object.defineProperty(window, 'localStorage', {
    value: storage,
    configurable: true,
    writable: true,
  });
  Object.defineProperty(window, 'sessionStorage', {
    value: session,
    configurable: true,
    writable: true,
  });
  resetIpWarmupForTests();
  vi.restoreAllMocks();
});

describe('contactRateLimit', () => {
  test('allows up to DAILY_CONTACT_LIMIT confirmed sends per day', () => {
    expect(getContactRateStatus().allowed).toBe(true);
    expect(getContactRateStatus().remaining).toBe(DAILY_CONTACT_LIMIT);

    for (let i = 1; i <= DAILY_CONTACT_LIMIT; i += 1) {
      const next = recordContactMailSent();
      expect(next.count).toBe(i);
      expect(next.remaining).toBe(DAILY_CONTACT_LIMIT - i);
    }

    const finalStatus = getContactRateStatus();
    expect(finalStatus.allowed).toBe(false);
    expect(finalStatus.remaining).toBe(0);
  });

  test('resets counts on a new date', () => {
    storage.setItem(
      CONTACT_RATE_STORAGE_KEY,
      JSON.stringify({
        date: '1999-01-01',
        byIp: { 'browser:old': { count: DAILY_CONTACT_LIMIT, sentAt: [] } },
      }),
    );

    const status = getContactRateStatus();
    expect(status.allowed).toBe(true);
    expect(status.remaining).toBe(DAILY_CONTACT_LIMIT);
    expect(getTodayKey(new Date(2026, 11, 25))).toBe('2026-12-25');
  });

  test('recovers cleanly from corrupted JSON in localStorage', () => {
    storage.setItem(CONTACT_RATE_STORAGE_KEY, '{broken-json');

    const status = getContactRateStatus();
    expect(status.allowed).toBe(true);
    expect(status.remaining).toBe(DAILY_CONTACT_LIMIT);
    expect(storage.getItem(CONTACT_RATE_STORAGE_KEY)).toBeNull();
  });

  test('handles localStorage access failures gracefully', () => {
    vi.spyOn(storage, 'getItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    vi.spyOn(storage, 'setItem').mockImplementation(() => {
      throw new Error('quota');
    });

    expect(() => getContactRateStatus()).not.toThrow();
    expect(getContactRateStatus().allowed).toBe(true);
    expect(() => recordContactMailSent()).not.toThrow();
  });

  test('enforces daily limit across both device and cached IP keys', () => {
    session.setItem('aditya-portfolio-contact-ip-cache-v1', '203.0.113.10');
    recordContactMailSent();
    recordContactMailSent();
    expect(getContactRateStatus().remaining).toBe(DAILY_CONTACT_LIMIT - 2);

    // Even if a different IP is cached later, the device key still holds the count.
    session.setItem('aditya-portfolio-contact-ip-cache-v1', '203.0.113.99');
    expect(getContactRateStatus().remaining).toBe(DAILY_CONTACT_LIMIT - 2);
  });
});
