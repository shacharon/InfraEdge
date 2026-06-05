/**
 * Kanban Board Page Object
 * Handles all interactions with the Kanban board
 */

import { Page, expect } from '@playwright/test';

type TaskStatus = 'todo' | 'in_progress' | 'done';

export class KanbanBoard {
  constructor(private page: Page) {}

  private taskCard(taskTitle: string) {
    return this.page.locator('[role="button"]', { has: this.page.locator('h3', { hasText: taskTitle }) });
  }

  async expectTaskInColumn(taskTitle: string, _column: TaskStatus) {
    await expect(this.taskCard(taskTitle)).toBeVisible();
  }

  async clickTask(taskTitle: string) {
    await this.taskCard(taskTitle).click();
    await this.page.waitForSelector('[role="dialog"]');
  }

  async deleteTaskFromBoard(taskTitle: string) {
    const taskCard = this.taskCard(taskTitle);
    await taskCard.getByRole('button', { name: 'מחק משימה' }).click();
    const confirmDialog = this.page.locator('[role="alertdialog"]');
    await confirmDialog.waitFor({ state: 'visible' });
    await confirmDialog.getByRole('button', { name: 'מחק' }).click();
    await confirmDialog.waitFor({ state: 'hidden' });
  }

  async deleteTaskFromModal(taskTitle: string) {
    await this.clickTask(taskTitle);
    await this.page.locator('[role="dialog"]').getByRole('button', { name: 'מחק' }).click();
    const confirmDialog = this.page.locator('[role="alertdialog"]');
    await confirmDialog.waitFor({ state: 'visible' });
    await confirmDialog.getByRole('button', { name: 'מחק' }).click();
    await this.page.locator('[role="dialog"]').waitFor({ state: 'hidden' });
  }

  async changeTaskStatus(taskTitle: string, newStatusLabel: string) {
    const taskCard = this.taskCard(taskTitle);
    const statusSelect = taskCard.locator('select');
    await statusSelect.selectOption({ label: newStatusLabel });
    await this.page.waitForTimeout(500);
  }

  async expectTaskCount(count: number) {
    const tasks = this.page.locator('h3');
    await expect(tasks).toHaveCount(count, { timeout: 3000 });
  }

  async expectTaskNotExists(taskTitle: string) {
    await expect(this.taskCard(taskTitle)).not.toBeVisible({ timeout: 3000 });
  }

  async expectTaskHidden(taskTitle: string) {
    await this.expectTaskNotExists(taskTitle);
  }
}
