/* eslint-disable react-hooks/rules-of-hooks */
import { test as base, expect } from '@playwright/test';

import { CompaniesPage } from '../pages/CompaniesPage';
import { ContactForm } from '../pages/ContactForm';
import { HomePage } from '../pages/HomePage';
import { ApiClient } from '../utils/api-client';

type Fixtures = {
  homePage: HomePage;
  companiesPage: CompaniesPage;
  contactForm: ContactForm;
  apiClient: ApiClient;
};

export const test = base.extend<Fixtures>({
  homePage: async ({ page }, use) => {
    await use(new HomePage(page));
  },
  companiesPage: async ({ page }, use) => {
    await use(new CompaniesPage(page));
  },
  contactForm: async ({ page }, use) => {
    await use(new ContactForm(page));
  },
  apiClient: async ({ request }, use) => {
    await use(new ApiClient(request));
  },
});

export { expect };
