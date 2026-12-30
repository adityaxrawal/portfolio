import { describe, expect, test } from 'vitest';

import { FORMULAS } from '../data/site.data';

import { createTvState, drawTv } from './tvScreens';

function makeMockCtx() {
  const texts: string[] = [];
  let depth = 0;
  let maxCoordsFinite = true;
  const checkFinite = (...nums: number[]) => {
    if (nums.some((n) => !Number.isFinite(n))) maxCoordsFinite = false;
  };
  const ctx = {
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 1,
    lineCap: 'butt',
    lineJoin: 'miter',
    font: '',
    textAlign: 'left',
    globalAlpha: 1,
    setTransform: (...n: number[]) => checkFinite(...n),
    save: () => {
      depth++;
    },
    restore: () => {
      depth--;
    },
    fillRect: (...n: number[]) => checkFinite(...n),
    strokeRect: (...n: number[]) => checkFinite(...n),
    fillText: (text: string, x: number, y: number) => {
      checkFinite(x, y);
      texts.push(text);
    },
    measureText: (text: string) => ({ width: text.length * 7.2 }),
    beginPath: () => {},
    moveTo: (...n: number[]) => checkFinite(...n),
    lineTo: (...n: number[]) => checkFinite(...n),
    bezierCurveTo: (...n: number[]) => checkFinite(...n),
    arc: (...n: number[]) => checkFinite(...n),
    stroke: () => {},
    fill: () => {},
  };
  return {
    ctx: ctx as unknown as CanvasRenderingContext2D,
    texts,
    getDepth: () => depth,
    isFinite: () => maxCoordsFinite,
  };
}

describe('drawTv Dinero reconciliation channel', () => {
  test('renders every animation phase cleanly with balanced canvas state', () => {
    const state = createTvState({ win: 52, rr: 1.6, risk: 1 });
    state.ch = 1;
    state.since = 0;

    // Sample initial, scanning, tracing, fuzzy, matched, untangling, hold, fade-out, fade-in, wrapped.
    const timestamps = [
      400, 650, 1000, 1800, 2200, 3500, 4400, 4900, 5600, 7200, 8400, 8700,
      9500,
    ];

    for (const now of timestamps) {
      const mock = makeMockCtx();
      drawTv(mock.ctx, state, now, 480, 360);
      expect(mock.getDepth()).toBe(0);
      expect(mock.isFinite()).toBe(true);
      expect(mock.texts).toContain('CH2  DINERO');
      expect(mock.texts).toContain('EMAIL ALERTS');
      expect(mock.texts).toContain('STATEMENT');
      expect(mock.texts).toContain('OFFLINE · ENCRYPTED');
    }
  });

  test('progresses from matching to aligning to reconciled and shows fuzzy badge', () => {
    const state = createTvState({ win: 52, rr: 1.6, risk: 1 });
    state.ch = 1;
    state.since = 0;

    const early = makeMockCtx();
    drawTv(early.ctx, state, 450, 480, 360);
    expect(early.texts).toContain('MATCHING  0 / 4');

    const fuzzy = makeMockCtx();
    drawTv(fuzzy.ctx, state, 2000, 480, 360);
    expect(fuzzy.texts).toContain('≈');

    const aligning = makeMockCtx();
    drawTv(aligning.ctx, state, 4900, 480, 360);
    expect(aligning.texts).toContain('ALIGNING  4 / 4');

    const hold = makeMockCtx();
    drawTv(hold.ctx, state, 6000, 480, 360);
    expect(hold.texts).toContain('4 / 4 RECONCILED');
    expect(hold.texts).toContain('ALIGNED');
    expect(hold.texts).toContain('≈');
    expect(hold.texts).toContain('=');
    expect(hold.texts).toContain('CARD SWIGGY');
    expect(hold.texts).toContain('POS SWIGGY');
    expect(hold.texts).toContain('52,000');
  });
});

describe('drawTv formula flashcards channel', () => {
  test('fits every CFA formula cleanly inside the cream card at peak width', () => {
    const state = createTvState({ win: 52, rr: 1.6, risk: 1 });
    state.ch = 2;
    state.since = 0;

    for (let i = 0; i < FORMULAS.length; i++) {
      let cardWidth = 0;
      let formulaFontPx = 0;
      let formulaWidth = 0;
      const formula = FORMULAS[i][1];
      let currentFont = '';

      const ctx = {
        fillStyle: '',
        strokeStyle: '',
        lineWidth: 1,
        textAlign: 'left',
        get font() {
          return currentFont;
        },
        set font(val: string) {
          currentFont = val;
        },
        setTransform: () => {},
        fillRect: (_x: number, y: number, w: number, h: number) => {
          if (y === 90 && h === 200) cardWidth = w;
        },
        measureText: (text: string) => {
          const m = /(\d+(?:\.\d+)?)px/.exec(currentFont);
          const px = m ? Number(m[1]) : 16;
          return { width: text.length * px * 0.62 };
        },
        fillText: (text: string) => {
          if (text === formula) {
            const m = /(\d+(?:\.\d+)?)px/.exec(currentFont);
            formulaFontPx = m ? Number(m[1]) : 16;
            formulaWidth = text.length * formulaFontPx * 0.62;
          }
        },
      } as unknown as CanvasRenderingContext2D;

      // Sample right at peak card width (flip = 1.0) for card i.
      drawTv(ctx, state, i * 2500, 480, 360);
      expect(cardWidth).toBe(424);
      expect(formulaWidth).toBeLessThanOrEqual(cardWidth - 40);
    }
  });
});
