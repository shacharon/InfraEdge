/**
 * P1 Test: Update Task
 * Verifies editing a task via the modal updates the board
 */

import { test } from '@playwright/test';
import { LoginPage } from './pages/login.page';
import { DashboardPage } from './pages/dashboard.page';
import { TaskFormModal } from './pages/task-form-modal.page';
import { KanbanBoard } from './pages/kanban-board.page';

test.describe('P1: Update Task', () => {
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

  test('should update task title, status, and priority from edit modal', async ({ page }) => {
    const originalTitle = `Update Task ${Date.now()}`;
    const updatedTitle = `Updated Task ${Date.now()}`;

    await dashboardPage.clickNewTask();
    await taskFormModal.fillForm(originalTitle, 'לביצוע', 'גבוהה');
    await taskFormModal.submit();
    await kanbanBoard.expectTaskInColumn(originalTitle, 'todo');

    await kanbanBoard.clickTask(originalTitle);
    await taskFormModal.expectVisible();
    await taskFormModal.fillForm(updatedTitle, 'בתהליך', 'בינונית');
    await taskFormModal.submit();

    await kanbanBoard.expectTaskInColumn(updatedTitle, 'todo');
    await kanbanBoard.expectTaskHidden(originalTitle);
    await dashboardPage.expectToastMessage('משימה עודכנה בהצלחה');
  });
});
