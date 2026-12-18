/**
 * @file work.types.ts
 * @description Content types for the flight log (work history).
 */

/** Small diagram drawn beside each job. Pick one per job. */
export type JobVisual =
  | {
      kind: 'serviceMap';
      caption: string;
      client: string;
      gateway: string;
      services: string[];
      /** Index in `services` to highlight. */
      highlight?: number;
      store: string;
    }
  | {
      kind: 'beforeAfter';
      caption: string;
      bars: { label: string; value: string; width: number; color?: string }[];
      kpis: { value: number; suffix?: string; label: string }[];
    }
  | {
      kind: 'requestFlow';
      caption: string;
      label: string;
    }
  | {
      kind: 'dashboard';
      caption: string;
      tiles: { title: string; note: string }[];
      /** Bar heights in percent. */
      bars: number[];
    };

export interface Job {
  /** Three-letter code shown on the ticket stub, e.g. `MTH`. */
  code: string;
  company: string;
  companyUrl: string;
  role: string;
  /** Free text, e.g. `Jan 2024`. */
  start: string;
  /** Free text, e.g. `Present`. */
  end: string;
  /** Two-digit year shown on the flight bar, e.g. `'24`. */
  shortYear: string;
  /** Accent colour for the stub, bullets and diagram. */
  color: string;
  points: string[];
  chips: string[];
  visual: JobVisual;
}

export interface WorkSection {
  eyebrow: string;
  title: string;
  titleAccent: string;
  intro: { eyebrow: string; title: string; titleAccent: string; lede: string };
  next: {
    eyebrow: string;
    title: string;
    titleAccent: string;
    note: string;
    cta: string;
  };
}
