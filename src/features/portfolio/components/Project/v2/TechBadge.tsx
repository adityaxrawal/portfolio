/**
 * TechBadge — Three display modes:
 *   TechIconBadge  — colored chip with 2-letter abbreviation (for featured cards)
 *   TechDot        — solid colored circle only, no text (for table stack column)
 *   TechStack      — legacy text pill row (still exported for backward compat)
 */

import { TECH_COLORS, TECH_ICONS } from './techBrand';

// ─── Tech Icon Badge (featured cards) ────────────────────────────────────────

interface TechIconBadgeProps {
  name: string;
}

/**
 * Colored chip showing the brand icon. Used in featured cards.
 */
export function TechIconBadge({ name }: TechIconBadgeProps) {
  const color = TECH_COLORS[name] ?? '#9CA3AF';
  const IconComponent = TECH_ICONS[name];

  return (
    <span
      className="proj-tech-icon-badge"
      style={{
        backgroundColor: `${color}18`,
        borderColor: `${color}40`,
        color,
      }}
      title={name}
      aria-label={name}
    >
      {IconComponent ? (
        <IconComponent size={12} />
      ) : (
        name.slice(0, 2).toUpperCase()
      )}
    </span>
  );
}

/**
 * Row of up to `max` TechIconBadges + overflow counter. For featured cards.
 */
export function TechIconRow({
  stack,
  max = 3,
}: {
  stack: string[];
  max?: number;
}) {
  const visible = stack.slice(0, max);
  const overflow = stack.length - max;

  return (
    <div className="proj-tech-icon-row">
      {visible.map((tech) => (
        <TechIconBadge key={tech} name={tech} />
      ))}
      {overflow > 0 && (
        <span
          className="proj-tech-icon-more"
          aria-label={`${overflow} more technologies`}
        >
          +{overflow}
        </span>
      )}
    </div>
  );
}

// ─── Tech Dot (table stack column) ───────────────────────────────────────────

interface TechDotProps {
  name: string;
}

/**
 * Solid colored circle with the brand icon. Used in the table stack column.
 */
export function TechDot({ name }: TechDotProps) {
  const color = TECH_COLORS[name] ?? '#9CA3AF';
  const IconComponent = TECH_ICONS[name];

  return (
    <span
      className="proj-tech-dot-circle"
      style={{ backgroundColor: color }}
      title={name}
      aria-label={name}
    >
      {IconComponent ? (
        <IconComponent size={8} color="#fff" />
      ) : (
        name.slice(0, 1)
      )}
    </span>
  );
}

/**
 * Row of up to `max` TechDots + overflow counter. For the table stack column.
 */
export function TechDotRow({
  stack,
  max = 3,
}: {
  stack: string[];
  max?: number;
}) {
  const visible = stack.slice(0, max);
  const overflow = stack.length - max;

  return (
    <div className="proj-tech-dot-row">
      {visible.map((tech) => (
        <TechDot key={tech} name={tech} />
      ))}
      {overflow > 0 && (
        <span className="proj-tech-dot-more" aria-label={`${overflow} more`}>
          +{overflow}
        </span>
      )}
    </div>
  );
}

// ─── Legacy: text pill TechStack (kept for any remaining usages) ─────────────

interface TechBadgeProps {
  name: string;
  variant?: 'default' | 'compact';
}

export function TechBadge({ name, variant = 'default' }: TechBadgeProps) {
  const color = TECH_COLORS[name] ?? '#9CA3AF';
  const isExtra = name.startsWith('+');

  return (
    <span
      className={`proj-tech-badge ${variant === 'compact' ? 'proj-tech-badge-compact' : ''} ${isExtra ? 'proj-tech-badge-extra' : ''}`}
    >
      <span
        className="proj-tech-dot"
        style={{ backgroundColor: color }}
        aria-hidden="true"
      />
      {name}
    </span>
  );
}

export function TechStack({
  stack,
  max = 4,
  variant = 'default',
}: {
  stack: string[];
  max?: number;
  variant?: 'default' | 'compact';
}) {
  const visible = stack.slice(0, max);
  const overflow = stack.length - max;

  return (
    <div className="proj-tech-stack">
      {visible.map((tech) => (
        <TechBadge key={tech} name={tech} variant={variant} />
      ))}
      {overflow > 0 && <TechBadge name={`+${overflow}`} variant={variant} />}
    </div>
  );
}
