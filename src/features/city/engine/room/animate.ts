import { R, resetFill, seed, type Ctx } from '../pixel';

import type { Room } from './layout';
import { drawFairyLights } from './light';

export type BallState = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  spin: number;
  vspin: number;
  active: boolean;
  trail: { x: number; y: number }[];
};

type DustMote = {
  x: number;
  y: number;
  phase: number;
  speed: number;
  kind: 'sun' | 'lamp';
};

type Note = {
  x: number;
  y: number;
  life: number;
  phase: number;
};

export function createRoomAnim(r: Room) {
  const rng = seed(2026);
  const motes: DustMote[] = Array.from({ length: 14 }, (_, i) => ({
    x: r.x0 + 12 + rng() * Math.max(20, r.x1 - r.x0 - 24),
    y: r.top + 20 + rng() * Math.max(20, r.floor - r.top - 22),
    phase: rng() * Math.PI * 2,
    speed: 0.25 + rng() * 0.45,
    kind: i % 2 === 0 ? 'sun' : 'lamp',
  }));
  const notes: Note[] = [];
  let noteTimer = 0;

  const ball: BallState = {
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    spin: 0,
    vspin: 0,
    active: false,
    trail: [],
  };

  /**
   * Kick the football wildly across the ENTIRE footer area — soaring past
   * the window, moon, metro, and upper wall, bouncing off both side walls
   * and the ceiling, and juggling easily if clicked mid-air!
   */
  const kickBall = () => {
    const curX = r.anchors.ballX + ball.x;
    const towardCenter = curX < r.w * 0.45 ? 1 : curX > r.w * 0.55 ? -1 : 0;
    const dir = towardCenter || (Math.random() < 0.5 ? 1 : -1);
    ball.vx = dir * (2.8 + Math.random() * 2.2);
    ball.vy = -7.2 - Math.random() * 2.4;
    ball.vspin = dir * 0.26;
    ball.active = true;
  };

  /** Step full-footer football physics one frame. */
  const stepBall = (k: number) => {
    if (!ball.active) return;

    // Record faint airy trail while moving fast through the footer
    const speed = Math.hypot(ball.vx, ball.vy);
    if (speed > 2.2) {
      ball.trail.push({ x: ball.x, y: ball.y });
      if (ball.trail.length > 5) ball.trail.shift();
    } else if (ball.trail.length > 0) {
      ball.trail.shift();
    }

    ball.vy += 0.19 * k;
    ball.x += ball.vx * k;
    ball.y += ball.vy * k;
    ball.spin += ball.vspin * k;

    // Full width of the entire footer!
    const minX = 8 - r.anchors.ballX;
    const maxX = r.w - 8 - r.anchors.ballX;
    if (ball.x < minX) {
      ball.x = minX;
      ball.vx = Math.abs(ball.vx) * 0.8;
      ball.vspin = Math.abs(ball.vspin) * 0.85;
    } else if (ball.x > maxX) {
      ball.x = maxX;
      ball.vx = -Math.abs(ball.vx) * 0.8;
      ball.vspin = -Math.abs(ball.vspin) * 0.85;
    }

    // Bounce cleanly off the very top of the entire footer!
    const ceilY = 12 - r.anchors.ballY;
    if (ball.y < ceilY) {
      ball.y = ceilY;
      ball.vy = Math.abs(ball.vy) * 0.72;
    }

    if (ball.y >= 0) {
      ball.y = 0;
      if (Math.abs(ball.vy) > 0.9) {
        ball.vy = -Math.abs(ball.vy) * 0.72;
        ball.vx *= 0.88;
        ball.vspin *= 0.88;
      } else {
        ball.vy = 0;
        ball.vx *= 0.93;
        ball.vspin *= 0.9;
        if (Math.abs(ball.vx) < 0.06) {
          ball.vx = 0;
          ball.vspin = 0;
          ball.trail.length = 0;
          ball.active = false;
        }
      }
    }
  };

  /** Draw faint motion trail specks behind a fast-flying football. */
  const drawBallTrail = (c: Ctx) => {
    for (let i = 0; i < ball.trail.length; i++) {
      const p = ball.trail[i];
      const a = ((i + 1) / (ball.trail.length + 1)) * 0.28;
      c.fillStyle = `rgba(220, 232, 255, ${a.toFixed(2)})`;
      c.fillRect(
        Math.round(r.anchors.ballX + p.x - 1),
        Math.round(r.anchors.ballY - 6 + p.y),
        3,
        3,
      );
    }
  };

  /**
   * Subtle, minimal market line chart (calm muted seafoam curve with translucent
   * area fill and a quiet live price dot — zero loud neon blocks or clutter).
   */
  const drawMonitorChart = (c: Ctx, t: number) => {
    if (r.desk < 60) return;
    const { monitorX: mx, monitorY: my } = r.anchors;
    const mw = r.phone ? 21 : 26;
    const mh = r.phone ? 12 : 14;
    const sx = mx + 1;
    const sy = my + 1;
    const sw = mw - 2;
    const sh = mh - 2;

    // Quiet deep slate canvas
    R(c, sx, sy, sw, sh, '#0A1320');

    // Subtle hairline horizontal grid (barely there)
    const midY = sy + Math.floor(sh * 0.5);
    R(c, sx + 2, midY, sw - 4, 1, 'rgba(130, 165, 210, 0.08)');
    R(c, sx + 2, sy + sh - 3, sw - 4, 1, 'rgba(130, 165, 210, 0.1)');

    // Gentle scrolling minimalist sparkline series
    const series = [3, 4, 4, 5, 4, 5, 6, 6, 5, 7, 8, 7, 8, 9];
    const plotTop = sy + 2;
    const plotBot = sy + sh - 3;
    const plotSpan = Math.max(4, plotBot - plotTop);
    const cols = sw - 4;
    const shift = Math.floor(t / 2400);

    for (let i = 0; i < cols; i++) {
      const idx =
        Math.floor((i / Math.max(1, cols - 1)) * 7 + shift) % series.length;
      const v = series[idx];
      const py = Math.round(plotBot - ((v - 2) / 7) * plotSpan);
      const px = sx + 2 + i;

      // Very faint area fill beneath the line
      if (plotBot > py) {
        c.fillStyle = 'rgba(77, 184, 158, 0.14)';
        c.fillRect(px, py + 1, 1, plotBot - py);
      }
      // Calm muted seafoam 1px line
      c.fillStyle = '#4DB89E';
      c.fillRect(px, py, 1, 1);

      // Quiet pulsing live dot at the far right tip
      if (i === cols - 1) {
        const pulse = Math.floor(t / 900) % 2 === 0;
        c.fillStyle = pulse ? '#9CE5D2' : '#4DB89E';
        c.fillRect(px, py, 1, 1);
      }
    }

    // One tiny muted corner indicator pixel (top-left header whisper)
    c.fillStyle = 'rgba(140, 175, 220, 0.28)';
    c.fillRect(sx + 2, sy + 1, 3, 1);
  };

  /** Live analog clock hands kept crisply inside the symmetrical clock dial. */
  const drawClockHands = (c: Ctx, hr: number) => {
    if (!r.anchors.rightWall) return;
    const { clockX: cx, clockY: cy } = r.anchors;
    const hAngle = ((hr % 12) / 12) * Math.PI * 2 - Math.PI / 2;
    const mAngle = (hr % 1) * Math.PI * 2 - Math.PI / 2;

    for (let i = 1; i <= 2; i++) {
      R(
        c,
        Math.round(cx + Math.cos(hAngle) * i),
        Math.round(cy + Math.sin(hAngle) * i),
        1,
        1,
        '#1A202E',
      );
    }
    for (let i = 1; i <= 3; i++) {
      R(
        c,
        Math.round(cx + Math.cos(mAngle) * i),
        Math.round(cy + Math.sin(mAngle) * i),
        1,
        1,
        '#C24432',
      );
    }
    R(c, cx, cy, 1, 1, '#141822');
  };

  /** Warm flickering candle flame on the left windowsill. */
  const drawCandle = (c: Ctx, t: number, dark: number) => {
    const cx = r.anchors.candleX;
    const cy = r.anchors.candleY;
    const flick = Math.sin(t / 130) > 0.2 ? 0 : 1;
    if (dark > 0.2) {
      c.fillStyle = `rgba(255, 200, 110, ${(0.12 * dark).toFixed(3)})`;
      c.fillRect(cx - 3, cy - 8, 6, 5);
      c.fillStyle = `rgba(255, 224, 148, ${(0.22 * dark).toFixed(3)})`;
      c.fillRect(cx - 2, cy - 7, 4, 4);
    }
    R(c, cx - 1, cy - 5, 1, 1, '#FFAE38');
    R(c, cx - 1 + (flick ? 0 : 1), cy - 6, 1, 1, '#FFF3B0');
  };

  /** Gentle wisps of steam curling up from the coffee-table mug. */
  const drawMugSteam = (c: Ctx, t: number, dark: number) => {
    if (!r.anchors.lounge) return;
    const { mugX, mugY } = r.anchors;
    for (let i = 0; i < 3; i++) {
      const p = (t / 900 + i * 0.33) % 1;
      const sy = Math.round(mugY - 1 - p * 8);
      const sx = Math.round(mugX + Math.sin(p * Math.PI * 2 + i) * 1.2);
      const a = (1 - p) * (0.34 + 0.16 * dark);
      c.fillStyle = `rgba(240, 245, 255, ${a.toFixed(2)})`;
      c.fillRect(sx, sy, 1, 1);
    }
  };

  /** Tiny floating pastel pixel musical notes drifting upward from the vinyl turntable. */
  const drawMusicNotes = (c: Ctx, playing: boolean, t: number, mv: number) => {
    if (!r.anchors.lounge) return;
    if (playing && mv > 0) {
      noteTimer += mv;
      if (noteTimer > 38) {
        noteTimer = 0;
        notes.push({
          x: r.anchors.vinylX + (Math.random() - 0.5) * 6,
          y: r.anchors.vinylY - 4,
          life: 1,
          phase: Math.random() * Math.PI * 2,
        });
      }
    }
    for (let i = notes.length - 1; i >= 0; i--) {
      const n = notes[i];
      n.y -= 0.16 * mv;
      n.life -= 0.01 * mv;
      if (n.life <= 0) {
        notes.splice(i, 1);
        continue;
      }
      const nx = Math.round(n.x + Math.sin(t / 400 + n.phase) * 2.5);
      const ny = Math.round(n.y);
      c.fillStyle =
        i % 2 === 0
          ? `rgba(141, 187, 242, ${Math.min(1, n.life * 1.2).toFixed(2)})`
          : `rgba(255, 211, 230, ${Math.min(1, n.life * 1.2).toFixed(2)})`;
      c.fillRect(nx, ny, 2, 1);
      c.fillRect(nx + 1, ny - 3, 1, 3);
      c.fillRect(nx + 1, ny - 3, 2, 1);
    }
  };

  /** Ambient floating dust motes catching daytime sunbeams or gentle lamplight. */
  const drawDust = (c: Ctx, t: number, dark: number, showLamp: boolean) => {
    const alpha = dark < 0.7 ? 0.32 * (1 - dark) : showLamp ? 0.2 : 0;
    if (alpha < 0.05) return;
    for (const m of motes) {
      if (dark >= 0.7 && m.kind !== 'lamp') continue;
      const mx = Math.round(m.x + Math.sin(t / 2800 + m.phase) * 6);
      const my = Math.round(m.y + Math.cos(t / 3400 + m.phase * 1.3) * 4);
      if (mx < r.x0 || mx > r.x1 || my < r.top + 8 || my > r.floor + 4)
        continue;
      const blink = 0.5 + 0.5 * Math.sin(t / 1200 + m.phase * 2);
      c.fillStyle =
        dark < 0.7
          ? `rgba(255, 248, 224, ${(alpha * blink).toFixed(2)})`
          : `rgba(255, 226, 160, ${(alpha * blink).toFixed(2)})`;
      c.fillRect(mx, my, 1, 1);
    }
  };

  /** Tiny blinking power-strip LED + turntable amber play LED. */
  const drawLeds = (c: Ctx, t: number, musicOn: boolean) => {
    if (!r.phone) {
      const pulse = 0.7 + 0.3 * Math.sin(t / 600);
      c.fillStyle = `rgba(255, 76, 76, ${pulse.toFixed(2)})`;
      c.fillRect(r.me + 43, r.floor - 2, 1, 1);
    }
    if (r.anchors.lounge) {
      const vx = r.anchors.fridgeX + 19;
      const vy = r.anchors.fridgeY - 29;
      c.fillStyle = musicOn ? '#FFD166' : '#3C4252';
      c.fillRect(vx, vy, 1, 1);
    }
  };

  /** Very subtle night window reflection behind the glass. */
  const drawWindowReflections = (c: Ctx, dark: number, on: boolean) => {
    if (dark < 0.55 || !on) return;
    const span = (r.x1 - r.x0) / r.panes;
    const a = (dark - 0.5) * 0.05;
    c.fillStyle = `rgba(255, 214, 142, ${a.toFixed(3)})`;
    c.fillRect(Math.round(r.x0 + span * 0.3), r.sill - 18, 7, 5);
    c.fillRect(Math.round(r.x0 + span * 0.33), r.sill - 12, 2, 6);
  };

  /** Elements drawn BEFORE the soft lamp glow pass. */
  const drawAmbient = (
    c: Ctx,
    t: number,
    dark: number,
    opts: { fairyOn: boolean; deskLampOn: boolean; floorLampOn: boolean },
  ) => {
    drawWindowReflections(c, dark, opts.deskLampOn || opts.floorLampOn);
    drawFairyLights(c, r.x0, r.x1, r.top, r.panes, opts.fairyOn, dark, t);
    drawDust(c, t, dark, opts.deskLampOn || opts.floorLampOn);
    resetFill(c);
  };

  /** Crisp elements drawn AFTER the lamp glow pass so lamps never wash them out. */
  const drawCrisp = (
    c: Ctx,
    t: number,
    hr: number,
    dark: number,
    mv: number,
    musicOn: boolean,
  ) => {
    drawMonitorChart(c, t);
    drawClockHands(c, hr);
    drawCandle(c, t, dark);
    drawMugSteam(c, t, dark);
    drawMusicNotes(c, musicOn, t, mv);
    drawLeds(c, t, musicOn);
    drawBallTrail(c);
    resetFill(c);
  };

  return {
    ball,
    kickBall,
    stepBall,
    drawAmbient,
    drawCrisp,
  };
}
