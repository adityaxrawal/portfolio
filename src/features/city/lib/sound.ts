type Listener = (on: boolean) => void;

let actx: AudioContext | null = null;
let soundOn = false;
const listeners = new Set<Listener>();

const ac = () => (actx ??= new AudioContext());

export const isSoundOn = () => soundOn;
export const setSound = (on: boolean) => {
  soundOn = on;
  listeners.forEach((l) => l(on));
  if (on) beep(660, 0.1);
};
export const onSound = (l: Listener) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};

export const beep = (
  f = 440,
  d = 0.08,
  type: OscillatorType = 'square',
  v = 0.05,
  slide = 0,
) => {
  if (!soundOn) return;
  try {
    const a = ac();
    const o = a.createOscillator();
    const g = a.createGain();
    o.type = type;
    o.frequency.value = f;
    if (slide)
      o.frequency.linearRampToValueAtTime(f + slide, a.currentTime + d);
    g.gain.value = v;
    g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + d);
    o.connect(g).connect(a.destination);
    o.start();
    o.stop(a.currentTime + d);
  } catch {
    /* audio is optional */
  }
};

const noise = (
  secs: number,
  shape: (i: number, n: number) => number,
  filter: BiquadFilterType,
  freq: number,
  gain: number,
) => {
  if (!soundOn) return;
  try {
    const a = ac();
    const n = Math.floor(a.sampleRate * secs);
    const buf = a.createBuffer(1, n, a.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * shape(i, n);
    const s = a.createBufferSource();
    const f = a.createBiquadFilter();
    const g = a.createGain();
    f.type = filter;
    f.frequency.value = freq;
    g.gain.value = gain;
    s.buffer = buf;
    s.connect(f).connect(g).connect(a.destination);
    s.start();
  } catch {
    /* audio is optional */
  }
};

/** A mechanical key press; `low` for the big keys. */
export const thock = (low = false) =>
  noise(
    0.045,
    (i, n) => Math.pow(1 - i / n, 3),
    'lowpass',
    low ? 900 : 1700 + Math.random() * 500,
    0.35,
  );

export const flipSound = () =>
  noise(0.18, (i, n) => Math.sin((Math.PI * i) / n) * 0.5, 'highpass', 1500, 1);
