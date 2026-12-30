import { Fragment } from 'react';

import type { FlowStep } from '../../types';

interface FlowPipelineBlockProps {
  readonly label: string;
  readonly badge: string;
  readonly steps: readonly FlowStep[];
}

export function FlowPipelineBlock({
  label,
  badge,
  steps,
}: FlowPipelineBlockProps) {
  return (
    <div className="np-flow-box" aria-label={label}>
      <p className="np-flow-label">
        <span>{label}</span>
        <span className="np-pill-local">{badge}</span>
      </p>
      <ol className="np-flow-steps">
        {steps.map((step, index) => (
          <Fragment key={step.label}>
            {index > 0 && (
              <li className="arrow" aria-hidden="true">
                →
              </li>
            )}
            <li
              className={`step${step.tone === 'vault' ? ' step--vault' : ''}`}
            >
              {step.label}
            </li>
          </Fragment>
        ))}
      </ol>
    </div>
  );
}
