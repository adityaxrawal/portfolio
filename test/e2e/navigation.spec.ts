import { test, expect } from '../fixtures/fixtures';

test.describe('Navigation', () => {
  test('navigates to home page successfully', async ({ homePage }) => {
    await homePage.goto();
    // Verify we landed on home by checking URL
    await homePage.expectUrl('/');
    await expect(homePage.heroSection).toBeVisible();
  });

  test('navigates to companies page successfully', async ({ companiesPage }) => {
    await companiesPage.goto();
    // Verify we landed on companies page by checking URL
    await companiesPage.expectUrl('/companies');
    await expect(companiesPage.heading).toBeVisible();
  });

  test('loads 404 behavior for unknown routes', async ({ page }) => {
    await page.goto('/unknown-route-123xyz');
    // For this portfolio, the wildcard '*' route redirects/loads PortfolioPage (home)
    // based on src/config/routes.tsx configuration.
    await expect(page).toHaveURL(/.*unknown-route-123xyz/);
    await expect(page.locator('.hero-section-wrapper')).toBeVisible(); // Falls back to home components
  });

  test('browser back/forward navigation works between pages', async ({ homePage, companiesPage, page }) => {
    await homePage.goto();
    await companiesPage.goto();
    await companiesPage.expectUrl('/companies');

    await page.goBack();
    await homePage.expectUrl('/');

    await page.goForward();
    await companiesPage.expectUrl('/companies');
  });
});
