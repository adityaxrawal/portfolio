import { CONTACT_API_URL } from '@/config';

export interface ContactPayload {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export type ContactField = keyof ContactPayload;
export type ContactFieldErrors = Partial<Record<ContactField, string>>;

export type ContactErrorKind =
  | 'validation'
  | 'blocked'
  | 'rate_limit'
  | 'server'
  | 'timeout'
  | 'network'
  | 'aborted';

export type ContactResult =
  | { ok: true; message: string }
  | {
      ok: false;
      kind: ContactErrorKind;
      message: string;
      fieldErrors?: ContactFieldErrors;
      retryAfterSeconds?: number;
    };

export const CONTACT_REQUEST_TIMEOUT_MS = 25_000;

const KNOWN_FIELDS = new Set<string>(['name', 'email', 'subject', 'message']);

interface BackendResponse {
  success?: boolean;
  message?: string;
  errors?: unknown;
  retryAfter?: unknown;
}

const parseJsonSafely = async (
  response: Response,
): Promise<BackendResponse | null> => {
  try {
    const data: unknown = await response.json();
    if (typeof data === 'object' && data !== null && !Array.isArray(data)) {
      return data as BackendResponse;
    }
    return null;
  } catch {
    return null;
  }
};

const parseFieldErrors = (rawErrors: unknown): ContactFieldErrors => {
  const fieldErrors: ContactFieldErrors = {};
  if (!Array.isArray(rawErrors)) return fieldErrors;
  for (const item of rawErrors) {
    if (typeof item !== 'string') continue;
    const sep = item.indexOf(':');
    if (sep <= 0) continue;
    const field = item.slice(0, sep).trim();
    const text = item.slice(sep + 1).trim();
    if (KNOWN_FIELDS.has(field) && text) {
      fieldErrors[field as ContactField] = text;
    }
  }
  return fieldErrors;
};

const parseRetryAfter = (
  data: BackendResponse | null,
  response: Response,
): number | undefined => {
  if (
    typeof data?.retryAfter === 'number' &&
    Number.isFinite(data.retryAfter)
  ) {
    return Math.max(0, Math.ceil(data.retryAfter));
  }
  const header = response.headers.get('X-Rate-Limit-Retry-After-Seconds');
  if (header !== null) {
    const parsed = Number(header);
    if (Number.isFinite(parsed)) {
      return Math.max(0, Math.ceil(parsed));
    }
  }
  return undefined;
};

/**
 * Send a contact letter to `prod-be` (`POST /contact`).
 * Never retries automatically to avoid duplicate emails after ambiguous timeouts.
 */
export async function sendContactLetter(
  payload: ContactPayload,
  externalSignal?: AbortSignal,
): Promise<ContactResult> {
  if (externalSignal?.aborted) {
    return { ok: false, kind: 'aborted', message: 'Request cancelled.' };
  }

  const controller = new AbortController();
  let timedOut = false;

  const onExternalAbort = () => controller.abort();
  externalSignal?.addEventListener('abort', onExternalAbort, { once: true });

  const timeoutId = globalThis.setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, CONTACT_REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(CONTACT_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name: payload.name,
        email: payload.email,
        subject: payload.subject,
        message: payload.message,
      }),
      signal: controller.signal,
    });

    const data = await parseJsonSafely(response);
    const serverMessage =
      typeof data?.message === 'string' && data.message.trim()
        ? data.message.trim()
        : undefined;

    if (response.ok && data?.success !== false) {
      return {
        ok: true,
        message: serverMessage ?? 'Letter delivered. I will reply soon.',
      };
    }

    if (response.status === 429) {
      const retryAfterSeconds = parseRetryAfter(data, response);
      const waitText =
        retryAfterSeconds && retryAfterSeconds > 0
          ? `${retryAfterSeconds} second${retryAfterSeconds === 1 ? '' : 's'}`
          : 'a moment';
      return {
        ok: false,
        kind: 'rate_limit',
        retryAfterSeconds,
        message:
          serverMessage ??
          `Too many letters sent. Please try again in ${waitText}.`,
      };
    }

    if (response.status === 400) {
      const fieldErrors = parseFieldErrors(data?.errors);
      const hasFieldErrors = Object.keys(fieldErrors).length > 0;
      if (
        !hasFieldErrors &&
        serverMessage?.toLowerCase().includes('not allowed')
      ) {
        return {
          ok: false,
          kind: 'blocked',
          message:
            'Your letter triggered the spam filter. Please rephrase and try again.',
        };
      }
      return {
        ok: false,
        kind: 'validation',
        message: serverMessage ?? 'Please check the highlighted fields.',
        fieldErrors: hasFieldErrors ? fieldErrors : undefined,
      };
    }

    return {
      ok: false,
      kind: 'server',
      message:
        serverMessage ??
        'The post office ran into trouble. Please try again in a moment.',
    };
  } catch (error: unknown) {
    if (error instanceof Error && error.name === 'AbortError') {
      if (externalSignal?.aborted && !timedOut) {
        return { ok: false, kind: 'aborted', message: 'Request cancelled.' };
      }
      return {
        ok: false,
        kind: 'timeout',
        message:
          'The server took too long to respond. It may still be waking up — please wait a moment and try again.',
      };
    }
    return {
      ok: false,
      kind: 'network',
      message:
        'Could not reach the post office. Check your connection and try again.',
    };
  } finally {
    globalThis.clearTimeout(timeoutId);
    externalSignal?.removeEventListener('abort', onExternalAbort);
  }
}
