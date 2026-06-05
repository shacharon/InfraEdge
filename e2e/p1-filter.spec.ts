/**
 * P1 Test: Task Filter
 * Verifies priority filter shows matching tasks and hides others
 */

import { test } from '@playwright/test';
import { LoginPage } from './pages/login.page';
import { DashboardPage } from './pages/dashboard.page';
import { TaskFormModal } from './pages/task-form-modal.page';
import { KanbanBoard } from './pages/kanban-board.page';

test.describe('P1: Task Filter', () => {
  let loginPage: LoginPage;
  let dashboardPage: DashboardPage;
  let taskFormModal: TaskFormModal;
  let kanbanBoard: KanbanBoard;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    dashboardPage = new DashboardPage(page);
    taskFormModal = new TaskFormModal(page);
    kanbanBoard = new KanbanBoard(page);

    await loginPage.goto();
    await loginPage.login('alice@example.com', 'alice123');
    await dashboardPage.expectVisible();
  });

  test('should filter tasks by priority and show only matching tasks', async ({ page }) => {
    const timestamp = Date.now();
    const highTask = `Filter High ${timestamp}`;
    const mediumTask = `Filter Medium ${timestamp}`;
    const lowTask = `Filter Low ${timestamp}`;

    await dashboardPage.clickNewTask();
    await taskFormModal.fillForm(highTask, 'לביצוע', 'גבוהה');
    await taskFormModal.submit();
    await page.waitForTimeout(300);

    await dashboardPage.clickNewTask();
    await taskFormModal.fillForm(mediumTask, 'לביצוע', 'בינונית');
    await taskFormModal.submit();
    await page.waitForTimeout(300);

    await dashboardPage.clickNewTask();
    await taskFormModal.fillForm(lowTask, 'לביצוע', 'נמוכה');
    await taskFormModal.submit();
    await page.waitForTimeout(300);

    await dashboardPage.filterByPriority('גבוהה');
    await page.waitForTimeout(300);
    await kanbanBoard.expectTaskInColumn(highTask, 'todo');
    await kanbanBoard.expectTaskHidden(mediumTask);
    await kanbanBoard.expectTaskHidden(lowTask);

    await dashboardPage.clearFilters();
    await page.waitForTimeout(300);
    await kanbanBoard.expectTaskInColumn(highTask, 'todo');
    await kanbanBoard.expectTaskInColumn(mediumTask, 'todo');
    await kanbanBoard.expectTaskInColumn(lowTask, 'todo');
  });
});
