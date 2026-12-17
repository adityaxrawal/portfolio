/**
 * @file Hero.tsx
 * @description The opening scene: sun with lens flare, three layers of
 * drifting clouds with pointer and scroll parallax, a plane crossing the sky,
 * the headline and the boarding pass. Copy lives in `hero.data.ts`.
 */
import { useRef } from 'react';

import BoardingPass from './components/BoardingPass';
import HeroCopy from './components/HeroCopy';
import HeroSky from './components/HeroSky';
import { useHeroIntro } from './hooks/useHeroIntro';
import { useLensFlare } from './hooks/useLensFlare';
import { usePointerClouds } from './hooks/usePointerClouds';

export default function Hero() {
  const rootRef = useRef<HTMLElement>(null);
  const flareRef = useRef<HTMLDivElement>(null);
  useHeroIntro(rootRef);
  usePointerClouds(rootRef);
  useLensFlare(rootRef, flareRef);

  return (
    <section className="hero" id="home" ref={rootRef}>
      <HeroSky flareRef={flareRef} />
      <div className="wrap hero-grid">
        <HeroCopy />
        <BoardingPass />
      </div>
      <a className="scue" href="#about">
        <span />
        SCROLL
      </a>
    </section>
  );
}
