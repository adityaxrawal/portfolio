import { beforeAll, describe, expect, test } from 'vitest';

import type { Ctx } from './pixel';
import { createPostScene } from './postScene';

const fakeContext = () =>
  new Proxy({} as Record<string | symbol, unknown>, {
    get(target, prop) {
      if (prop in target) return target[prop];
      if (prop === 'getImageData')
        return (_x: number, _y: number, w: number, h: number) => ({
          data: new Uint8ClampedArray(w * h * 4),
        });
      return () => undefined;
    },
    set(target, prop, value) {
      target[prop] = value;
      return true;
    },
  });

beforeAll(() => {
  HTMLCanvasElement.prototype.getContext = (() =>
    fakeContext()) as unknown as HTMLCanvasElement['getContext'];
});

describe('createPostScene delivery state machine', () => {
  test('holds in wait phase until succeed(), then drops once and leaves', () => {
    const scene = createPostScene();
    const ctx = fakeContext() as unknown as Ctx;
    scene.build(160, 80);

    scene.start();
    expect(scene.phase()).toBe('ride');
    expect(scene.deliveryState()).toBe('sending');

    // Advance enough frames for the scooter to reach the post box.
    let droppedCount = 0;
    for (let i = 0; i < 120; i += 1) {
      if (scene.draw(ctx, i * 16.67, false)) droppedCount += 1;
    }
    expect(scene.phase()).toBe('wait');
    expect(droppedCount).toBe(0);

    // Only once succeed() arrives does it drop and leave.
    scene.succeed();
    for (let i = 120; i < 240; i += 1) {
      if (scene.draw(ctx, i * 16.67, false)) droppedCount += 1;
    }
    expect(droppedCount).toBe(1);
    expect(['leave', 'idle']).toContain(scene.phase());
  });

  test('returns without dropping when fail() happens during wait', () => {
    const scene = createPostScene();
    const ctx = fakeContext() as unknown as Ctx;
    scene.build(160, 80);

    scene.start();
    for (let i = 0; i < 10; i += 1) {
      scene.draw(ctx, i * 16.67, true); // reduced motion jumps to stop
    }
    expect(scene.phase()).toBe('wait');

    scene.fail();
    expect(scene.phase()).toBe('return');

    let droppedCount = 0;
    for (let i = 10; i < 40; i += 1) {
      if (scene.draw(ctx, i * 16.67, false)) droppedCount += 1;
    }
    expect(droppedCount).toBe(0);
  });

  test('returns without dropping if fail() arrives while still riding', () => {
    const scene = createPostScene();
    const ctx = fakeContext() as unknown as Ctx;
    scene.build(160, 80);

    scene.start();
    scene.draw(ctx, 16, false);
    scene.fail();

    let droppedCount = 0;
    for (let i = 2; i < 60; i += 1) {
      if (scene.draw(ctx, i * 16.67, false)) droppedCount += 1;
    }
    expect(droppedCount).toBe(0);
    expect(scene.phase()).toBe('idle');
  });

  test('drops smoothly if succeed() arrives while still riding', () => {
    const scene = createPostScene();
    const ctx = fakeContext() as unknown as Ctx;
    scene.build(160, 80);

    scene.start();
    scene.draw(ctx, 16, false);
    scene.succeed();

    let droppedCount = 0;
    for (let i = 2; i < 200; i += 1) {
      if (scene.draw(ctx, i * 16.67, false)) droppedCount += 1;
    }
    expect(droppedCount).toBe(1);
  });
});
