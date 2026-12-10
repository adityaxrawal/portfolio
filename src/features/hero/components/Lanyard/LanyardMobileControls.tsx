import { m } from 'framer-motion';
import { HiChevronDown, HiChevronUp } from 'react-icons/hi';

interface ControlProps {
  /** Shown, focusable and announced only in the matching lanyard state. */
  visible: boolean;
  onActivate: () => void;
}

/** Small tab at the top of the hero that drops the ID card back down (mobile). */
export function LanyardPullTab({ visible, onActivate }: ControlProps) {
  return (
    <m.button
      type="button"
      className="lanyard-pull-tab"
      initial={{ opacity: 0, y: -20 }}
      animate={{
        opacity: visible ? 1 : 0,
        y: visible ? 0 : -20,
        pointerEvents: visible ? 'auto' : 'none',
      }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      tabIndex={visible ? 0 : -1}
      aria-hidden={!visible}
      aria-label="Show ID card"
      onClick={onActivate}
    >
      <HiChevronDown size={20} aria-hidden="true" />
    </m.button>
  );
}

/** "Snap up" button under the dropped ID card that retracts it (mobile). */
export function LanyardDismissButton({ visible, onActivate }: ControlProps) {
  return (
    <m.button
      type="button"
      className="lanyard-dismiss-btn"
      initial={{ opacity: 0 }}
      animate={{
        opacity: visible ? 1 : 0,
        pointerEvents: visible ? 'auto' : 'none',
      }}
      transition={{
        duration: visible ? 0.25 : 0.15,
        ease: visible ? 'easeOut' : 'easeIn',
      }}
      tabIndex={visible ? 0 : -1}
      aria-hidden={!visible}
      aria-label="Hide ID card"
      onClick={onActivate}
    >
      <span>Snap up</span>
      <HiChevronUp size={16} aria-hidden="true" />
    </m.button>
  );
}
