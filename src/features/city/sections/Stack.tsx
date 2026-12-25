import {
  siApachekafka,
  siCplusplus,
  siDocker,
  siFastapi,
  siNextdotjs,
  siNodedotjs,
  siPostgresql,
  siPython,
  siReact,
  siRust,
  siTypescript,
  type SimpleIcon,
} from 'simple-icons';

import { SECTIONS, SKILLS } from '../data/site.data';

/** Brand icons from simple-icons, by the skill names used in site.data.ts. */
const ICONS: Record<string, SimpleIcon> = {
  React: siReact,
  TypeScript: siTypescript,
  'Next.js': siNextdotjs,
  Python: siPython,
  FastAPI: siFastapi,
  'Node.js': siNodedotjs,
  PostgreSQL: siPostgresql,
  Kafka: siApachekafka,
  Docker: siDocker,
  Rust: siRust,
  'C++ (learning)': siCplusplus,
};

/** Brand colours that are too dark to see on the page get the page's ink instead. */
const colourFor = (hex: string) => {
  const n = parseInt(hex, 16);
  const lum =
    0.2126 * ((n >> 16) & 255) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255);
  return lum < 70 ? 'var(--ink)' : `#${hex}`;
};

function SkillIcon({ name }: { name: string }) {
  const icon = ICONS[name];
  if (!icon) {
    // AWS Lambda has no icon in the set, so it gets a plain lambda.
    return (
      <span className="skillicon lambda" aria-hidden="true">
        λ
      </span>
    );
  }
  return (
    <svg
      className="skillicon"
      viewBox="0 0 24 24"
      aria-hidden="true"
      fill={colourFor(icon.hex)}
    >
      <path d={icon.path} />
    </svg>
  );
}

export default function Stack() {
  return (
    <section className="band" id="skills">
      <div className="wrap">
        <h2>{SECTIONS.skills.title}</h2>
        <div className="skills">
          {SKILLS.map(([group, items]) => (
            <div key={group} className="skillgroup">
              <h3>{group}</h3>
              <ul>
                {items.map((s) => (
                  <li key={s}>
                    <SkillIcon name={s} />
                    {s}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
