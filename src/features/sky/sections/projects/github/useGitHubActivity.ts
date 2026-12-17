/**
 * @file useGitHubActivity.ts
 * @description Loads live GitHub activity once per mount. The card shows its
 * own loading and error states, so the page never waits on GitHub.
 */
import { useEffect, useState } from 'react';

import { fetchGitHubActivity } from './github.service';
import type { GitHubActivityState } from './github.types';

export function useGitHubActivity(): GitHubActivityState {
  const [state, setState] = useState<GitHubActivityState>({
    status: 'loading',
  });

  useEffect(() => {
    const controller = new AbortController();
    void fetchGitHubActivity(controller.signal).then((data) => {
      if (controller.signal.aborted) return;
      setState(data ? { status: 'ready', data } : { status: 'error' });
    });
    return () => controller.abort();
  }, []);

  return state;
}
