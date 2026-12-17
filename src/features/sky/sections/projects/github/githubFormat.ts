/**
 * @file githubFormat.ts
 * @description Small formatters for GitHub dates and contribution levels.
 */

const MONTH_YEAR = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  year: 'numeric',
});

const DAY = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
});

/** `2026-12-17T06:55:12Z` → `Dec 2026`. */
export const monthYear = (iso: string) => MONTH_YEAR.format(new Date(iso));

/** `2026-12-17T06:55:12Z` → `Dec 17, 2026`. */
export const fullDay = (iso: string) => DAY.format(new Date(iso));

/** Five shades, from no contributions to a busy day. */
export const contributionLevel = (n: number) =>
  n === 0 ? 0 : n < 4 ? 1 : n < 10 ? 2 : n < 25 ? 3 : 4;
