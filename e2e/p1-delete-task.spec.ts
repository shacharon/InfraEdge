/**
 * P1 Test: Delete Task
 * Verifies deleting a task from the board with confirm dialog
 */

import { test } from '@playwright/test';
import { LoginPage } from './pages/login.page';
import { DashboardPage } from './pages/dashboard.page';
import { TaskFormModal } from './pages/task-form-modal.page';
import { KanbanBoard } from './pages/kanban-board.page';

test.describe('P1: Delete Task', () => {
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

  test('should delete task from board after confirmation', async () => {
    const taskTitle = `Delete Task ${Date.now()}`;

    await dashboardPage.clickNewTask();
    await taskFormModal.fillForm(taskTitle, 'לביצוע', 'גבוהה');
    await taskFormModal.submit();
    await kanbanBoard.expectTaskInColumn(taskTitle, 'todo');

    await kanbanBoard.deleteTaskFromBoard(taskTitle);
    await kanbanBoard.expectTaskNotExists(taskTitle);
    await dashboardPage.expectToastMessage('משימה נמחקה בהצלחה');
  });
});
