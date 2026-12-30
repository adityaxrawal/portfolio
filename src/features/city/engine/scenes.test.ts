import { describe, expect, test } from 'vitest';

import { createCity } from './cityScene';
import { createFooter } from './footerScene';
import type { Ctx } from './pixel';
import { createPostScene } from './postScene';

// A context that fails on any use, to prove nothing is drawn before sizing.
const angry = new Proxy({} as Ctx, {
  get: () => {
    throw new Error('drew before the scene was sized');
  },
  set: () => {
    throw new Error('drew before the scene was sized');
  },
});

describe('scenes wait until they are sized', () => {
  test('the city draws nothing before build', () => {
    expect(() => createCity().draw(angry, 16, 12, 0.5, false)).not.toThrow();
  });
  test('the footer draws nothing before build', () => {
    expect(() => createFooter().draw(angry, 16, 12, false)).not.toThrow();
  });
  test('the post box street draws nothing before build', () => {
    expect(createPostScene().draw(angry, 16, false)).toBe(false);
  });
});
