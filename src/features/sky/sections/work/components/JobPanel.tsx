/**
 * @file JobPanel.tsx
 * @description One ticket in the flight log: stub with code and dates, what
 * was done, the tech, and a diagram.
 */
import type { CSSProperties } from 'react';

import type { Job } from '../work.types';

import JobVisual from './JobVisual';

export default function JobPanel({
  job,
  index,
  on,
}: {
  job: Job;
  /** Position in the log; the flight log uses it to light the ticket. */
  index: number;
  on: boolean;
}) {
  return (
    <article
      data-job={index}
      className={on ? 'panel on' : 'panel'}
      style={{ '--c': job.color } as CSSProperties}
      aria-label={`${job.company}, ${job.start} to ${job.end}`}
    >
      <div className="stub">
        <div className="code">{job.code}</div>
        <div className="yrs">
          {job.start}
          <br />
          {job.end}
        </div>
      </div>
      <div className="body">
        <div>
          <h3>
            <a href={job.companyUrl} target="_blank" rel="noopener noreferrer">
              {job.company}
            </a>
          </h3>
          <p className="role">{job.role}</p>
          <ul>
            {job.points.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
          <div className="chips">
            {job.chips.map((c) => (
              <span key={c}>{c}</span>
            ))}
          </div>
        </div>
        <JobVisual job={job} />
      </div>
    </article>
  );
}
