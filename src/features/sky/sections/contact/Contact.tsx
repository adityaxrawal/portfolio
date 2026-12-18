/**
 * @file Contact.tsx
 * @description Footer: email with a copy button, résumé download, the roles
 * line, a contact form that opens the visitor's email app (nothing is sent
 * from the page), social links and the local time in India.
 */
import { useEffect, useRef, useState, type FormEvent } from 'react';

import { CONTACT } from './contact.data';

import { Eyebrow } from '@/features/sky/shared/components/SectionHead';
import { useMotion } from '@/features/sky/shared/lib/motion';
import { OWNER } from '@/features/sky/shared/owner.data';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function readTime(timeZone: string): string {
  return new Date().toLocaleTimeString('en-GB', {
    timeZone,
    hour: '2-digit',
    minute: '2-digit',
  });
}

function useClock(timeZone: string): string {
  const [now, setNow] = useState(() => readTime(timeZone));
  useEffect(() => {
    const id = window.setInterval(() => setNow(readTime(timeZone)), 15000);
    return () => window.clearInterval(id);
  }, [timeZone]);
  return now;
}

function CopyEmail({ email }: { email: string }) {
  const [label, setLabel] = useState('Copy email');
  const { fine, animate } = useMotion();
  const ref = useRef<HTMLButtonElement>(null);

  const copy = async () => {
    let ok = false;
    try {
      await navigator.clipboard.writeText(email);
      ok = true;
    } catch {
      ok = false;
    }
    setLabel(ok ? 'Copied ✓' : 'Select the address above');
    window.setTimeout(() => setLabel('Copy email'), 2000);
  };

  // Magnetic pull towards the pointer.
  const onMove = (e: React.PointerEvent) => {
    const b = ref.current;
    if (!b || !fine || !animate) return;
    const r = b.getBoundingClientRect();
    b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.25}px,${(e.clientY - r.top - r.height / 2) * 0.35}px)`;
  };

  return (
    <button
      ref={ref}
      className="btn pri mag"
      type="button"
      onClick={copy}
      onPointerMove={onMove}
      onPointerLeave={() => ref.current && (ref.current.style.transform = '')}
    >
      {label}
    </button>
  );
}

function ContactForm({ email, note }: { email: string; note: string }) {
  const [msg, setMsg] = useState(note);
  const [invalid, setInvalid] = useState<Record<string, boolean>>({});

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = e.currentTarget;
    const data = new FormData(f);
    const name = String(data.get('n') ?? '').trim();
    const from = String(data.get('e') ?? '').trim();
    const body = String(data.get('m') ?? '').trim();
    const bad = { n: !name, e: !EMAIL_RE.test(from), m: !body };
    setInvalid(bad);
    const first = (['n', 'e', 'm'] as const).find((k) => bad[k]);
    if (first) {
      setMsg('Please fill in your name, a valid email and a message.');
      (f.elements.namedItem(first) as HTMLElement | null)?.focus();
      return;
    }
    setMsg('Opening your email app. If nothing opens, copy the address above.');
    window.location.href = `mailto:${email}?subject=${encodeURIComponent(`Hello from ${name}`)}&body=${encodeURIComponent(`${body}\n\n${name} · ${from}`)}`;
  };

  return (
    <form className="cform" noValidate data-r onSubmit={submit}>
      <label>
        Your name
        <input
          name="n"
          autoComplete="name"
          required
          aria-invalid={!!invalid.n}
        />
      </label>
      <label>
        Your email
        <input
          name="e"
          type="email"
          autoComplete="email"
          required
          aria-invalid={!!invalid.e}
        />
      </label>
      <label className="w">
        Message
        <textarea name="m" rows={3} required aria-invalid={!!invalid.m} />
      </label>
      <div className="w crow">
        <button className="btn pri" type="submit">
          Write to me
        </button>
        <span className="note" aria-live="polite">
          {msg}
        </span>
      </div>
    </form>
  );
}

export default function Contact() {
  const contact = CONTACT;
  const { email, socials, location, timezone, name } = OWNER;
  const time = useClock(timezone);

  return (
    <footer id="contact">
      <div className="wrap">
        <Eyebrow text={contact.eyebrow} />
        <p className="big" data-r>
          {contact.lineOne}
          <br />
          with <span className="serif">{contact.accent}</span> {contact.lineTwo}
        </p>
        <div className="mail" data-r>
          <a className="addr" href={`mailto:${email}`}>
            {email}
          </a>
          <CopyEmail email={email} />
          {contact.resumeHref && (
            <a
              className="btn sec"
              href={contact.resumeHref}
              target="_blank"
              rel="noopener noreferrer"
            >
              View résumé
            </a>
          )}
        </div>
        <p className="roles" data-r>
          <i />
          {contact.roles}
        </p>
        <ContactForm email={email} note={contact.formNote} />
        <div className="fl">
          <div>
            {socials.map((s) => (
              <a
                key={s.href}
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
              >
                {s.label}
              </a>
            ))}
          </div>
          <div>
            {location} · <span>{time}</span> IST
          </div>
          <div>
            © {new Date().getFullYear()} {name}
          </div>
        </div>
      </div>
      <div className="bank soft" aria-hidden="true">
        <span
          className="mv"
          style={{ left: '-6%', width: '40%', height: '60%' }}
        />
        <span style={{ left: '30%', width: '40%', height: '50%' }} />
        <span
          className="mv"
          style={{ left: '62%', width: '46%', height: '66%' }}
        />
      </div>
    </footer>
  );
}
