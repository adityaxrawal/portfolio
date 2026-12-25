import { useEffect, useRef, useState, type FormEvent } from 'react';

import { CONTACT, OWNER } from '../../data/site.data';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { beep } from '../../lib/sound';

import { Postmark, Stamp } from './Stamp';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
type Errors = { name?: string; email?: string; msg?: string };

/**
 * The airmail letter. It checks the fields, then calls `onSent` and opens
 * the visitor's mail app with the letter filled in.
 */
export function LetterForm({ onSent }: { onSent: () => void }) {
  const [errors, setErrors] = useState<Errors>({});
  const [msgLen, setMsgLen] = useState(0);
  const reduced = useReducedMotion();
  const timers = useRef<number[]>([]);
  useEffect(
    () => () => timers.current.forEach((t) => window.clearTimeout(t)),
    [],
  );

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = e.currentTarget;
    const data = new FormData(f);
    const name = String(data.get('name') ?? '').trim();
    const email = String(data.get('email') ?? '').trim();
    const msg = String(data.get('message') ?? '').trim();
    if (String(data.get('website') ?? '')) return;
    const errs: Errors = {
      name: name ? undefined : CONTACT.errors.name,
      email: EMAIL_RE.test(email) ? undefined : CONTACT.errors.email,
      msg: msg.length >= 10 ? undefined : CONTACT.errors.msg,
    };
    setErrors(errs);
    if (errs.name || errs.email || errs.msg) {
      beep(160, 0.2);
      return;
    }
    timers.current.forEach((t) => window.clearTimeout(t));
    const subject = encodeURIComponent(`Hello from ${name}`);
    const body = encodeURIComponent(`${msg}\n\n${name} · ${email}`);
    timers.current.push(
      window.setTimeout(
        () => {
          window.location.href = `mailto:${OWNER.email}?subject=${subject}&body=${body}`;
        },
        reduced ? 0 : 1300,
      ),
    );
    onSent();
    beep(440, 0.1);
    window.setTimeout(() => beep(660, 0.15), 120);
  };

  return (
    <form className="letter" noValidate onSubmit={submit}>
      <div className="letterhead">
        <p className="to">
          <span>To</span>
          {OWNER.name}
          <br />
          Bengaluru 560001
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
            autoComplete="name"
            placeholder={CONTACT.fields.namePlaceholder}
            aria-invalid={!!errors.name}
          />
          <span className="err" role="alert">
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
            autoComplete="email"
            placeholder={CONTACT.fields.emailPlaceholder}
            aria-invalid={!!errors.email}
          />
          <span className="err" role="alert">
            {errors.email}
          </span>
        </label>
      </div>
      <label className="body">
        <span>{CONTACT.fields.letter}</span>
        <textarea
          id="fMsg"
          name="message"
          maxLength={1000}
          rows={6}
          placeholder={CONTACT.fields.letterPlaceholder}
          aria-invalid={!!errors.msg}
          onChange={(e) => setMsgLen(e.target.value.length)}
        />
      </label>
      <div className="err" role="alert">
        {errors.msg}
      </div>
      <label className="hp" aria-hidden="true">
        Leave this empty
        <input name="website" tabIndex={-1} autoComplete="off" />
      </label>
      <div className="formrow">
        <small>
          {msgLen} / 1000 · {CONTACT.counter}
        </small>
        <button className="btn gold" type="submit">
          {CONTACT.send}
        </button>
      </div>
    </form>
  );
}
