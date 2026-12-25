import { test, expect } from '../../fixtures/fixtures';

test.describe('Companies Page', () => {
  test.beforeEach(async ({ companiesPage }) => {
    await companiesPage.goto();
  });

  test('should display the companies list', async ({ companiesPage }) => {
    await expect(companiesPage.heading).toBeVisible();
    await expect(companiesPage.companiesList).toBeVisible();
  });
});
