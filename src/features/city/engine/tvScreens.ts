import { CHANNELS, FORMULAS, SIGNALS } from '../data/site.data';

type Ctx2D = CanvasRenderingContext2D;

const EVENTS = [
  'VOL SPIKE BANKNIFTY',
  'EARNINGS BEAT +0.62',
  'GAP UP 1.8%',
  'IV CRUSH',
  'RATE DECISION FLAT',
];
export type Sim = { win: number; rr: number; risk: number };

export const monteCarlo = (s: Sim) => {
  const paths: number[][] = [];
  for (let p = 0; p < 40; p++) {
    let e = 100;
    const a = [e];
    for (let t = 0; t < 100; t++) {
      e *= 1 + ((Math.random() < s.win / 100 ? s.rr : -1) * s.risk) / 100;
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
  const kelly = (s.sim.win / 100 - (1 - s.sim.win / 100) / s.sim.rr) * 100;
  x.fillStyle = '#F5C518';
  x.fillText(
    `MEDIAN ${med - 100 >= 0 ? '+' : ''}${(med - 100).toFixed(0)}%   KELLY ${kelly.toFixed(1)}%`,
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
  if (Math.random() < 0.08)
    s.packets.push({
      x: 50,
      c: ['#F5C518', '#FF8A7A', '#8FD0FF'][(Math.random() * 3) | 0],
      e: EVENTS[(Math.random() * 5) | 0],
    });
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

/** Email alerts matched to the bank statement, offline. */
const reconcileChannel = (x: Ctx2D, _s: TvState, t: number) => {
  const L = [
    'UPI DEBIT 450',
    'CARD SWIGGY 312',
    'NEFT CREDIT 52000',
    'UPI DEBIT 120',
  ];
  const Rr = [
    'NEFT CREDIT 52000',
    'UPI DEBIT 120',
    'UPI DEBIT 450',
    'POS SWIGGY 312',
  ];
  const map = [2, 3, 0, 1];
  x.fillStyle = '#B7C9BE';
  x.fillText('EMAIL ALERTS', 24, 66);
  x.fillText('STATEMENT', 270, 66);
  x.fillStyle = '#E7F7EC';
  L.forEach((v, i) => x.fillText(v, 24, 102 + i * 52));
  Rr.forEach((v, i) => x.fillText(v, 270, 102 + i * 52));
  const k = Math.min(4, t / 0.8);
  x.strokeStyle = '#7CE3A6';
  for (let i = 0; i < Math.floor(k); i++) {
    x.beginPath();
    x.moveTo(196, 97 + i * 52);
    x.lineTo(264, 97 + map[i] * 52);
    x.stroke();
  }
  if (k >= 4) {
    x.fillStyle = '#F5C518';
    x.fillText('4 / 4 RECONCILED · OFFLINE · ENCRYPTED', 24, 334);
  }
};

/** CFA formula cards flipping over. */
const formulaChannel = (x: Ctx2D, _s: TvState, t: number) => {
  const f = FORMULAS[((t / 2.5) | 0) % FORMULAS.length];
  const flip = Math.abs(Math.cos(((t % 2.5) / 2.5) * Math.PI));
  x.fillStyle = '#FFF8E6';
  const fw = 380 * Math.max(0.05, flip);
  x.fillRect(240 - fw / 2, 90, fw, 200);
  if (flip > 0.3) {
    x.fillStyle = '#22113A';
    x.textAlign = 'center';
    x.font = '700 22px system-ui, sans-serif';
    x.fillText(f[0], 240, 160);
    x.font = '600 19px ui-monospace, Menlo, Consolas, monospace';
    x.fillText(f[1], 240, 210);
    x.textAlign = 'left';
  }
};

const CHANNEL_DRAW = [
  gateChannel,
  monteCarloChannel,
  pipelineChannel,
  reconcileChannel,
  formulaChannel,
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
