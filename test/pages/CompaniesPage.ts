import { Locator, Page } from '@playwright/test';

import { BasePage } from './BasePage';

export class CompaniesPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  get heading(): Locator {
    return this.page.getByRole('heading', { name: /career hub|companies/i }).first();
  }

  get companiesList(): Locator {
    // Modify based on the actual selector for the list of companies
    return this.page.locator('.companies-list, [data-testid="companies-list"]');
  }

  async goto() {
    await super.goto('/companies');
  }
}
