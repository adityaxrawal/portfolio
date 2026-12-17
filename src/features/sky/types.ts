/**
 * @file types.ts
 * @description Types for the sky-themed portfolio. Every piece of content on
 * the page comes from the typed data files in `./data`, so editing copy,
 * jobs, projects or skills never means touching a component.
 */

/** Marks content that is illustrative rather than real. Shown in the UI. */
export interface MaybeSample {
  /** True when the numbers or pattern are made up for illustration. */
  sample?: boolean;
}

// ── Profile ────────────────────────────────────────────────────────────────

export interface SocialLink {
  label: string;
  href: string;
}

export interface HeroStat {
  /** Number the counter animates to. */
  value: number;
  /** Text shown after the number, such as `K`, `+` or `%`. */
  suffix?: string;
  label: string;
  note: string;
}

export interface Desk {
  tag: string;
  title: string;
  points: string[];
}

export interface Profile {
  name: string;
  shortName: string;
  email: string;
  timezone: string;
  location: string;
  socials: SocialLink[];
  hero: {
    eyebrow: string;
    /** First line of the headline. */
    lineOne: string;
    /** Second line; the word in `accent` is rendered in the serif face. */
    accent: string;
    lineTwo: string;
    sub: string;
    rotatingPrefix: string;
    rotatingWords: string[];
    badges: string[];
  };
  boardingPass: {
    from: string;
    fromNote: string;
    to: string;
    toNote: string;
    passenger: string;
    flight: string;
    seat: string;
    photoAlt: string;
  };
  about: {
    eyebrow: string;
    title: string;
    titleAccent: string;
    lede: string;
    engineering: Desk;
    trading: Desk;
    stats: HeroStat[];
  };
  contact: {
    eyebrow: string;
    lineOne: string;
    accent: string;
    lineTwo: string;
    /** Line about the roles you're open to. */
    roles: string;
    /** Path to the résumé in `public/`, or leave empty to hide the button. */
    resumeHref: string;
    resumeFileName: string;
    formNote: string;
  };
}

// ── Work ───────────────────────────────────────────────────────────────────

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

// ── Projects ───────────────────────────────────────────────────────────────

export type ProjectCategory = 'quant' | 'data' | 'fin';

export type ProjectStatus = 'active' | 'built' | 'prototype' | 'planned';

/** Interactive illustration inside a project card. */
export type ProjectVisual =
  | 'equityPipeline'
  | 'monteCarlo'
  | 'eventFeed'
  | 'monthlyBars'
  | 'reconcile'
  | 'formulas'
  | 'none';

export interface Project {
  id: string;
  title: string;
  status: ProjectStatus;
  /** e.g. `updated Dec 2026`. */
  updated: string;
  category: ProjectCategory;
  /** `feature` spans 2×2, `wide` spans 2×1, `normal` is 1×1. */
  size: 'feature' | 'wide' | 'normal';
  description: string;
  stack: string[];
  url: string;
  visual: ProjectVisual;
  /** Extra numbers shown on the featured card. */
  facts?: { value: string; label: string }[];
  /** Scrolling list, e.g. strategy plugin names. */
  marquee?: string[];
  /** Pipeline steps for the `eventFeed` visual. */
  flow?: string[];
  /** Label shown under an illustration that uses made-up data. */
  sampleNote?: string;
}

/** A formula card for the `formulas` visual. Text is plain, no markup. */
export interface FormulaCard {
  name: string;
  /** Rendered left to right; `frac` draws a fraction. */
  parts: (string | { num: string; den: string })[];
}

export interface PlannedProject {
  name: string;
  description: string;
  stack: string[];
}

export interface RecentRepo {
  name: string;
  url: string;
  pushed: string;
}

export interface ProjectFilter {
  id: 'all' | ProjectCategory;
  label: string;
}

// ── Skills ─────────────────────────────────────────────────────────────────

export interface Skill {
  name: string;
  /** Key into `SKILL_ICONS` in `components/skills/skillIcons.ts`. */
  icon: string;
}

export interface SkillCloud {
  title: string;
  note: string;
  skills: Skill[];
  /** The dark "where I'm headed" cloud. */
  dark?: boolean;
}

export interface RunwayItem {
  title: string;
  note: string;
}

// ── Quant desk ─────────────────────────────────────────────────────────────

/** One step a strategy must pass before it reaches live money. */
export interface ResearchGate {
  title: string;
  detail: string;
}

/** One row of the research scorecard. */
export interface ScoreRow {
  label: string;
  /** Shown as written, e.g. `0.27`, `21.8%` or `pass`. */
  value: string;
  /** Bar length in percent. */
  bar: number;
  /** Small note under the value, e.g. `needs ≥ 0.80`. */
  need?: string;
  passed: boolean;
}

export interface Scorecard {
  label: string;
  title: string;
  sub: string;
  rows: ScoreRow[];
  verdict: string;
  verdictNote: string;
  /** Id of the note in `data/notes.ts` that explains the result. */
  noteId: string;
}

/** A signal from the research ledger, used by two charts. */
export interface LedgerSignal {
  name: string;
  tStat: number;
  survivedCosts: boolean;
  /** What happened after costs, e.g. `−0.43% / week`. */
  afterCosts: string;
}

export interface RiskLabDefaults {
  winRate: number;
  rewardRisk: number;
  riskPerTrade: number;
}

// ── Field notes ────────────────────────────────────────────────────────────

/** A block of text inside a note's dialog. */
export type NoteBlock =
  | { kind: 'p'; text: string }
  | { kind: 'h'; text: string }
  /** `lead` is shown in bold before the text. */
  | { kind: 'list'; items: { lead?: string; text: string }[] }
  | {
      kind: 'table';
      head: string[];
      /** `span` merges the result and needed columns. */
      rows: { cells: string[]; passed: boolean; span?: boolean }[];
    }
  /** The cost chart drawn from `LEDGER_SIGNALS`. */
  | { kind: 'costChart'; caption: string };

export interface Note {
  id: string;
  type: 'case' | 'note';
  /** Small label on the card, e.g. `NOTE 01 · WALK-FORWARD`. */
  label: string;
  title: string;
  summary: string;
  /** Up to three numbers shown on a case-study card. */
  cardFacts?: { value: string; label: string }[];
  dialog: {
    label: string;
    title: string;
    facts?: { value: string; label: string }[];
    blocks: NoteBlock[];
    source?: string;
  };
}

// ── GitHub ─────────────────────────────────────────────────────────────────

export interface CommitHistory {
  /** First day of the series, `YYYY-MM-DD`. */
  start: string;
  /** Commits per day, one entry per day from `start`. */
  days: number[];
  caption: string;
}

// ── Flight plan ────────────────────────────────────────────────────────────

export interface Waypoint {
  when: string;
  title: string;
  note: string;
  /** Position along the path, 0 to 1. */
  at: number;
  destination?: boolean;
}

// ── Ticker ─────────────────────────────────────────────────────────────────

export interface TickerItem {
  symbol: string;
  mark: string;
  note: string;
  down?: boolean;
}
