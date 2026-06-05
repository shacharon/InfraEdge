/**
 * P0 Test: Task CRUD Operations
 * Verifies all CRUD operations work correctly
 */

import { test, expect } from '@playwright/test';
import { LoginPage } from './pages/login.page';
import { DashboardPage } from './pages/dashboard.page';
import { TaskFormModal } from './pages/task-form-modal.page';
import { KanbanBoard } from './pages/kanban-board.page';

test.describe('P0: Task CRUD Operations', () => {
  let loginPage: LoginPage;
  let dashboardPage: DashboardPage;
  let taskFormModal: TaskFormModal;
  let kanbanBoard: KanbanBoard;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    dashboardPage = new DashboardPage(page);
    taskFormModal = new TaskFormModal(page);
    kanbanBoard = new KanbanBoard(page);

    // Login before each test
    await loginPage.goto();
    await loginPage.login('alice@example.com', 'alice123');
    await dashboardPage.expectVisible();
  });

  test('should create, edit, change status, and delete a task', async ({ page }) => {
    const originalTitle = `E2E CRUD Test - ${Date.now()}`;
    const editedTitle = `E2E CRUD Test - Edited ${Date.now()}`;

    // Part A: Create task
    await dashboardPage.clickNewTask();
    await taskFormModal.expectVisible();
    await taskFormModal.fillForm(originalTitle, 'לביצוע', 'גבוהה');
    await taskFormModal.submit();
    
    // Verify task created in TODO column
    await kanbanBoard.expectTaskInColumn(originalTitle, 'todo');
    await dashboardPage.expectToastMessage('משימה נוצרה בהצלחה');

    // Part B: Edit task
    await kanbanBoard.clickTask(originalTitle);
    await taskFormModal.expectVisible();
    await taskFormModal.fillForm(editedTitle, undefined, 'בינונית');
    await taskFormModal.submit();
    
    // Verify changes reflected
    await kanbanBoard.expectTaskInColumn(editedTitle, 'todo');
    await dashboardPage.expectToastMessage('משימה עודכנה בהצלחה');

    // Part C: Change status
    await kanbanBoard.changeTaskStatus(editedTitle, 'בתהליך');
    await page.waitForTimeout(1000); // Give time for status change
    await dashboardPage.expectToastMessage('משימה עודכנה בהצלחה');

    // Part D: Delete task
    await kanbanBoard.deleteTaskFromModal(editedTitle);
    await kanbanBoard.expectTaskNotExists(editedTitle);
    await dashboardPage.expectToastMessage('משימה נמחקה בהצלחה');
  });
});
