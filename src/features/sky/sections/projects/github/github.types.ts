/**
 * @file github.types.ts
 * @description Shape of `/api/github-activity` (see `api/github-activity.ts`).
 */

export interface ContributionDay {
  /** `YYYY-MM-DD`. */
  date: string;
  count: number;
}

export interface GitHubRepo {
  name: string;
  url: string;
  description: string | null;
  /** ISO time of the last push. */
  pushedAt: string;
  stars: number;
  language: string | null;
}

export interface GitHubActivityData {
  login: string;
  totalContributions: number;
  /** One entry per day for the last year, oldest first. */
  days: ContributionDay[];
  /** Public, non-fork repos, newest push first. */
  repos: GitHubRepo[];
  updatedAt: string;
}

export type GitHubActivityState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; data: GitHubActivityData };
