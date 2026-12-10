import { m, useInView } from 'framer-motion';
import { ElementType, useRef } from 'react';

import { ease } from '@/lib/animations';

interface RevealTextProps {
  text: string;
  className?: string;
  delay?: number;
  tag?: ElementType;
  asInline?: boolean;
}

export const RevealBlock = ({ 
  children, 
  delay = 0,
  className = '',
  display = 'inline-block'
}: { 
  children: React.ReactNode, 
  delay?: number,
  className?: string,
  display?: 'inline-block' | 'block'
}) => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-20px 0px' });

  return (
    <span ref={ref} className={className} style={{ overflow: 'hidden', display }}>
      <m.span
        style={{ display }}
        initial={{ y: '100%', rotateZ: 2 }}
        animate={isInView ? { y: 0, rotateZ: 0 } : { y: '100%', rotateZ: 2 }}
        transition={{
          duration: 0.8,
          ease: ease.smooth,
          delay
        }}
      >
        {children}
      </m.span>
    </span>
  );
};

export const RevealText = ({ 
  text, 
  className = '', 
  delay = 0, 
  tag = 'div',
  asInline = false 
}: RevealTextProps) => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-20px 0px' });

  // Split by words. Repeated words (e.g. "the") get an occurrence suffix so each
  // key is stable and unique without relying on the array index.
  const seen = new Map<string, number>();
  const words = text.split(' ').map((word) => {
    const count = (seen.get(word) ?? 0) + 1;
    seen.set(word, count);
    return { word, key: `${word}-${count}` };
  });

  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- framer-motion dynamic tag
  const MotionTag = (m as any)[tag as any] || m.div;

  return (
    <MotionTag 
      ref={ref} 
      className={className} 
      style={{ 
        display: asInline ? 'inline-flex' : 'flex', 
        flexWrap: 'wrap', 
        gap: '0.25em' 
      }}
    >
      {words.map(({ word, key }, i) => (
        <span key={key} style={{ overflow: 'hidden', display: 'inline-block' }}>
          <m.span
            style={{ display: 'inline-block' }}
            initial={{ y: '100%', rotateZ: 2 }}
            animate={isInView ? { y: 0, rotateZ: 0 } : { y: '100%', rotateZ: 2 }}
            transition={{
              duration: 0.8,
              ease: ease.smooth,
              delay: delay + i * 0.04
            }}
          >
            {word}
          </m.span>
        </span>
      ))}
    </MotionTag>
  );
};

export default RevealText;
