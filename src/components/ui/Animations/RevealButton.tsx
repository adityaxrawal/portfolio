import { m, useInView, type MotionProps } from 'framer-motion';
import { useMemo, useRef, ReactNode, ElementType } from 'react';

import { useIsSlideActive } from '../SnapLayout/SlideActiveContext';
import './Animations.css';

interface Props {
  children: ReactNode;
  delay?: number;
  className?: string;
  as?: ElementType;
}

export const RevealButton = ({ children, delay = 0, className = '', as = 'div' }: Props) => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-10px' });
  const isSlideActive = useIsSlideActive();

  const shouldAnimate = isInView && isSlideActive;

  // Create the motion component once per `as` value. Calling m.create on every
  // render would produce a new component type each time, remounting the subtree.
  const MotionTag = useMemo(
    () =>
      m.create(as as Parameters<typeof m.create>[0]) as React.ComponentType<
        MotionProps & { className?: string; ref?: React.Ref<HTMLElement> }
      >,
    [as],
  );

  return (
    <MotionTag
      ref={ref}
      className={`reveal-btn-wrapper ${className}`}
      initial={{ opacity: 0, scale: 0.8, y: 10 }}
      animate={shouldAnimate ? { opacity: 1, scale: 1, y: 0 } : {}}
      transition={{
        delay,
        type: 'spring',
        stiffness: 400,
        damping: 15,
      }} // Highly elastic pop (physics spring: stiffness/damping, no duration)
    >
      {children}
    </MotionTag>
  );
};
