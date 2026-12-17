/**
 * @file SkillClouds.tsx
 * @description "06 · Skills": skill clusters drawn as clouds, strengths and
 * what's on the runway now. Edit `skills.data.ts`.
 */
import type { CSSProperties } from 'react';

import { SKILL_ICONS } from './components/skillIcons';
import { RUNWAY, SKILL_CLOUDS, SKILLS_SECTION, STRENGTHS } from './skills.data';
import type { SkillCloud } from './skills.types';

import {
  Eyebrow,
  Heading,
  Lede,
} from '@/features/sky/shared/components/SectionHead';


/** Cloud outlines cycle through these shapes. */
const SHAPES = ['cr2', 'cr3', 'cr4', 'cr5'];
/** Staggered bob delays so the clouds drift out of step. */
const DELAYS = ['0s', '-1.5s', '-3s', '-4.5s', '-2.2s'];

/** "04", or "04+1" when some skills are still being learned. */
function countLabel(cloud: SkillCloud): string {
  const learning = cloud.skills.filter((s) => /learning/i.test(s.name)).length;
  const known = String(cloud.skills.length - learning).padStart(2, '0');
  return learning ? `${known}+${learning}` : known;
}

export default function SkillClouds() {
  return (
    <section id="skills">
      <div className="wrap pad">
        <Eyebrow text={SKILLS_SECTION.eyebrow} />
        <Heading
          title={SKILLS_SECTION.title}
          accent={SKILLS_SECTION.titleAccent}
        />
        <Lede text={SKILLS_SECTION.lede} />
        <div className="sclouds">
          {SKILL_CLOUDS.map((cloud, i) => {
            const shape = cloud.dark ? 'cr5' : SHAPES[i % SHAPES.length];
            return (
              <div
                key={cloud.title}
                className={`sc${cloud.dark ? ' q' : ''} ${shape}`}
                data-r
                style={{ '--dl': DELAYS[i % DELAYS.length] } as CSSProperties}
              >
                <h3>
                  {cloud.title} <i>{countLabel(cloud)}</i>
                </h3>
                <p>{cloud.note}</p>
                <div className="chips">
                  {cloud.skills.map((s) => {
                    const Icon = SKILL_ICONS[s.icon];
                    return (
                      <span key={s.name}>
                        {Icon && <Icon className="ic" aria-hidden="true" />}
                        {s.name}
                      </span>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
        <div className="strengths" data-r>
          {STRENGTHS.map((s) => (
            <span key={s}>{s}</span>
          ))}
        </div>
        <div className="runway" data-r>
          <h3>{SKILLS_SECTION.runwayTitle}</h3>
          <div className="rw">
            {RUNWAY.map((r) => (
              <div key={r.title}>
                <b>{r.title}</b>
                {r.note}
              </div>
            ))}
          </div>
          <div className="lights" aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}
