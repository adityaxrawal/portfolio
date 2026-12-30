import { useCallback, useSyncExternalStore } from 'react';

import { parseTopicFilter } from '../lib/notes.utils';
import type { TopicFilter } from '../types';

const FILTER_EVENT = 'notes:filter-change';

function getTopicSnapshot(): TopicFilter {
  if (typeof window === 'undefined') return 'all';
  const params = new URLSearchParams(window.location.search);
  return parseTopicFilter(params.get('topic'));
}

function subscribe(callback: () => void): () => void {
  if (typeof window === 'undefined') return () => undefined;
  window.addEventListener('popstate', callback);
  window.addEventListener(FILTER_EVENT, callback);
  return () => {
    window.removeEventListener('popstate', callback);
    window.removeEventListener(FILTER_EVENT, callback);
  };
}

/**
 * URL-synced topic filter backed by `?topic=` via `replaceState`.
 * Uses `useSyncExternalStore` so rapid clicks, popstate, and StrictMode stay race-free.
 */
export function useNotesFilter(): readonly [
  TopicFilter,
  (next: TopicFilter) => void,
] {
  const topic = useSyncExternalStore(
    subscribe,
    getTopicSnapshot,
    (): TopicFilter => 'all',
  );

  const setTopic = useCallback((next: TopicFilter) => {
    if (typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    if (next === 'all') {
      url.searchParams.delete('topic');
    } else {
      url.searchParams.set('topic', next);
    }
    const nextHref = `${url.pathname}${url.search}${url.hash}`;
    const currentHref = `${window.location.pathname}${window.location.search}${window.location.hash}`;
    if (nextHref === currentHref) return;
    window.history.replaceState(null, '', nextHref);
    window.dispatchEvent(new Event(FILTER_EVENT));
  }, []);

  return [topic, setTopic] as const;
}
