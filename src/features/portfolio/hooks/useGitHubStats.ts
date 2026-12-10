import { useCallback, useEffect, useState } from 'react';

import { fetchGitHubStats } from '../services/githubStats.service';
import type { GitHubStatsResponse } from '../types/github.types';

import { useLoading } from '@/app/providers/LoadingContext';

export interface UseGitHubStatsOptions {
  /** When true, surfaces fetch errors as a user-facing message (GithubMetrics). */
  reportError?: boolean;
}

export function useGitHubStats(options: UseGitHubStatsOptions = {}) {
  const { reportError = false } = options;
  const [stats, setStats] = useState<GitHubStatsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const { resolveTask } = useLoading();

  // Stores a finished fetch. Only ever called once the response has arrived.
  const applyResult = useCallback(
    ({ data, error: fetchError }: Awaited<ReturnType<typeof fetchGitHubStats>>) => {
      if (fetchError) {
        console.error('GitHub Metrics Error:', fetchError);
        setError(reportError ? 'Metrics temporarily unavailable' : null);
        setStats(null);
      } else {
        setError(null);
        setStats(data);
      }
      setLoading(false);
    },
    [reportError],
  );

  // Initial load: `loading` already starts true, so nothing is set
  // synchronously here; state only changes once the response arrives, and a
  // response that lands after unmount is dropped.
  useEffect(() => {
    let current = true;
    void fetchGitHubStats().then((result) => {
      // The app-wide loader waits on this task, so always release it.
      resolveTask('github-stats');
      if (current) applyResult(result);
    });
    return () => {
      current = false;
    };
  }, [applyResult, resolveTask]);

  // Manual retry (from a click), so showing the spinner straight away is fine.
  const refetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    applyResult(await fetchGitHubStats());
    resolveTask('github-stats');
  }, [applyResult, resolveTask]);

  return { stats, loading, error, refetch };
}
