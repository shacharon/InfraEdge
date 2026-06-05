/**
 * P0 Test: Happy Path - Login to Logout
 * Verifies core user flow works end-to-end
 */

import { test, expect } from '@playwright/test';
import { LoginPage } from './pages/login.page';
import { DashboardPage } from './pages/dashboard.page';
import { TaskFormModal } from './pages/task-form-modal.page';
import { KanbanBoard } from './pages/kanban-board.page';

test.describe('P0: Happy Path', () => {
  test('should complete full user journey from login to logout', async ({ page }) => {
    // Arrange
    const loginPage = new LoginPage(page);
    const dashboardPage = new DashboardPage(page);
    const taskFormModal = new TaskFormModal(page);
    const kanbanBoard = new KanbanBoard(page);
    
    const taskTitle = `E2E Happy Path Task - ${Date.now()}`;

    // Act & Assert

    // Step 1-4: Login and verify dashboard
    await loginPage.goto();
    await loginPage.login('alice@example.com', 'alice123');
    await dashboardPage.expectVisible();

    // Step 5: Verify user is logged in (check for dashboard elements)
    await expect(page.getByRole('heading', { name: 'לוח' })).toBeVisible();

    // Step 6-8: Create a new task
    await dashboardPage.clickNewTask();
    await taskFormModal.expectVisible();
    await taskFormModal.fillForm(taskTitle, 'לביצוע', 'גבוהה');
    await taskFormModal.submit();

    // Step 9-10: Verify task appears on board with success toast
    await kanbanBoard.expectTaskInColumn(taskTitle, 'todo');
    await dashboardPage.expectToastMessage('משימה נוצרה בהצלחה');

    // Step 11-13: Logout and verify redirect
    await dashboardPage.logout();
    await expect(page).toHaveURL('/login', { timeout: 5000 });
  });
});
