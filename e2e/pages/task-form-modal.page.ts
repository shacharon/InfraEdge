/**
 * Task Form Modal Page Object
 * Handles all interactions with the task creation/editing modal
 */

import { Page, expect } from '@playwright/test';

export class TaskFormModal {
  constructor(private page: Page) {}

  async expectVisible() {
    const modal = this.page.locator('[role="dialog"]');
    await expect(modal).toBeVisible();
  }

  async fillForm(title: string, status?: string, priority?: string) {
    await this.page.getByLabel('כותרת').fill(title);

    if (status) {
      await this.page.getByLabel('סטטוס').selectOption({ label: status });
    }

    if (priority) {
      await this.page.getByLabel('עדיפות').selectOption({ label: priority });
    }
  }

  async submit() {
    const submitButton = this.page.getByRole('button', { name: /צור משימה|שמור/ });
    await submitButton.click();
    await this.page.waitForSelector('[role="dialog"]', { state: 'hidden', timeout: 5000 });
  }

  async cancel() {
    await this.page.getByRole('button', { name: 'ביטול' }).click();
    await this.page.waitForSelector('[role="dialog"]', { state: 'hidden' });
  }

  async delete() {
    await this.page.getByRole('button', { name: 'מחק' }).click();
    await this.page.waitForSelector('[role="alertdialog"]');
    await this.page.getByRole('button', { name: 'מחק' }).last().click();
    await this.page.waitForSelector('[role="alertdialog"]', { state: 'hidden' });
    await this.page.waitForSelector('[role="dialog"]', { state: 'hidden' });
  }

  async expectValidationError(errorMessage: string) {
    const error = this.page.locator('.text-red-600', { hasText: errorMessage });
    await expect(error).toBeVisible();
  }
}
