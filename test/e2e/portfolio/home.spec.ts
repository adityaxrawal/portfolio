import { test, expect } from '../../fixtures/fixtures';

test.describe('Home Page Features', () => {
  test.beforeEach(async ({ homePage }) => {
    await homePage.goto();
  });

  test('should display all main sections', async ({ homePage }) => {
    await expect(homePage.heroSection).toBeVisible();
    
    // We might need to scroll or wait for them if lazy loaded, 
    // but initially they should be attached to DOM or load upon scroll.
    // Assuming SnapLayout loads them or they render quickly.
    await homePage.workSection.scrollIntoViewIfNeeded();
    await expect(homePage.workSection).toBeVisible();

    await homePage.projectSection.scrollIntoViewIfNeeded();
    await expect(homePage.projectSection).toBeVisible();

    await homePage.technologySection.scrollIntoViewIfNeeded();
    await expect(homePage.technologySection).toBeVisible();

    await homePage.footer.scrollIntoViewIfNeeded();
    await expect(homePage.footer).toBeVisible();
  });

  test('can toggle theme', async ({ homePage, page }) => {
    // Portfolio toggles dark class on html
    const htmlLocator = page.locator('html');
    
    // Wait for the button to be ready
    await expect(homePage.themeToggleBtn).toBeVisible();
    
    const isInitiallyDark = await htmlLocator.evaluate((node) => node.classList.contains('dark'));
    
    // Toggle
    await homePage.toggleTheme();
    
    // Verify class changed
    const isNowDark = await htmlLocator.evaluate((node) => node.classList.contains('dark'));
    expect(isNowDark).not.toBe(isInitiallyDark);
  });

  test('Konami code activates easter egg', async ({ page }) => {
    // ArrowUp, ArrowUp, ArrowDown, ArrowDown, ArrowLeft, ArrowRight, ArrowLeft, ArrowRight, b, a
    await page.keyboard.press('ArrowUp');
    await page.keyboard.press('ArrowUp');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('b');
    await page.keyboard.press('a');

    // Expect Easter Egg to show up. 
    // In src/app/App.tsx it shows <EasterEgg /> which we can test by expecting confetti or a specific component.
    // Looking for the EasterEgg overlay or canvas.
    const easterEggCanvas = page.locator('canvas[style*="z-index: 100"]').first(); // react-confetti typically uses canvas
    // Wait for it to appear
    await expect(easterEggCanvas).toBeAttached({ timeout: 5000 });
  });
});
