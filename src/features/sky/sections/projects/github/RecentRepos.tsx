/**
 * @file RecentRepos.tsx
 * @description The owner's most recently pushed public repositories.
 */
import { fullDay } from './githubFormat';
import type { GitHubRepo } from './github.types';

export default function RecentRepos({
  repos,
  limit = 5,
}: {
  repos: GitHubRepo[];
  limit?: number;
}) {
  return (
    <ul className="recent">
      {repos.slice(0, limit).map((r) => (
        <li key={r.name}>
          <a href={r.url} target="_blank" rel="noopener noreferrer">
            {r.name}
          </a>
          <span>{fullDay(r.pushedAt)}</span>
        </li>
      ))}
    </ul>
  );
}
