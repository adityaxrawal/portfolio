import { CHANNELS, FORMULAS, SIGNALS } from '../data/site.data';

type Ctx2D = CanvasRenderingContext2D;

const EVENTS = [
  'VOL SPIKE BANKNIFTY',
  'EARNINGS BEAT +0.62',
  'GAP UP 1.8%',
  'IV CRUSH',
  'RATE DECISION FLAT',
  'FII FLOW +₹1,420CR',
  'NIFTY BREAKOUT 20DMA',
  'USD/INR +0.18%',
  'PCR SHIFT 0.84 → 1.12',
  'BLOCK DEAL HDFC',
];
export type Sim = {
  win: number;
  rr: number;
  risk: number;
  costBps?: number;
  halfKelly?: boolean;
};

export const monteCarlo = (s: Sim) => {
  const paths: number[][] = [];
  const costFrac = (s.costBps ?? 0) / 10000;
  for (let p = 0; p < 40; p++) {
    let e = 100;
    const a = [e];
    for (let t = 0; t < 100; t++) {
      const outcome = (Math.random() < s.win / 100 ? s.rr : -1) * s.risk;
      e *= Math.max(0.01, 1 + outcome / 100 - costFrac);
      a.push(e);
    }
    paths.push(a);
  }
  return paths;
};

/** What the TV keeps between frames. */
type TvState = {
  since: number;
  paths: number[][];
  packets: { x: number; c: string; e: string }[];
  ch: number;
  sim: Sim;
};

export const createTvState = (sim: Sim): TvState => ({
  since: 0,
  paths: monteCarlo(sim),
  packets: [],
  ch: 0,
  sim,
});

/** VANTA: backtest, paper and live share one path; the signal gates must pass. */
const gateChannel = (x: Ctx2D, _s: TvState, t: number) => {
  ['BACKTEST', 'PAPER', 'LIVE'].forEach((label, i) => {
    x.strokeStyle = '#7CE3A6';
    x.strokeRect(24 + i * 150, 56, 130, 40);
    x.fillStyle = i === 2 ? '#FF8A7A' : '#7CE3A6';
    x.fillText(label, 42 + i * 150, 82);
  });
  const tokX = 24 + ((t * 120) % 300);
  x.fillStyle = '#F5C518';
  x.fillRect(tokX, 102, 10, 10);
  if (tokX > 290) {
    x.fillStyle = '#FF8A7A';
    x.fillText('GATE: NO', 330, 116);
  }
  SIGNALS.forEach(([n, v, ok], i) => {
    const y = 144 + i * 40;
    const wv = Math.min(1, t / 1.5) * v * 32;
    x.fillStyle = '#B7C9BE';
    x.fillText(n, 24, y + 16);
    x.fillStyle = ok ? '#7CE3A6' : '#FF8A7A';
    x.fillRect(150, y, wv, 20);
    x.fillStyle = '#E7F7EC';
    x.fillText(`t=${v.toFixed(2)}${ok ? ' OK' : ' FAIL'}`, 160 + wv, y + 16);
  });
};

/** Monte Carlo equity paths from the simulator, with the median and Kelly size. */
const monteCarloChannel = (x: Ctx2D, s: TvState, t: number) => {
  const n = Math.min(100, (t * 60) | 0);
  const all = s.paths.flat();
  const mx = Math.max(...all);
  const mn = Math.min(...all);
  const sy = (v: number) => 330 - ((v - mn) / (mx - mn || 1)) * 250;
  x.lineWidth = 1.5;
  s.paths.forEach((p, k) => {
    x.strokeStyle = `rgba(124,227,166,${k % 7 ? 0.25 : 0.85})`;
    x.beginPath();
    for (let i = 0; i <= n; i++)
      x[i ? 'lineTo' : 'moveTo'](24 + i * 4.3, sy(p[i]));
    x.stroke();
  });
  const ends = s.paths.map((p) => p[100]).sort((a, b) => a - b);
  const med = ends[20];
  const medDelta = Math.round(med - 100);
  const rawKelly = (s.sim.win / 100 - (1 - s.sim.win / 100) / s.sim.rr) * 100;
  const clamped = Math.max(0, Math.min(100, rawKelly));
  const useHalf = s.sim.halfKelly ?? false;
  const shownKelly = useHalf ? clamped * 0.5 : clamped;
  const kellyLabel =
    rawKelly <= 0
      ? 'EDGE <= 0 (0.0%)'
      : `${useHalf ? '0.5× KELLY' : 'KELLY'} ${shownKelly.toFixed(1)}%`;
  const costTag = s.sim.costBps ? `  COST ${s.sim.costBps}bps` : '';
  x.fillStyle = rawKelly <= 0 ? '#FF8A7A' : '#F5C518';
  x.fillText(
    `MED ${medDelta >= 0 ? '+' : ''}${medDelta.toLocaleString('en-US')}%  ${kellyLabel}${costTag}`,
    24,
    62,
  );
};

/** Market events flowing through the streaming pipeline. */
const pipelineChannel = (x: Ctx2D, s: TvState, _t: number) => {
  const nodes: [string, number][] = [
    ['FEEDS', 50],
    ['KAFKA', 145],
    ['FLINK', 240],
    ['TSDB', 335],
    ['CHART', 425],
  ];
  nodes.forEach(([n, nx]) => {
    x.strokeStyle = '#7CE3A6';
    x.strokeRect(nx - 38, 140, 76, 40);
    x.fillStyle = '#7CE3A6';
    x.fillText(n, nx - 24, 166);
  });
  if (Math.random() < 0.08) {
    const lastEvent = s.packets[s.packets.length - 1]?.e;
    const pool = lastEvent ? EVENTS.filter((ev) => ev !== lastEvent) : EVENTS;
    s.packets.push({
      x: 50,
      c: ['#F5C518', '#FF8A7A', '#8FD0FF'][(Math.random() * 3) | 0],
      e: pool[(Math.random() * pool.length) | 0],
    });
  }
  s.packets = s.packets.filter((p) => p.x < 425);
  s.packets.forEach((p) => {
    p.x += 2;
    x.fillStyle = p.c;
    x.fillRect(p.x, 126, 7, 7);
  });
  s.packets
    .slice(-5)
    .reverse()
    .forEach((p, i) => {
      x.fillStyle = i ? '#6E8A7A' : '#E7F7EC';
      x.fillText(p.e, 24, 222 + i * 24);
    });
};

type LedgerEntry = { label: string; amount: string };

const EMAIL_ALERTS: LedgerEntry[] = [
  { label: 'UPI DEBIT', amount: '450' },
  { label: 'CARD SWIGGY', amount: '312' },
  { label: 'NEFT CREDIT', amount: '52,000' },
  { label: 'UPI DEBIT', amount: '120' },
];

const STATEMENT_ROWS: LedgerEntry[] = [
  { label: 'NEFT CREDIT', amount: '52,000' },
  { label: 'UPI DEBIT', amount: '120' },
  { label: 'UPI DEBIT', amount: '450' },
  { label: 'POS SWIGGY', amount: '312' },
];

/** For each email alert index, the index of its matching statement row. */
const MATCH_MAP = [2, 3, 0, 1];
/** Alert index whose bank statement wording differs (CARD vs POS). */
const FUZZY_PAIR = 1;

const RECON_START = 0.55;
const PAIR_DUR = 0.9;
const MATCH_END = RECON_START + EMAIL_ALERTS.length * PAIR_DUR;
const UNTANGLE_START = MATCH_END + 0.45;
const UNTANGLE_END = UNTANGLE_START + 0.8;
const HOLD_END = UNTANGLE_END + 2.8;
const FADE_HALF = 0.35;
const LOOP_DUR = HOLD_END + FADE_HALF * 2;

const CARD_W = 176;
const CARD_H = 38;
const LEFT_X = 18;
const RIGHT_X = 286;
const LEFT_ANCHOR_X = LEFT_X + CARD_W;
const RIGHT_ANCHOR_X = RIGHT_X;
const ROW_Y0 = 88;
const ROW_STEP = 50;
const CP_OFFSET = 42;

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const easeOutCubic = (p: number) => 1 - Math.pow(1 - p, 3);
const easeInOutCubic = (p: number) =>
  p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;

const rowTop = (slot: number) => ROW_Y0 + slot * ROW_STEP;
const rowCenter = (slot: number) => rowTop(slot) + CARD_H / 2;

/** Split a cubic Bezier at `p` (0..1) via de Casteljau for crisp partial strokes. */
const splitBezier = (
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  x3: number,
  y3: number,
  p: number,
) => {
  const m = (a: number, b: number) => a + (b - a) * p;
  const ax = m(x0, x1);
  const ay = m(y0, y1);
  const bx = m(x1, x2);
  const by = m(y1, y2);
  const cx = m(x2, x3);
  const cy = m(y2, y3);
  const dx = m(ax, bx);
  const dy = m(ay, by);
  const ex = m(bx, cx);
  const ey = m(by, cy);
  return {
    c1x: ax,
    c1y: ay,
    c2x: dx,
    c2y: dy,
    endX: m(dx, ex),
    endY: m(dy, ey),
  };
};

type CardState = 'idle' | 'scan' | 'active' | 'matched';

const drawLedgerCard = (
  x: Ctx2D,
  entry: LedgerEntry,
  cx: number,
  cy: number,
  side: 'left' | 'right',
  state: CardState,
  lockFlash: number,
) => {
  const fill =
    state === 'scan'
      ? '#1A180B'
      : state === 'active'
        ? '#12261C'
        : state === 'matched'
          ? '#0E1C15'
          : '#0D1512';
  const border =
    state === 'scan'
      ? '#F5C518'
      : state === 'active'
        ? '#7CE3A6'
        : state === 'matched'
          ? 'rgba(124,227,166,0.5)'
          : 'rgba(183,201,190,0.22)';
  const labelColor =
    state === 'scan'
      ? '#FFF2BE'
      : state === 'active'
        ? '#E7F7EC'
        : state === 'matched'
          ? '#D8ECE0'
          : '#9DB3A7';
  const amountColor =
    state === 'scan'
      ? '#F5C518'
      : state === 'active' || state === 'matched'
        ? '#7CE3A6'
        : '#C9DCD1';

  x.fillStyle = fill;
  x.fillRect(cx, cy, CARD_W, CARD_H);

  if (lockFlash > 0) {
    x.fillStyle = `rgba(124,227,166,${(lockFlash * 0.22).toFixed(3)})`;
    x.fillRect(cx, cy, CARD_W, CARD_H);
  }

  x.strokeStyle = border;
  x.lineWidth = state === 'scan' || state === 'active' ? 1.5 : 1;
  x.strokeRect(cx + 0.5, cy + 0.5, CARD_W - 1, CARD_H - 1);

  if (state !== 'idle') {
    x.fillStyle = state === 'scan' ? '#F5C518' : '#7CE3A6';
    const barX = side === 'left' ? cx : cx + CARD_W - 3;
    x.fillRect(barX, cy + 1, 3, CARD_H - 2);
  }

  const textY = cy + 23;
  x.textAlign = 'left';
  x.fillStyle = labelColor;
  x.fillText(entry.label, cx + 10, textY);

  x.textAlign = 'right';
  x.fillStyle = amountColor;
  const amountRight = side === 'right' ? cx + CARD_W - 22 : cx + CARD_W - 10;
  x.fillText(entry.amount, amountRight, textY);

  if (side === 'right' && (state === 'active' || state === 'matched')) {
    const px = cx + CARD_W - 15;
    const py = cy + 19;
    x.strokeStyle = state === 'active' ? '#E7F7EC' : '#7CE3A6';
    x.lineWidth = 1.6;
    x.beginPath();
    x.moveTo(px, py);
    x.lineTo(px + 2.5, py + 2.5);
    x.lineTo(px + 7, py - 3);
    x.stroke();
  }

  // Anchor dot on the inner edge where the connector attaches.
  const ax = side === 'left' ? cx + CARD_W : cx;
  const ay = cy + CARD_H / 2;
  if (state === 'scan') {
    x.fillStyle = '#F5C518';
    x.beginPath();
    x.arc(ax, ay, 3.2, 0, Math.PI * 2);
    x.fill();
  } else if (state === 'active' || state === 'matched') {
    x.fillStyle = state === 'active' ? '#E7F7EC' : '#7CE3A6';
    x.beginPath();
    x.arc(ax, ay, state === 'active' ? 3.2 : 2.6, 0, Math.PI * 2);
    x.fill();
  } else {
    x.fillStyle = '#0B1210';
    x.strokeStyle = 'rgba(183,201,190,0.35)';
    x.lineWidth = 1;
    x.beginPath();
    x.arc(ax, ay, 2.5, 0, Math.PI * 2);
    x.fill();
    x.stroke();
  }
};

const drawBadge = (
  x: Ctx2D,
  bx: number,
  by: number,
  symbol: string,
  color: string,
  borderColor: string,
) => {
  x.fillStyle = '#0B1210';
  x.fillRect(bx - 9, by - 8, 18, 16);
  x.strokeStyle = borderColor;
  x.lineWidth = 1;
  x.strokeRect(bx - 8.5, by - 7.5, 17, 15);
  x.fillStyle = color;
  x.textAlign = 'center';
  x.font = '700 11px ui-monospace, Menlo, Consolas, monospace';
  x.fillText(symbol, bx, by + 4);
};

const drawPixelLock = (x: Ctx2D, lx: number, ly: number, color: string) => {
  x.fillStyle = color;
  x.fillRect(lx + 1, ly, 6, 1);
  x.fillRect(lx + 1, ly + 1, 1, 3);
  x.fillRect(lx + 6, ly + 1, 1, 3);
  x.fillRect(lx, ly + 4, 8, 5);
  x.fillStyle = '#0B1210';
  x.fillRect(lx + 3, ly + 6, 2, 2);
};

/** Email alerts matched to the bank statement, offline. */
const reconcileChannel = (x: Ctx2D, _s: TvState, t: number) => {
  const lt = ((t % LOOP_DUR) + LOOP_DUR) % LOOP_DUR;
  const reset = lt >= HOLD_END + FADE_HALF;
  const bodyAlpha = reset
    ? clamp01((lt - (HOLD_END + FADE_HALF)) / FADE_HALF)
    : lt >= HOLD_END
      ? 1 - clamp01((lt - HOLD_END) / FADE_HALF)
      : 1;
  const pt = reset ? 0 : lt;

  const untangle =
    pt >= UNTANGLE_START
      ? easeInOutCubic(
          clamp01((pt - UNTANGLE_START) / (UNTANGLE_END - UNTANGLE_START)),
        )
      : 0;
  const inHold = pt >= UNTANGLE_END;

  // Determine per-pair progress: scan (0..0.24), trace (0.24..0.68), lock (0.68..1).
  let matchedCount = 0;
  const pairInfo = EMAIL_ALERTS.map((_, i) => {
    const local = (pt - (RECON_START + i * PAIR_DUR)) / PAIR_DUR;
    const active = local >= 0 && local < 1;
    const scanning = local >= 0 && local < 0.24;
    const trace = clamp01((local - 0.24) / 0.44);
    const locked = local >= 0.68;
    const lockFlash = locked ? Math.max(0, 1 - (local - 0.68) / 0.32) : 0;
    if (locked) matchedCount++;
    return { local, active, scanning, trace, locked, lockFlash };
  });

  const rightSlotY = (rIdx: number) => {
    const targetAlert = MATCH_MAP.indexOf(rIdx);
    const yFrom = rowTop(rIdx);
    const yTo = rowTop(targetAlert);
    return yFrom + (yTo - yFrom) * untangle;
  };

  x.save();
  x.lineCap = 'round';
  x.lineJoin = 'round';
  x.font = '600 11px ui-monospace, Menlo, Consolas, monospace';

  // Column headers & hairline rule.
  x.textAlign = 'left';
  x.fillStyle = '#8FA899';
  x.fillText('EMAIL ALERTS', LEFT_X, 64);
  x.textAlign = 'center';
  x.fillStyle = 'rgba(143,168,153,0.55)';
  x.fillText(inHold ? 'ALIGNED' : 'MATCH', 240, 64);
  x.textAlign = 'left';
  x.fillStyle = '#8FA899';
  x.fillText('STATEMENT', RIGHT_X, 64);

  x.fillStyle = 'rgba(124,227,166,0.16)';
  x.fillRect(LEFT_X, 72, RIGHT_X + CARD_W - LEFT_X, 1);

  x.globalAlpha = bodyAlpha;

  // Pass 1: draw settled curves underneath so active curves read cleanly on top.
  const drawCurve = (i: number, isActive: boolean) => {
    const info = pairInfo[i];
    if (info.trace <= 0) return;
    const p = info.locked ? 1 : easeOutCubic(info.trace);
    const rIdx = MATCH_MAP[i];
    const x0 = LEFT_ANCHOR_X;
    const y0 = rowCenter(i);
    const x3 = RIGHT_ANCHOR_X;
    const y3 = rightSlotY(rIdx) + CARD_H / 2;
    const seg = splitBezier(
      x0,
      y0,
      x0 + CP_OFFSET,
      y0,
      x3 - CP_OFFSET,
      y3,
      x3,
      y3,
      p,
    );

    if (isActive || untangle > 0) {
      x.strokeStyle = '#0B1210';
      x.lineWidth = 5;
      x.beginPath();
      x.moveTo(x0, y0);
      x.bezierCurveTo(seg.c1x, seg.c1y, seg.c2x, seg.c2y, seg.endX, seg.endY);
      x.stroke();
    }

    const alpha = isActive ? 1 : untangle > 0 ? 0.42 + untangle * 0.53 : 0.34;
    x.strokeStyle =
      isActive && !info.locked
        ? '#F5C518'
        : `rgba(124,227,166,${alpha.toFixed(3)})`;
    x.lineWidth = isActive ? 2.2 : 1.5 + untangle * 0.5;
    x.beginPath();
    x.moveTo(x0, y0);
    x.bezierCurveTo(seg.c1x, seg.c1y, seg.c2x, seg.c2y, seg.endX, seg.endY);
    x.stroke();

    // Traveling spark dot during draw-in.
    if (isActive && !info.locked) {
      x.fillStyle = 'rgba(245,197,24,0.28)';
      x.beginPath();
      x.arc(seg.endX, seg.endY, 6, 0, Math.PI * 2);
      x.fill();
      x.fillStyle = '#FFF2BE';
      x.beginPath();
      x.arc(seg.endX, seg.endY, 2.8, 0, Math.PI * 2);
      x.fill();
    }

    // Gentle verification pulse sweeping left-to-right during aligned hold.
    if (inHold) {
      const cycle = ((pt - UNTANGLE_END) * 0.85 - i * 0.16) % 1.8;
      if (cycle >= 0 && cycle <= 1) {
        const dotX = x0 + (x3 - x0) * easeInOutCubic(cycle);
        x.fillStyle = '#E7F7EC';
        x.beginPath();
        x.arc(dotX, y0, 2, 0, Math.PI * 2);
        x.fill();
      }
    }

    // Lock-in expanding ring on the right anchor dot.
    if (info.lockFlash > 0) {
      const ringP = 1 - info.lockFlash;
      x.strokeStyle = `rgba(124,227,166,${info.lockFlash.toFixed(3)})`;
      x.lineWidth = 1.5;
      x.beginPath();
      x.arc(x3, y3, 3 + ringP * 11, 0, Math.PI * 2);
      x.stroke();
    }
  };

  for (let i = 0; i < EMAIL_ALERTS.length; i++) {
    if (!pairInfo[i].active) drawCurve(i, false);
  }
  for (let i = 0; i < EMAIL_ALERTS.length; i++) {
    if (pairInfo[i].active) drawCurve(i, true);
  }

  // Draw left cards and right cards (with opaque fills so crossing rows stay crisp).
  x.font = '600 12px ui-monospace, Menlo, Consolas, monospace';
  EMAIL_ALERTS.forEach((entry, i) => {
    const info = pairInfo[i];
    const state: CardState = info.scanning
      ? 'scan'
      : info.active
        ? info.locked
          ? 'active'
          : 'scan'
        : info.locked
          ? 'matched'
          : 'idle';
    drawLedgerCard(x, entry, LEFT_X, rowTop(i), 'left', state, info.lockFlash);
  });

  // Sort right cards so active/higher-priority cards render cleanly above crossing cards.
  const rightOrder = STATEMENT_ROWS.map((_, rIdx) => rIdx).sort((a, b) => {
    const alertA = MATCH_MAP.indexOf(a);
    const alertB = MATCH_MAP.indexOf(b);
    return (
      Number(pairInfo[alertA].active) - Number(pairInfo[alertB].active) ||
      rightSlotY(a) - rightSlotY(b)
    );
  });

  rightOrder.forEach((rIdx) => {
    const alertIdx = MATCH_MAP.indexOf(rIdx);
    const info = pairInfo[alertIdx];
    const state: CardState = info.scanning
      ? 'scan'
      : info.active
        ? info.locked
          ? 'active'
          : 'scan'
        : info.locked
          ? 'matched'
          : 'idle';
    drawLedgerCard(
      x,
      STATEMENT_ROWS[rIdx],
      RIGHT_X,
      rightSlotY(rIdx),
      'right',
      state,
      info.lockFlash,
    );
  });

  // Show a crisp fuzzy badge once CARD↔POS crosses the midpoint, and `=` / `≈` once aligned.
  if (pairInfo[FUZZY_PAIR].active && pairInfo[FUZZY_PAIR].trace > 0.52) {
    const yMid =
      (rowCenter(FUZZY_PAIR) + rightSlotY(MATCH_MAP[FUZZY_PAIR]) + CARD_H / 2) /
      2;
    drawBadge(x, 240, yMid, '≈', '#F5C518', 'rgba(245,197,24,0.75)');
  } else if (untangle > 0.85) {
    x.globalAlpha = bodyAlpha * clamp01((untangle - 0.85) / 0.15);
    EMAIL_ALERTS.forEach((_, i) => {
      const isFuzzy = i === FUZZY_PAIR;
      drawBadge(
        x,
        240,
        rowCenter(i),
        isFuzzy ? '≈' : '=',
        isFuzzy ? '#F5C518' : '#7CE3A6',
        isFuzzy ? 'rgba(245,197,24,0.55)' : 'rgba(124,227,166,0.5)',
      );
    });
    x.globalAlpha = bodyAlpha;
  }

  x.globalAlpha = 1;

  // Footer rule & reconciliation status strip.
  x.fillStyle = 'rgba(124,227,166,0.16)';
  x.fillRect(LEFT_X, 298, RIGHT_X + CARD_W - LEFT_X, 1);

  EMAIL_ALERTS.forEach((_, i) => {
    const info = pairInfo[i];
    const px = LEFT_X + i * 14;
    x.fillStyle = info.locked
      ? '#7CE3A6'
      : info.active
        ? '#F5C518'
        : 'rgba(183,201,190,0.22)';
    x.fillRect(px, 315, 10, 8);
  });

  x.font = '600 12px ui-monospace, Menlo, Consolas, monospace';
  x.textAlign = 'left';
  if (inHold) {
    x.fillStyle = '#7CE3A6';
    x.fillText('4 / 4 RECONCILED', LEFT_X + 64, 323);
  } else if (matchedCount === EMAIL_ALERTS.length) {
    x.fillStyle = '#7CE3A6';
    x.fillText('ALIGNING  4 / 4', LEFT_X + 64, 323);
  } else {
    x.fillStyle = '#B7C9BE';
    x.fillText(`MATCHING  ${matchedCount} / 4`, LEFT_X + 64, 323);
  }

  const securityColor = inHold ? '#F5C518' : '#6E8A7A';
  const securityLabel = 'OFFLINE · ENCRYPTED';
  x.textAlign = 'right';
  x.fillStyle = securityColor;
  x.fillText(securityLabel, RIGHT_X + CARD_W, 323);
  const labelWidth = x.measureText(securityLabel).width;
  drawPixelLock(x, RIGHT_X + CARD_W - labelWidth - 13, 314, securityColor);

  x.restore();
};

/** CFA formula cards flipping over. */
const formulaChannel = (x: Ctx2D, _s: TvState, t: number) => {
  const f = FORMULAS[((t / 2.5) | 0) % FORMULAS.length];
  const flip = Math.abs(Math.cos(((t % 2.5) / 2.5) * Math.PI));
  x.fillStyle = '#FFF8E6';
  const cardW = 424;
  const fw = cardW * Math.max(0.05, flip);
  x.fillRect(240 - fw / 2, 90, fw, 200);
  if (flip > 0.3) {
    const padX = 22;
    const maxTextW = Math.max(0, fw - padX * 2);
    x.fillStyle = '#22113A';
    x.textAlign = 'center';
    x.font = '700 22px system-ui, sans-serif';
    x.fillText(f[0], 240, 160);
    // Shrink font smoothly if a formula would crowd the card's horizontal padding.
    let size = 19;
    x.font = `600 ${size}px ui-monospace, Menlo, Consolas, monospace`;
    while (size > 11 && x.measureText(f[1]).width > maxTextW) {
      size -= 1;
      x.font = `600 ${size}px ui-monospace, Menlo, Consolas, monospace`;
    }
    x.fillText(f[1], 240, 210);
    x.textAlign = 'left';
  }
};

const CHANNEL_DRAW = [
  gateChannel,
  reconcileChannel,
  formulaChannel,
  monteCarloChannel,
  pipelineChannel,
];

/** Draw one frame of the TV at `now`, in a 480 x 360 picture scaled to the canvas. */
export function drawTv(
  x: Ctx2D,
  s: TvState,
  now: number,
  w: number,
  h: number,
) {
  x.setTransform(w / 480, 0, 0, h / 360, 0, 0);
  const t = (now - s.since) / 1000;
  x.fillStyle = '#0B1210';
  x.fillRect(0, 0, 480, 360);
  x.font = '700 20px "Pixelify Sans", monospace';
  x.fillStyle = '#7CE3A6';
  x.fillText(`CH${s.ch + 1}  ${CHANNELS[s.ch].n.toUpperCase()}`, 20, 34);
  x.font = '600 15px ui-monospace, Menlo, Consolas, monospace';
  x.lineWidth = 2;
  CHANNEL_DRAW[s.ch](x, s, t);
  // A burst of static for a moment after changing channel.
  if (now - s.since < 350)
    for (let i = 0; i < 900; i++) {
      const v = (Math.random() * 255) | 0;
      x.fillStyle = `rgb(${v},${v},${v})`;
      x.fillRect(Math.random() * 480, Math.random() * 360, 6, 3);
    }
}
