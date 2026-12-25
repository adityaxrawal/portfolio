import { Locator, Page } from '@playwright/test';

import { BasePage } from './BasePage';

export class ContactForm extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  get container(): Locator {
    return this.page.locator('form.gmail-compose');
  }

  get subjectInput(): Locator {
    return this.container.getByLabel('Subject');
  }

  get messageEditor(): Locator {
    return this.container.getByLabel('Message');
  }

  get sendButton(): Locator {
    return this.container.locator('button[type="submit"]');
  }

  get closeButton(): Locator {
    return this.container.getByLabel('Close compose window');
  }

  async fillSubject(subject: string) {
    await this.subjectInput.fill(subject);
  }

  async fillMessage(message: string) {
    await this.messageEditor.fill(message);
  }

  async submit() {
    await this.sendButton.click();
  }
}
