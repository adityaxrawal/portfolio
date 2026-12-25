import AxeBuilder from '@axe-core/playwright';

import { test, expect } from '../fixtures/fixtures';

test.describe('Accessibility — Axe automated scan', () => {
  const pages = ['/', '/companies'];

  for (const pagePath of pages) {
    test(`Page ${pagePath} should not have any automatically detectable accessibility violations`, async ({ page }) => {
      await page.goto(pagePath);
      await page.waitForLoadState('networkidle');
      
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
        // Optional: Exclude third-party elements or problematic elements out of control
        // .exclude('iframe') 
        .analyze();
        
      expect(results.violations).toEqual([]);
    });
  }
});
