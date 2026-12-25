import { Locator, Page } from '@playwright/test';

import { BasePage } from './BasePage';

export class HomePage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  get loader(): Locator {
    return this.page.locator('.loader-container').first();
  }

  get heroSection(): Locator {
    return this.page.locator('.hero-section-wrapper');
  }

  get workSection(): Locator {
    return this.page.locator('.work-v2-section');
  }

  get projectSection(): Locator {
    return this.page.locator('.proj-v2-section');
  }

  get technologySection(): Locator {
    return this.page.locator('.tech-v2-section');
  }

  get footer(): Locator {
    return this.page.locator('.footer-v3-root');
  }

  get themeToggleBtn(): Locator {
    return this.page.locator('button[aria-label="Toggle theme"]').first();
  }

  get contactButton(): Locator {
    return this.page.getByRole('button', { name: /contact/i }).first();
  }

  async goto() {
    await super.goto('/');
  }

  async toggleTheme() {
    if (await this.themeToggleBtn.isVisible()) {
      await this.themeToggleBtn.click();
    }
  }
}
