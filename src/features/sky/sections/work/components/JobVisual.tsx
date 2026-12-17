/**
 * @file JobVisual.tsx
 * @description Picks the diagram for a job in the flight log. The kind is set
 * per job in `work.data.ts`; colours come from the job's `color`.
 */
import type { Job } from '../work.types';

import { BeforeAfter, Dashboard, RequestFlow, ServiceMap } from './visuals';

export default function JobVisual({ job }: { job: Job }) {
  const v = job.visual;
  return (
    <div className="vis">
      <div className="cap">{v.caption}</div>
      {v.kind === 'serviceMap' && <ServiceMap v={v} color={job.color} />}
      {v.kind === 'beforeAfter' && <BeforeAfter v={v} />}
      {v.kind === 'requestFlow' && <RequestFlow v={v} color={job.color} />}
      {v.kind === 'dashboard' && <Dashboard v={v} color={job.color} />}
    </div>
  );
}
