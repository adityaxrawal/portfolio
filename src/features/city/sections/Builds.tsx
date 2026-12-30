import { useEffect, useRef, useState } from 'react';

import { CHANNELS, SECTIONS } from '../data/site.data';
import {
  createTvState,
  drawTv,
  monteCarlo,
  type Sim,
} from '../engine/tvScreens';
import { useFrameLoop } from '../hooks/useFrameLoop';
import { useLazyRef } from '../hooks/useLazyRef';
import { beep } from '../lib/sound';

import { ChannelInfo } from './builds/ChannelInfo';
import { TvSet } from './builds/TvSet';
import { useChannelKeys } from './builds/useChannelKeys';

const START: Sim = { win: 52, rr: 1.6, risk: 1, costBps: 0, halfKelly: false };

/** Projects, shown as channels on an old TV with a live demo on the screen. */
export default function Builds() {
  const sec = useRef<HTMLElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const [ch, setCh] = useState(0);
  const [sim, setSim] = useState<Sim>(START);
  const tvRef = useLazyRef(() => createTvState(START));
  const mountedChRef = useRef(false);
  const mountedSimRef = useRef(false);

  useEffect(() => {
    tvRef.current.since = performance.now();
    tvRef.current.ch = ch;
    if (!mountedChRef.current) {
      mountedChRef.current = true;
      return;
    }
    beep(200 + ch * 80, 0.15, 'sawtooth', 0.02);
  }, [ch, tvRef]);
  useEffect(() => {
    if (!mountedSimRef.current) {
      mountedSimRef.current = true;
      return;
    }
    tvRef.current.sim = sim;
    tvRef.current.paths = monteCarlo(sim);
  }, [sim, tvRef]);
  useChannelKeys(sec, setCh);

  useFrameLoop(sec, (now) => {
    const canvas = cv.current;
    const x = canvas?.getContext('2d');
    if (!canvas || !x) return;
    const d = window.devicePixelRatio || 1;
    const w = Math.round(canvas.clientWidth * d);
    const h = Math.round(canvas.clientHeight * d);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    drawTv(x, tvRef.current, now, w, h);
  });

  return (
    <section className="band" id="projects" ref={sec}>
      <div className="wrap">
        <h2>{SECTIONS.projects.title}</h2>
        <p className="sub">{SECTIONS.projects.intro}</p>
        <div className="tvwrap">
          <TvSet canvas={cv} ch={ch} onChannel={setCh} />
          <ChannelInfo c={CHANNELS[ch]} index={ch} sim={sim} onSim={setSim} />
        </div>
      </div>
    </section>
  );
}
