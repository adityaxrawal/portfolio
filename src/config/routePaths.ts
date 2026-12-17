/**
 * @file routePaths.ts
 * @description Which routes show the sky page. Every path not listed here
 * does, so the app shell can pick the matching loader.
 */

/** Routes that still use the classic look (and its terminal-style loader). */
const CLASSIC_PATHS = ['/classic', '/companies'];

/** True when `pathname` shows the sky page, which has its own loader. */
export const isSkyPath = (pathname: string) =>
  !CLASSIC_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`));
