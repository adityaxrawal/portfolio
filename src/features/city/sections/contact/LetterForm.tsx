import { useEffect, useRef, useState, type FormEvent } from 'react';

import { CONTACT, OWNER } from '../../data/site.data';
import { emit } from '../../lib/events';
import { beep } from '../../lib/sound';

import {
  sendContactLetter,
  type ContactField,
  type ContactFieldErrors,
} from './contactApi';
import {
  DAILY_CONTACT_LIMIT,
  getContactRateStatus,
  recordContactMailSent,
} from './contactRateLimit';
import { Postmark, Stamp } from './Stamp';

// Mirrors prod-be ContactRequest.java & InputSanitizerService.java validation.
const NAME_RE = /^[\p{L}\p{M}\s'.-]+$/u;
const EMAIL_RE = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
const COLD_START_HINT_MS = 5_000;

interface FormBanner {
  kind: 'success' | 'error' | 'warning';
  text: string;
}

export interface LetterFormProps {
  onStart: () => void;
  onSlow: () => void;
  onSuccess: (limited: boolean) => void;
  onError: (limited?: boolean) => void;
  onReset: (limited: boolean) => void;
}

const FIELD_IDS: Record<ContactField, string> = {
  name: 'fName',
  email: 'fEmail',
  subject: 'fSubject',
  message: 'fMsg',
};

const validateFields = (values: {
  name: string;
  email: string;
  subject: string;
  message: string;
}): ContactFieldErrors => {
  const errors: ContactFieldErrors = {};

  if (!values.name) {
    errors.name = CONTACT.errors.name;
  } else if (values.name.length < 2 || values.name.length > 100) {
    errors.name = CONTACT.errors.nameLength;
  } else if (!NAME_RE.test(values.name)) {
    errors.name = CONTACT.errors.nameFormat;
  }

  if (!values.email || !EMAIL_RE.test(values.email)) {
    errors.email = CONTACT.errors.email;
  } else if (values.email.length > 254) {
    errors.email = CONTACT.errors.emailLength;
  }

  if (values.subject.length < 3) {
    errors.subject = CONTACT.errors.subject;
  }

  if (values.message.length < 10) {
    errors.message = CONTACT.errors.msg;
  }

  return errors;
};

/**
 * The airmail letter. Validates fields against the `prod-be` contract, enforces
 * a daily browser rate limit, sends `POST /contact`, and syncs the scooter with
 * pending, delivered, and error states.
 */
export function LetterForm({
  onStart,
  onSlow,
  onSuccess,
  onError,
  onReset,
}: LetterFormProps) {
  const [errors, setErrors] = useState<ContactFieldErrors>({});
  const [msgLen, setMsgLen] = useState(0);
  const [isSending, setIsSending] = useState(false);
  const [banner, setBanner] = useState<FormBanner | null>(null);
  const [remaining, setRemaining] = useState<number>(
    () => getContactRateStatus().remaining,
  );

  const formRef = useRef<HTMLFormElement>(null);
  const inFlightRef = useRef(false);
  const abortRef = useRef<AbortController | null>(null);
  const mountedRef = useRef(true);
  const timersRef = useRef<number[]>([]);

  const clearTimers = () => {
    timersRef.current.forEach((t) => window.clearTimeout(t));
    timersRef.current = [];
  };

  useEffect(() => {
    mountedRef.current = true;

    const syncAcrossTabs = () => {
      const status = getContactRateStatus();
      setRemaining(status.remaining);
    };
    window.addEventListener('storage', syncAcrossTabs);

    return () => {
      mountedRef.current = false;
      window.removeEventListener('storage', syncAcrossTabs);
      abortRef.current?.abort();
      clearTimers();
    };
  }, []);

  const clearFieldError = (field: ContactField) => {
    setErrors((prev) => (prev[field] ? { ...prev, [field]: undefined } : prev));
    if (banner) {
      setBanner(null);
      onReset(getContactRateStatus().remaining === 0);
    }
  };

  const focusFirstError = (errs: ContactFieldErrors) => {
    const order: ContactField[] = ['name', 'email', 'subject', 'message'];
    const first = order.find((key) => errs[key]);
    if (!first) return;
    const el = formRef.current?.querySelector<HTMLElement>(
      `#${FIELD_IDS[first]}`,
    );
    el?.focus();
  };

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (inFlightRef.current) return;

    const form = e.currentTarget;
    const data = new FormData(form);
    if (String(data.get('website') ?? '').trim()) return;

    const name = String(data.get('name') ?? '').trim();
    const email = String(data.get('email') ?? '').trim();
    const subject = String(data.get('subject') ?? '').trim();
    const message = String(data.get('message') ?? '').trim();

    const errs = validateFields({ name, email, subject, message });
    setErrors(errs);
    if (Object.keys(errs).length > 0) {
      setBanner(null);
      beep(160, 0.2);
      focusFirstError(errs);
      return;
    }

    const rateStatus = getContactRateStatus();
    setRemaining(rateStatus.remaining);
    if (!rateStatus.allowed) {
      setBanner({ kind: 'warning', text: CONTACT.errors.rateLimit });
      onError(true);
      beep(160, 0.2);
      return;
    }

    // Acquire synchronous mutex before any async work to block double submits.
    inFlightRef.current = true;
    setIsSending(true);
    setBanner(null);
    clearTimers();

    const controller = new AbortController();
    abortRef.current = controller;

    onStart();
    beep(440, 0.08);
    timersRef.current.push(
      window.setTimeout(() => {
        if (mountedRef.current && inFlightRef.current) {
          onSlow();
        }
      }, COLD_START_HINT_MS),
    );

    const result = await sendContactLetter(
      { name, email, subject, message },
      controller.signal,
    );

    clearTimers();
    abortRef.current = null;
    inFlightRef.current = false;

    if (!mountedRef.current || (!result.ok && result.kind === 'aborted')) {
      return;
    }

    setIsSending(false);

    if (result.ok) {
      const next = recordContactMailSent();
      setRemaining(next.remaining);
      setErrors({});
      form.reset();
      setMsgLen(0);
      setBanner({ kind: 'success', text: CONTACT.successBanner });
      onSuccess(next.remaining === 0);
      timersRef.current.push(window.setTimeout(() => beep(660, 0.14), 60));
      return;
    }

    if (result.fieldErrors) {
      setErrors(result.fieldErrors);
      focusFirstError(result.fieldErrors);
    }

    setBanner({
      kind: result.kind === 'rate_limit' ? 'warning' : 'error',
      text: result.message,
    });
    emit({ type: 'toast', text: CONTACT.errorToast });
    onError(false);
    beep(160, 0.2);
  };

  const limitReached = remaining <= 0;
  const counterNote = limitReached
    ? `${remaining} / ${DAILY_CONTACT_LIMIT} left today`
    : remaining < DAILY_CONTACT_LIMIT
      ? `${remaining} left today · ${CONTACT.counter}`
      : CONTACT.counter;

  return (
    <form
      ref={formRef}
      className="letter"
      noValidate
      onSubmit={submit}
      aria-busy={isSending}
    >
      <div className="letterhead">
        <p className="to">
          <span>To</span>
          {OWNER.name}
          <br />
          Bengaluru 560103
        </p>
        <div className="marks">
          <Postmark />
          <Stamp />
        </div>
      </div>

      <div className="fields">
        <label className="lfield">
          <span>
            {CONTACT.fields.from}
            <span className="sr-only"> (your name)</span>
          </span>
          <input
            id="fName"
            name="name"
            maxLength={100}
            autoComplete="name"
            placeholder={CONTACT.fields.namePlaceholder}
            aria-invalid={!!errors.name}
            aria-describedby={errors.name ? 'fName-err' : undefined}
            readOnly={isSending}
            onChange={() => clearFieldError('name')}
          />
          <span id="fName-err" className="err" role="alert">
            {errors.name}
          </span>
        </label>
        <label className="lfield">
          <span>
            {CONTACT.fields.replyTo}
            <span className="sr-only"> (your email)</span>
          </span>
          <input
            id="fEmail"
            name="email"
            type="email"
            maxLength={254}
            autoComplete="email"
            placeholder={CONTACT.fields.emailPlaceholder}
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? 'fEmail-err' : undefined}
            readOnly={isSending}
            onChange={() => clearFieldError('email')}
          />
          <span id="fEmail-err" className="err" role="alert">
            {errors.email}
          </span>
        </label>
      </div>

      <label className="lfield subject">
        <span>{CONTACT.fields.subject}</span>
        <input
          id="fSubject"
          name="subject"
          maxLength={200}
          placeholder={CONTACT.fields.subjectPlaceholder}
          aria-invalid={!!errors.subject}
          aria-describedby={errors.subject ? 'fSubject-err' : undefined}
          readOnly={isSending}
          onChange={() => clearFieldError('subject')}
        />
        <span id="fSubject-err" className="err" role="alert">
          {errors.subject}
        </span>
      </label>

      <label className="body">
        <span>{CONTACT.fields.letter}</span>
        <textarea
          id="fMsg"
          name="message"
          maxLength={2000}
          rows={6}
          placeholder={CONTACT.fields.letterPlaceholder}
          aria-invalid={!!errors.message}
          aria-describedby={errors.message ? 'fMsg-err' : undefined}
          readOnly={isSending}
          onChange={(e) => {
            setMsgLen(e.target.value.length);
            clearFieldError('message');
          }}
        />
      </label>
      <div id="fMsg-err" className="err" role="alert">
        {errors.message}
      </div>

      {banner ? (
        <div
          className={`formalert ${banner.kind}`}
          role={banner.kind === 'success' ? 'status' : 'alert'}
          aria-live={banner.kind === 'success' ? 'polite' : 'assertive'}
        >
          {banner.text}
        </div>
      ) : null}

      <label className="hp" aria-hidden="true">
        Leave this empty
        <input name="website" tabIndex={-1} autoComplete="off" />
      </label>

      <div className="formrow">
        <small>
          {msgLen} / 2000 · {counterNote}
        </small>
        <button
          className="btn gold"
          type="submit"
          disabled={isSending || limitReached}
          aria-busy={isSending}
        >
          {isSending ? CONTACT.sending : CONTACT.send}
        </button>
      </div>
    </form>
  );
}
