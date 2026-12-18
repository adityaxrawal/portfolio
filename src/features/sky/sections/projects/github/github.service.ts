/**
 * @file github.service.ts
 * @description Reads live GitHub activity from the site's own API route,
 * which holds the token and caches GitHub's answer for an hour.
 */
import type { GitHubActivityData } from './github.types';

import { parseJsonResponse } from '@/types';

const GITHUB_ACTIVITY_ENDPOINT = '/api/github-activity';

export async function fetchGitHubActivity(
  signal?: AbortSignal,
): Promise<GitHubActivityData | null> {
  try {
    const response = await fetch(GITHUB_ACTIVITY_ENDPOINT, { signal });
    const result = await parseJsonResponse<GitHubActivityData>(response);
    return result.ok &&
      Array.isArray(result.data.days) &&
      Array.isArray(result.data.repos)
      ? result.data
      : null;
  } catch {
    return null;
  }
}
