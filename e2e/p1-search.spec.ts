/**
 * P1 Test: Search Functionality
 * Verifies search filters tasks by title
 */

import { test } from '@playwright/test';
import { LoginPage } from './pages/login.page';
import { DashboardPage } from './pages/dashboard.page';
import { TaskFormModal } from './pages/task-form-modal.page';
import { KanbanBoard } from './pages/kanban-board.page';

test.describe('P1: Search Functionality', () => {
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

  test('should filter tasks by search term', async ({ page }) => {
    const timestamp = Date.now();
    const taskBackend = `Backend API Integration ${timestamp}`;
    const taskFrontend = `Frontend Dashboard ${timestamp}`;
    const taskDatabase = `Database Schema ${timestamp}`;

    // Create 3 tasks with different titles
    await dashboardPage.clickNewTask();
    await taskFormModal.fillForm(taskBackend, 'לביצוע', 'גבוהה');
    await taskFormModal.submit();
    await page.waitForTimeout(500);

    await dashboardPage.clickNewTask();
    await taskFormModal.fillForm(taskFrontend, 'לביצוע', 'בינונית');
    await taskFormModal.submit();
    await page.waitForTimeout(500);

    await dashboardPage.clickNewTask();
    await taskFormModal.fillForm(taskDatabase, 'לביצוע', 'נמוכה');
    await taskFormModal.submit();
    await page.waitForTimeout(500);

    // Search for "Backend"
    await dashboardPage.search('Backend');
    await kanbanBoard.expectTaskInColumn(taskBackend, 'todo');

    // Search for "Dashboard"
    await dashboardPage.search('Dashboard');
    await kanbanBoard.expectTaskInColumn(taskFrontend, 'todo');

    // Clear search - all tasks visible
    await dashboardPage.clearSearch();
    await kanbanBoard.expectTaskInColumn(taskBackend, 'todo');
    await kanbanBoard.expectTaskInColumn(taskFrontend, 'todo');
    await kanbanBoard.expectTaskInColumn(taskDatabase, 'todo');
  });
});
