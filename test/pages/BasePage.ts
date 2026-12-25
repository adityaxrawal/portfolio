import { Page, Locator, expect } from '@playwright/test';

export class BasePage {
  readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  async goto(path: string) {
    await this.page.goto(path);
  }

  async waitForNetworkIdle() {
    await this.page.waitForLoadState('networkidle');
  }

  async getToast(): Promise<Locator> {
    // Portfolio uses an alert/toast style for contact form
    return this.page.locator('[role="alert"]').first();
  }

  async expectToastMessage(message: string | RegExp) {
    const toast = await this.getToast();
    await expect(toast).toContainText(message);
  }

  async expectPageTitle(title: string | RegExp) {
    await expect(this.page).toHaveTitle(title);
  }

  async expectUrl(pattern: string | RegExp) {
    await expect(this.page).toHaveURL(pattern);
  }
}
