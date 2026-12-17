/**
 * @file useGitHubActivity.ts
 * @description Loads live GitHub activity once per mount and releases the
 * app-wide loader's `github-stats` wait whether or not the request worked.
 */
import { useEffect, useState } from 'react';

import { fetchGitHubActivity } from './github.service';
import type { GitHubActivityState } from './github.types';

import { useLoading } from '@/app/providers/LoadingContext';

export function useGitHubActivity(): GitHubActivityState {
  const [state, setState] = useState<GitHubActivityState>({
    status: 'loading',
  });
  const { resolveTask } = useLoading();

  useEffect(() => {
    const controller = new AbortController();
    void fetchGitHubActivity(controller.signal).then((data) => {
      resolveTask('github-stats');
      if (controller.signal.aborted) return;
      setState(data ? { status: 'ready', data } : { status: 'error' });
    });
    return () => controller.abort();
  }, [resolveTask]);

  return state;
}
