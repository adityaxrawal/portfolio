type CityEvent =
  | { type: 'pour' }
  | { type: 'pullBook' }
  | { type: 'lapse' }
  | { type: 'buddy'; kind: 'squirrel' | 'robot' | 'next' }
  | { type: 'hop' }
  | { type: 'toast'; text: string }
  | { type: 'palette' };

const NAME = 'city:event';

export const emit = (e: CityEvent) =>
  window.dispatchEvent(new CustomEvent<CityEvent>(NAME, { detail: e }));

export const on = (fn: (e: CityEvent) => void) => {
  const h = (ev: Event) => fn((ev as CustomEvent<CityEvent>).detail);
  window.addEventListener(NAME, h);
  return () => window.removeEventListener(NAME, h);
};

/** Scroll smoothly to a section, or jump there with reduced motion. */
export const goTo = (id: string) => {
  const el = document.getElementById(id);
  if (!el) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  el.scrollIntoView?.({ behavior: reduce ? 'auto' : 'smooth' });
  if (window.location.hash !== `#${id}`) {
    window.history.replaceState(null, '', `#${id}`);
  }
};

/** IST minutes since midnight, with fractions. */
export const istMinutes = () => {
  const d = new Date(Date.now() + 330 * 60000);
  return d.getUTCHours() * 60 + d.getUTCMinutes() + d.getUTCSeconds() / 60;
};
export const fmtTime = (m: number) => {
  const mm = Math.floor(m) % 1440;
  const h = Math.floor(mm / 60);
  return `${((h + 11) % 12) + 1}:${String(mm % 60).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
};

/** localStorage that never throws. */
export const store = {
  get: (k: string, d: string) => {
    try {
      return localStorage.getItem(k) ?? d;
    } catch {
      return d;
    }
  },
  set: (k: string, v: string) => {
    try {
      localStorage.setItem(k, v);
    } catch {
      /* storage is optional */
    }
  },
};

type BuddyChoice = 'squirrel' | 'robot';
/** The robot greets first-time visitors; the footer switch swaps it. */
const DEFAULT_BUDDY: BuddyChoice = 'robot';
/** The visitor's saved buddy, or the robot if nothing valid is saved. */
export const savedBuddy = (): BuddyChoice => {
  const v = store.get('buddy', DEFAULT_BUDDY);
  return v === 'squirrel' || v === 'robot' ? v : DEFAULT_BUDDY;
};
