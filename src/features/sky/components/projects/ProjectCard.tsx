/**
 * @file ProjectCard.tsx
 * @description One card in the projects grid. Its size, status and
 * illustration come from the project's entry in `data/projects.ts`.
 */
import type { Project, ProjectStatus } from '../../types';

import {
  EventFeed,
  Formulas,
  LedgerChart,
  MonteCarloMini,
  MonthlyBars,
  Reconcile,
  Stages,
} from './ProjectVisuals';

const STATUS: Record<ProjectStatus, { cls: string; label: string }> = {
  active: { cls: 'live', label: 'ACTIVE' },
  built: { cls: 'done', label: 'BUILT' },
  prototype: { cls: 'exp', label: 'PROTOTYPE' },
  planned: { cls: 'plan', label: 'PLANNED' },
};

const SIZE: Record<Project['size'], string> = {
  feature: 'pc f2 beam',
  wide: 'pc w2',
  normal: 'pc',
};

function Visual({ p }: { p: Project }) {
  switch (p.visual) {
    case 'equityPipeline':
      return (
        <>
          <Stages />
          <LedgerChart />
          <div className="wfl">
            <span>
              <i style={{ background: '#12b981' }} />
              survived costs
            </span>
            <span>
              <i style={{ background: '#ef5b5b' }} />
              failed after costs
            </span>
            <span>signal t-stat, NIFTY 500, 2011–2025</span>
          </div>
        </>
      );
    case 'monteCarlo':
      return <MonteCarloMini />;
    case 'eventFeed':
      return <EventFeed flow={p.flow} sampleNote={p.sampleNote} />;
    case 'monthlyBars':
      return <MonthlyBars sampleNote={p.sampleNote} />;
    case 'reconcile':
      return <Reconcile />;
    case 'formulas':
      return <Formulas />;
    default:
      return null;
  }
}

export default function ProjectCard({
  project: p,
  hidden,
  pop,
}: {
  project: Project;
  hidden: boolean;
  pop: boolean;
}) {
  const st = STATUS[p.status];
  const cls = [SIZE[p.size], hidden && 'hide', pop && 'pop']
    .filter(Boolean)
    .join(' ');
  return (
    <a
      className={cls}
      data-c={p.category}
      href={p.url}
      target="_blank"
      rel="noopener noreferrer"
    >
      <div className="top">
        <span className={`st ${st.cls}`}>{st.label}</span>
        <span className="upd">{p.updated}</span>
      </div>
      <h3>{p.title}</h3>
      <p>{p.description}</p>
      <Visual p={p} />
      {p.facts && (
        <div className="kv">
          {p.facts.map((f) => (
            <div key={f.label}>
              <b>{f.value}</b>
              {f.label}
            </div>
          ))}
        </div>
      )}
      {p.marquee && (
        <div className="marq" aria-label="Strategy plugins">
          <div className="mq">
            {p.marquee.map((m) => (
              <span key={m}>{m}</span>
            ))}
            <span aria-hidden="true" style={{ display: 'contents' }}>
              {p.marquee.map((m) => (
                <span key={m}>{m}</span>
              ))}
            </span>
          </div>
        </div>
      )}
      <div className="stack">
        {p.stack.map((s) => (
          <span key={s}>{s}</span>
        ))}
      </div>
      {p.size === 'feature' && (
        <span className="go" aria-hidden="true">
          →
        </span>
      )}
    </a>
  );
}
