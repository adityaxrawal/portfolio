/**
 * @file Projects.tsx
 * @description "04 · Projects": filter buttons, the bento grid of project
 * cards, the planned research bench and GitHub activity. Copy comes from
 * `projects.data.ts`; activity, repo lists and "updated" dates come live from
 * GitHub through `useGitHubActivity`, fetched once here and shared.
 */
import { useEffect, useMemo, useRef, useState } from 'react';

import ProjectCard from './components/ProjectCard';
import ResearchBench from './components/ResearchBench';
import GitHubActivity from './github/GitHubActivity';
import { useGitHubActivity } from './github/useGitHubActivity';
import { PROJECT_FILTERS, PROJECTS, PROJECTS_SECTION } from './projects.data';
import type { ProjectFilter } from './projects.types';

import {
  Eyebrow,
  Heading,
  Lede,
} from '@/features/sky/shared/components/SectionHead';
import { useMotion } from '@/features/sky/shared/lib/motion';
import { ScrollTrigger } from '@/features/sky/shared/lib/scroll';
import { spotlight } from '@/features/sky/shared/lib/spotlight';

type FilterId = ProjectFilter['id'];

export default function Projects() {
  const { animate, fine } = useMotion();
  const [filter, setFilter] = useState<FilterId>('all');
  const [popKey, setPopKey] = useState(0);
  const first = useRef(true);
  const github = useGitHubActivity();

  // Last push per repo name, for each card's "updated" date.
  const pushedAt = useMemo(() => {
    if (github.status !== 'ready') return new Map<string, string>();
    return new Map(github.data.repos.map((r) => [r.name, r.pushedAt]));
  }, [github]);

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
              pushedAt={pushedAt.get(p.repo)}
              hidden={!shown(p.category)}
              pop={animate && popKey > 0 && shown(p.category)}
            />
          ))}
          <ResearchBench hidden={!shown('quant')} />
          <GitHubActivity state={github} />
        </div>
      </div>
    </section>
  );
}
