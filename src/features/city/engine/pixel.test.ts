import { describe, expect, test } from 'vitest';

import { darkAt, mix, skyAt, textW5 } from './pixel';

describe('pixel helpers', () => {
  test('mix blends two colours', () => {
    expect(mix('#000000', '#ffffff', 0)).toBe('#000000');
    expect(mix('#000000', '#ffffff', 1)).toBe('#ffffff');
    expect(mix('#000000', '#ffffff', 0.5)).toBe('#808080');
  });

  test('darkAt is day at noon, night at midnight and in between at dusk', () => {
    expect(darkAt(12)).toBe(0);
    expect(darkAt(0)).toBe(1);
    const dusk = darkAt(18.3);
    expect(dusk).toBeGreaterThan(0);
    expect(dusk).toBeLessThan(1);
  });

  test('skyAt returns two hex colours for any hour', () => {
    for (let h = 0; h < 24; h += 0.5) {
      const [top, bottom] = skyAt(h);
      expect(top).toMatch(/^#[0-9a-f]{6}$/i);
      expect(bottom).toMatch(/^#[0-9a-f]{6}$/i);
    }
  });

  test('the 5×7 font is six pixels a character', () => {
    expect(textW5('MG ROAD')).toBe(41);
  });
});
