import { useRef, type KeyboardEvent } from 'react';

import { TOPIC_LABELS } from '../data/notes.data';
import type { TopicFilter } from '../types';

const FILTER_ORDER: readonly TopicFilter[] = [
  'all',
  'research',
  'systems',
  'frontend',
];

interface TopicFilterBarProps {
  readonly activeTopic: TopicFilter;
  readonly counts: Record<TopicFilter, number>;
  readonly onChange: (topic: TopicFilter) => void;
}

export function TopicFilterBar({
  activeTopic,
  counts,
  onChange,
}: TopicFilterBarProps) {
  const buttonRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const handleKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    let nextIndex = -1;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      nextIndex = (index + 1) % FILTER_ORDER.length;
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      nextIndex = (index - 1 + FILTER_ORDER.length) % FILTER_ORDER.length;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = FILTER_ORDER.length - 1;
    }
    if (nextIndex === -1) return;
    event.preventDefault();
    const nextTopic = FILTER_ORDER[nextIndex];
    onChange(nextTopic);
    buttonRefs.current[nextIndex]?.focus();
  };

  return (
    <div
      className="np-filter-bar"
      role="radiogroup"
      aria-label="Filter notes by topic"
    >
      {FILTER_ORDER.map((topic, index) => {
        const checked = topic === activeTopic;
        const label = topic === 'all' ? 'All' : TOPIC_LABELS[topic];
        return (
          <button
            key={topic}
            ref={(el) => {
              buttonRefs.current[index] = el;
            }}
            type="button"
            role="radio"
            aria-checked={checked}
            tabIndex={checked ? 0 : -1}
            className="np-filter-chip"
            onClick={() => onChange(topic)}
            onKeyDown={(e) => handleKeyDown(e, index)}
          >
            {label} <span>{counts[topic]}</span>
          </button>
        );
      })}
    </div>
  );
}
