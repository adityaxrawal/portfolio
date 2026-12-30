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

import { SECTIONS, SKILL_TIERS, SKILLS } from '../data/site.data';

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

/** Keep brand colours readable on both light and dark chip surfaces. */
const colourFor = (hex: string) => {
  const n = parseInt(hex, 16);
  const lum =
    0.2126 * ((n >> 16) & 255) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255);
  if (lum < 70) return 'var(--ink)';
  // Mid-dark blues/teals (e.g. PostgreSQL, Python, Docker) lose contrast on #111b2e.
  if (lum < 145) {
    return `light-dark(#${hex}, color-mix(in srgb, #${hex} 58%, #ffffff))`;
  }
  return `#${hex}`;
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
      style={{ fill: colourFor(icon.hex) }}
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
                {items.map((s) => {
                  const tier = SKILL_TIERS[s];
                  return (
                    <li key={s} title={tier ? `${s} — ${tier}` : s}>
                      <SkillIcon name={s} />
                      <span>{s}</span>
                      {tier && tier !== 'learning' && (
                        <small className="skilltier">{tier}</small>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
