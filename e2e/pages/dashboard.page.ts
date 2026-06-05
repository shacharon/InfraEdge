/**
 * Dashboard Page Object
 * Handles all interactions with the dashboard page
 */

import { Page, expect } from '@playwright/test';

export class DashboardPage {
  constructor(private page: Page) {}

  async expectVisible() {
    await expect(this.page).toHaveURL('/dashboard');
    await expect(this.page.getByRole('heading', { name: 'לוח' })).toBeVisible();
  }

  async clickNewTask() {
    await this.page.getByRole('button', { name: 'משימה חדשה' }).click();
  }

  async search(term: string) {
    const searchInput = this.page.getByPlaceholder('חיפוש משימות...');
    await searchInput.clear();
    await searchInput.fill(term);
    await this.page.waitForTimeout(500);
  }

  async clearSearch() {
    const searchInput = this.page.getByPlaceholder('חיפוש משימות...');
    await searchInput.clear();
    await this.page.waitForTimeout(500);
  }

  async filterByPriority(priorityName: string) {
    await this.page.locator('app-task-filter').getByRole('button', { name: priorityName }).click();
  }

  async clearFilters() {
    await this.page.locator('app-task-filter').getByRole('button', { name: 'הכל' }).click();
  }

  async expectTaskCount(count: number) {
    const tasks = this.page.locator('h3');
    await expect(tasks).toHaveCount(count);
  }

  async logout() {
    await this.page.getByTitle('התנתק').click();
    await this.page.waitForURL('/login');
  }

  async expectToastMessage(message: string) {
    const toast = this.page.locator('[role="alert"]', { hasText: message }).first();
    await expect(toast).toBeVisible({ timeout: 5000 });
  }
}
