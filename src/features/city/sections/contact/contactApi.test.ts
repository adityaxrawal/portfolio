import { afterEach, describe, expect, test, vi } from 'vitest';

import {
  CONTACT_REQUEST_TIMEOUT_MS,
  sendContactLetter,
  type ContactPayload,
} from './contactApi';

import { CONTACT_API_URL } from '@/config';

const samplePayload: ContactPayload = {
  name: 'Aditya Rawal',
  email: 'visitor@example.com',
  subject: 'Quick hello',
  message: 'Loved building along with your portfolio!',
};

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('sendContactLetter', () => {
  test('posts only the documented backend fields and returns success', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify({ success: true, message: 'Sent!' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    );

    const result = await sendContactLetter(samplePayload);

    expect(result).toEqual({ ok: true, message: 'Sent!' });
    expect(fetchSpy).toHaveBeenCalledTimes(1);
    const [url, init] = fetchSpy.mock.calls[0];
    expect(url).toBe(CONTACT_API_URL);
    expect(init?.method).toBe('POST');
    expect(JSON.parse(String(init?.body))).toEqual(samplePayload);
  });

  test('parses 400 field validation errors into fieldErrors', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          success: false,
          message: 'Validation failed',
          errors: [
            'name: Name can only contain letters',
            'subject: Subject must be between 3 and 200 characters',
          ],
        }),
        { status: 400, headers: { 'Content-Type': 'application/json' } },
      ),
    );

    const result = await sendContactLetter(samplePayload);

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.kind).toBe('validation');
      expect(result.fieldErrors).toEqual({
        name: 'Name can only contain letters',
        subject: 'Subject must be between 3 and 200 characters',
      });
    }
  });

  test('maps 400 suspicious-content rejection to blocked kind', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          success: false,
          message: 'Message content not allowed',
        }),
        { status: 400, headers: { 'Content-Type': 'application/json' } },
      ),
    );

    const result = await sendContactLetter(samplePayload);

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.kind).toBe('blocked');
      expect(result.message).toContain('spam filter');
    }
  });

  test('parses 429 rate limit retryAfter from header when JSON lacks it', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response('Too many requests', {
        status: 429,
        headers: { 'X-Rate-Limit-Retry-After-Seconds': '0' },
      }),
    );

    const result = await sendContactLetter(samplePayload);

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.kind).toBe('rate_limit');
      expect(result.retryAfterSeconds).toBe(0);
      expect(result.message).toContain('a moment');
    }
  });

  test('handles non-JSON 502 responses safely', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response('<html>Bad Gateway</html>', { status: 502 }),
    );

    const result = await sendContactLetter(samplePayload);

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.kind).toBe('server');
    }
  });

  test('returns timeout when the backend exceeds the timeout window', async () => {
    vi.useFakeTimers();
    vi.spyOn(globalThis, 'fetch').mockImplementationOnce(
      (_input, init) =>
        new Promise((_resolve, reject) => {
          init?.signal?.addEventListener('abort', () => {
            const err = new Error('Aborted');
            err.name = 'AbortError';
            reject(err);
          });
        }),
    );

    const promise = sendContactLetter(samplePayload);
    vi.advanceTimersByTime(CONTACT_REQUEST_TIMEOUT_MS + 10);
    const result = await promise;

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.kind).toBe('timeout');
    }
  });

  test('returns aborted when cancelled externally before completion', async () => {
    const controller = new AbortController();
    vi.spyOn(globalThis, 'fetch').mockImplementationOnce(
      (_input, init) =>
        new Promise((_resolve, reject) => {
          init?.signal?.addEventListener('abort', () => {
            const err = new Error('Aborted');
            err.name = 'AbortError';
            reject(err);
          });
        }),
    );

    const promise = sendContactLetter(samplePayload, controller.signal);
    controller.abort();
    const result = await promise;

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.kind).toBe('aborted');
    }
  });

  test('returns network error when fetch rejects', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValueOnce(
      new TypeError('Failed to fetch'),
    );

    const result = await sendContactLetter(samplePayload);

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.kind).toBe('network');
    }
  });
});
