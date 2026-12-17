/**
 * @file ResearchBench.tsx
 * @description Planned research repos, drawn as dashed cards. Edit
 * `PLANNED_PROJECTS` in `data/projects.ts`.
 */
import { PLANNED_PROJECTS, PROJECTS_SECTION } from '../../data/projects';

export default function ResearchBench({ hidden }: { hidden: boolean }) {
  if (PLANNED_PROJECTS.length === 0) return null;
  return (
    <div className={hidden ? 'bench hide' : 'bench'} data-c="quant">
      <div className="bench-h">
        <span className="st plan">PLANNED</span>
        <h3>Research bench</h3>
        <p>{PROJECTS_SECTION.benchNote}</p>
      </div>
      <div className="bcards">
        {PLANNED_PROJECTS.map((p) => (
          <div className="bc" key={p.name}>
            <b>{p.name}</b>
            <p>{p.description}</p>
            <div className="stack">
              {p.stack.map((s) => (
                <span key={s}>{s}</span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
