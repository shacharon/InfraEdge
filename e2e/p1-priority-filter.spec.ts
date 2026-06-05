/**
 * P1 Test: Priority Filter
 * Verifies priority filtering works correctly
 */

import { test } from '@playwright/test';
import { LoginPage } from './pages/login.page';
import { DashboardPage } from './pages/dashboard.page';
import { TaskFormModal } from './pages/task-form-modal.page';
import { KanbanBoard } from './pages/kanban-board.page';

test.describe('P1: Priority Filter', () => {
  let loginPage: LoginPage;
  let dashboardPage: DashboardPage;
  let taskFormModal: TaskFormModal;
  let kanbanBoard: KanbanBoard;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    dashboardPage = new DashboardPage(page);
    taskFormModal = new TaskFormModal(page);
    kanbanBoard = new KanbanBoard(page);

    // Login
    await loginPage.goto();
    await loginPage.login('alice@example.com', 'alice123');
    await dashboardPage.expectVisible();
  });

  test('should filter tasks by priority', async ({ page }) => {
    const timestamp = Date.now();
    const taskA = `Task High Priority ${timestamp}`;
    const taskB = `Task Medium Priority ${timestamp}`;
    const taskC = `Task Low Priority ${timestamp}`;

    // Create 3 tasks with different priorities
    await dashboardPage.clickNewTask();
    await taskFormModal.fillForm(taskA, 'לביצוע', 'גבוהה');
    await taskFormModal.submit();
    await page.waitForTimeout(500);

    await dashboardPage.clickNewTask();
    await taskFormModal.fillForm(taskB, 'לביצוע', 'בינונית');
    await taskFormModal.submit();
    await page.waitForTimeout(500);

    await dashboardPage.clickNewTask();
    await taskFormModal.fillForm(taskC, 'לביצוע', 'נמוכה');
    await taskFormModal.submit();
    await page.waitForTimeout(500);

    // Filter by HIGH priority
    await dashboardPage.filterByPriority('גבוהה');
    await page.waitForTimeout(500);
    await kanbanBoard.expectTaskInColumn(taskA, 'todo');
    
    // Filter by MEDIUM priority
    await dashboardPage.filterByPriority('בינונית');
    await page.waitForTimeout(500);
    await kanbanBoard.expectTaskInColumn(taskB, 'todo');

    // Filter by LOW priority
    await dashboardPage.filterByPriority('נמוכה');
    await page.waitForTimeout(500);
    await kanbanBoard.expectTaskInColumn(taskC, 'todo');

    // Clear filter - all tasks should be visible
    await dashboardPage.clearFilters();
    await page.waitForTimeout(500);
    await kanbanBoard.expectTaskInColumn(taskA, 'todo');
    await kanbanBoard.expectTaskInColumn(taskB, 'todo');
    await kanbanBoard.expectTaskInColumn(taskC, 'todo');
  });
});
