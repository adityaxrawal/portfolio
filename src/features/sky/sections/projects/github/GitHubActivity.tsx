/**
 * @file GitHubActivity.tsx
 * @description The GitHub card in the project bento: a year of
 * contributions, totals worked out from those days and the recently pushed
 * repos. Everything comes from live GitHub data (see `useGitHubActivity`);
 * while it loads, or if GitHub can't be reached, the card says so instead of
 * showing numbers.
 */
import { useMemo, useRef } from 'react';

import ContributionGrid from './ContributionGrid';
import type { GitHubActivityState } from './github.types';
import RecentRepos from './RecentRepos';

import Counter from '@/features/sky/shared/components/Counter';
import { fmt, longestStreak } from '@/features/sky/shared/lib/math';
import { useSeenOnce } from '@/features/sky/shared/lib/motion';
import { OWNER } from '@/features/sky/shared/owner.data';

const MUTED = { color: '#8fb0d3' };

export default function GitHubActivity({
  state,
}: {
  state: GitHubActivityState;
}) {
  const ref = useRef<HTMLElement>(null);
  const seen = useSeenOnce(ref, 0.2);
  const data = state.status === 'ready' ? state.data : null;

  const totals = useMemo(() => {
    if (!data) return null;
    const counts = data.days.map((d) => d.count);
    return {
      total: data.totalContributions,
      streak: longestStreak(counts),
      active: counts.filter((n) => n > 0).length,
    };
  }, [data]);

  return (
    <article className={seen ? 'pc gh on' : 'pc gh'} data-c="all" ref={ref}>
      <div className="top">
        <span
          className="st"
          style={{ background: '#173a60', color: '#cfe3fa' }}
        >
          GITHUB ACTIVITY
        </span>
        <a
          className="upd"
          style={MUTED}
          href={`https://github.com/${OWNER.githubUser}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          @{OWNER.githubUser} ↗
        </a>
      </div>
      {!data || !totals ? (
        <p className="note" style={MUTED} aria-live="polite">
          {state.status === 'loading'
            ? 'Loading activity from GitHub…'
            : "GitHub activity can't be loaded right now."}
        </p>
      ) : (
        <div className="ghrow">
          <div>
            <h3>A year of contributions</h3>
            <ContributionGrid
              days={data.days}
              cardRef={ref}
              summary={`Contributions per day over the last year: ${fmt(totals.total)} on ${totals.active} days, best streak ${totals.streak} days`}
            />
            <div className="ghs">
              <div>
                <Counter value={totals.total} />
                contributions
              </div>
              <div>
                <Counter value={totals.streak} />
                day best streak
              </div>
              <div>
                <Counter value={totals.active} />
                active days
              </div>
            </div>
            <p className="note" style={{ ...MUTED, margin: '10px 0 0' }}>
              Live from GitHub: commits, pull requests, issues and reviews.
            </p>
          </div>
          <div>
            <h3 style={{ fontSize: 18 }}>Recently pushed</h3>
            <RecentRepos repos={data.repos} />
          </div>
        </div>
      )}
    </article>
  );
}
