/**
 * @file Projects.tsx
 * @description "04 · Projects": filter buttons, the bento grid of project
 * cards, the planned research bench and GitHub activity. Everything shown
 * comes from `data/projects.ts` and `data/github.ts`.
 */
import { useEffect, useRef, useState } from 'react';

import {
  PROJECT_FILTERS,
  PROJECTS,
  PROJECTS_SECTION,
} from '../../data/projects';
import { useMotion } from '../../lib/motion';
import { ScrollTrigger } from '../../lib/scroll';
import { spotlight } from '../../lib/spotlight';
import type { ProjectFilter } from '../../types';
import { Eyebrow, Heading, Lede } from '../common/SectionHead';

import GitHubActivity from './GitHubActivity';
import ProjectCard from './ProjectCard';
import ResearchBench from './ResearchBench';

type FilterId = ProjectFilter['id'];

export default function Projects() {
  const { animate, fine } = useMotion();
  const [filter, setFilter] = useState<FilterId>('all');
  const [popKey, setPopKey] = useState(0);
  const first = useRef(true);

  // Cards change height when filtered; let scroll triggers re-measure.
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const id = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(id);
  }, [filter]);

  const choose = (id: FilterId) => {
    setFilter(id);
    setPopKey((k) => k + 1);
  };
  const shown = (c: string) => filter === 'all' || c === filter;

  return (
    <section id="projects">
      <div className="wrap pad">
        <Eyebrow text={PROJECTS_SECTION.eyebrow} />
        <Heading
          title={PROJECTS_SECTION.title}
          accent={PROJECTS_SECTION.titleAccent}
        />
        <Lede text={PROJECTS_SECTION.lede} />
        <div className="filters" role="group" aria-label="Filter projects">
          {PROJECT_FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              aria-pressed={filter === f.id}
              onClick={() => choose(f.id)}
            >
              {f.label}
            </button>
          ))}
        </div>
        <div
          className="bento"
          onPointerMove={fine ? (e) => spotlight(e, '.pc') : undefined}
        >
          {PROJECTS.map((p) => (
            <ProjectCard
              key={`${p.id}-${shown(p.category) ? popKey : 'h'}`}
              project={p}
              hidden={!shown(p.category)}
              pop={animate && popKey > 0 && shown(p.category)}
            />
          ))}
          <ResearchBench hidden={!shown('quant')} />
          <GitHubActivity />
        </div>
      </div>
    </section>
  );
}
