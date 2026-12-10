/**
 * AllSystemsTable — "ALL SYSTEMS LAB" table.
 * Stack column: icon dots only (colored circles with 2-letter abbr), max 3, no text labels.
 */

import {
  ChevronRight,
  BarChart2,
  Monitor,
  Bot,
  Users,
  TrendingDown,
  ShoppingCart,
  Rocket,
} from 'lucide-react';
import type { ComponentType } from 'react';

import type { ProjectItem } from '../../../constants/projects.constants';

import { ProjectSparkline } from './ProjectSparkline';
import { ProjectStatusBadge } from './ProjectStatusBadge';
import { TechDotRow } from './TechBadge';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const TABLE_ICONS: Record<string, ComponentType<any>> = {
  'delta-exchange-dashboard': BarChart2,
  'macos-battery-monitor': Monitor,
  'antigravity-quota-monitor': Bot,
  'user-management-api': Users,
  'stock-data-filtering': TrendingDown,
  'ecommerce-app': ShoppingCart,
};

const SPARKLINE_COLOR: Record<string, string> = {
  LIVE: '#27AE60',
  IN_PROGRESS: '#F97316',
  EXPERIMENTAL: '#3B82F6',
  ARCHIVED: '#9CA3AF',
};

interface AllSystemsTableProps {
  projects: ProjectItem[];
}

export function AllSystemsTable({ projects }: AllSystemsTableProps) {
  const nonFeatured = projects.filter((p) => !p.isFeatured);

  return (
    <div className="proj-table-section">
      {/* Section header */}
      <div className="proj-section-header">
        <div className="proj-section-label">
          <span>ALL SYSTEMS LAB</span>
          <span className="proj-section-dot" aria-hidden="true" />
        </div>
        <a
          href="https://github.com/adityaxrawal"
          target="_blank"
          rel="noopener noreferrer"
          className="proj-view-all-link"
          aria-label="Explore all systems on GitHub"
        >
          Explore all systems
          <ChevronRight size={13} aria-hidden="true" />
        </a>
      </div>

      {/* Table-styled list: each row is one link, so it's a list of links for
          assistive tech; the column header row is visual only. */}
      <div className="proj-table">
        {/* Column headers (visual only) */}
        <div className="proj-table-head" aria-hidden="true">
          <span className="proj-th proj-th-system">SYSTEM</span>
          <span className="proj-th proj-th-type">TYPE</span>
          <span className="proj-th proj-th-stack">STACK</span>
          <span className="proj-th proj-th-status">STATUS</span>
          <span className="proj-th proj-th-activity">LAST ACTIVITY</span>
        </div>

        {/* Rows */}
        <ul className="proj-table-body" aria-label="All systems">
          {nonFeatured.map((project) => {
            const IconComponent = TABLE_ICONS[project.id] ?? Rocket;
            const sparkColor = SPARKLINE_COLOR[project.status] ?? '#27AE60';

            return (
              <li key={project.id}>
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="proj-table-row"
                  aria-label={`${project.name} — ${project.status}`}
                >
                  {/* System: icon + name + desc */}
                  <div className="proj-td proj-td-system">
                    <span className="proj-row-icon" aria-hidden="true">
                      <IconComponent size={20} strokeWidth={1.5} />
                    </span>
                    <div className="proj-row-info">
                      <span className="proj-row-name">{project.name}</span>
                      <span className="proj-row-desc">
                        {project.description}
                      </span>
                    </div>
                  </div>

                  {/* Type */}
                  <div className="proj-td proj-td-type">
                    <span className="proj-type-label">
                      {project.type ?? '—'}
                    </span>
                  </div>

                  {/* Stack — icon dots only, no labels, max 3 */}
                  <div className="proj-td proj-td-stack">
                    <TechDotRow stack={project.stack} max={3} />
                  </div>

                  {/* Status */}
                  <div className="proj-td proj-td-status">
                    <ProjectStatusBadge status={project.status} />
                  </div>

                  {/* Last Activity */}
                  <div className="proj-td proj-td-activity">
                    <ProjectSparkline
                      data={project.sparklineData}
                      color={sparkColor}
                      width={48}
                      height={18}
                    />
                    <span className="proj-activity-time">
                      {project.lastActivity}
                    </span>
                  </div>
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
