/**
 * @file hero.types.ts
 * @description Content types for the hero, its boarding pass and the ticker tape.
 */

export interface HeroContent {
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
  /** The two buttons under the headline: main first. */
  buttons: { label: string; href: string }[];
}

export interface BoardingPassContent {
  from: string;
  fromNote: string;
  to: string;
  toNote: string;
  passenger: string;
  flight: string;
  seat: string;
  photoAlt: string;
}

export interface TickerItem {
  symbol: string;
  mark: string;
  note: string;
  down?: boolean;
}
