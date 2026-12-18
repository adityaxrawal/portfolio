/**
 * @file about.types.ts
 * @description Content types for the about section.
 */

export interface AboutStat {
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

export interface AboutContent {
  eyebrow: string;
  title: string;
  titleAccent: string;
  /** Text after the accent, on the same line. */
  titleAfter: string;
  lede: string;
  engineering: Desk;
  trading: Desk;
  stats: AboutStat[];
}
