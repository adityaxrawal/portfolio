import { test, expect } from '@playwright/test';

test.describe('Visual Regression', () => {
  const snapshots = [
    { name: 'home', path: '/' },
    { name: 'companies', path: '/companies' },
  ];

  for (const { name, path } of snapshots) {
    test(`${name} page — desktop`, async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 800 });
      await page.goto(path);
      // Let the canvas and animations settle
      await page.waitForLoadState('networkidle');
      // Wait for loader to disappear if present
      await expect(page.locator('.loader-container').first()).not.toBeVisible({ timeout: 15000 }).catch(() => {});

      await expect(page).toHaveScreenshot(`${name}-desktop.png`, {
        fullPage: true,
        maxDiffPixelRatio: 0.05, // Allowing minor differences due to canvas rendering/animations
      });
    });

    test(`${name} page — mobile`, async ({ page }) => {
      await page.setViewportSize({ width: 375, height: 812 });
      await page.goto(path);
      await page.waitForLoadState('networkidle');
      await expect(page.locator('.loader-container').first()).not.toBeVisible({ timeout: 15000 }).catch(() => {});

      await expect(page).toHaveScreenshot(`${name}-mobile.png`, {
        fullPage: true,
        maxDiffPixelRatio: 0.05,
      });
    });
  }
});
