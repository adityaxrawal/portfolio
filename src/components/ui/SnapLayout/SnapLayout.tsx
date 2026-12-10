import React, { useRef, useCallback, useMemo } from 'react';

import { SnapScrollContext } from './SnapScrollContext';
import { SnapSlide } from './SnapSlide';

import { useSharedState } from '@/app';
import GridCursor from '@/components/ui/GridCursor/GridCursor';
import Header from '@/components/ui/Header';
import ScrollProgress from '@/components/ui/ScrollProgress/ScrollProgress';
import SlideTransition, {
  type SlideTransitionHandle,
} from '@/components/ui/SlideTransition/SlideTransition';
import { useReelsScroll } from '@/hooks';

import './SnapLayout.css';

export const SnapLayout: React.FC<{ children: React.ReactNode[] }> = ({
  children,
}) => {
  const { isDarkTheme } = useSharedState();
  // Children.toArray gives every slide a stable React key (keeping any key the
  // parent set) and drops null/false children, so count and keys stay in sync.
  const slides = React.Children.toArray(children) as React.ReactElement[];
  const { activeIndex, containerRef, goToSlide } = useReelsScroll(
    slides.length,
  );
  const transitionRef = useRef<SlideTransitionHandle | null>(null);

  // Intercept goToSlide to play wipe transition animation first
  const handleGoToSlide = useCallback(
    (index: number) => {
      if (transitionRef.current) {
        transitionRef.current.trigger(() => goToSlide(index));
      } else {
        goToSlide(index);
      }
    },
    [goToSlide],
  );

  // Stable context value: consumers only re-render when these actually change.
  const snapScrollValue = useMemo(
    () => ({
      activeIndex,
      goToSlide: handleGoToSlide,
      totalSlides: slides.length,
    }),
    [activeIndex, handleGoToSlide, slides.length],
  );

  // Expose for testing/automation
  React.useEffect(() => {
    (
      window as unknown as { __portfolioGoToSlide?: (i: number) => void }
    ).__portfolioGoToSlide = handleGoToSlide;
    return () => {
      delete (
        window as unknown as { __portfolioGoToSlide?: (i: number) => void }
      ).__portfolioGoToSlide;
    };
  }, [handleGoToSlide]);

  return (
    <SnapScrollContext.Provider value={snapScrollValue}>
      {/* Custom grid-based architectural cursor */}
      <GridCursor />

      {/* Slide wipe transition overlay */}
      <SlideTransition handleRef={transitionRef} isDark={isDarkTheme} />

      {/* Top scroll progress bar */}
      <ScrollProgress activeIndex={activeIndex} totalSlides={slides.length} />

      <div style={{ width: '100%', height: '100dvh', overflow: 'hidden' }}>
        {/* Fixed Header overlay */}
        <Header />
        <div
          ref={containerRef}
          style={{
            width: '100%',
            height: '100%',
            // No permanent will-change: the browser promotes this layer on its own
            // while the CSS transform transition (useReelsScroll) is running.
          }}
        >
          {slides.map((child, idx) => (
            <SnapSlide key={child.key} slideIndex={idx}>
              {child}
            </SnapSlide>
          ))}
        </div>
      </div>

      {/* Dot navigation */}
      <nav
        aria-label="Section navigation"
        className={`snap-dot-nav ${isDarkTheme ? 'dark' : ''}`}
      >
        {slides.map((slide, i) => (
          <button
            key={slide.key}
            onClick={() => handleGoToSlide(i)}
            aria-label={`Navigate to slide ${i + 1}`}
            className={`snap-dot-btn ${activeIndex === i ? 'active' : ''}`}
          />
        ))}
      </nav>
    </SnapScrollContext.Provider>
  );
};

export default SnapLayout;
