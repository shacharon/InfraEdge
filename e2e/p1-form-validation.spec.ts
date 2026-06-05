/**
 * P1 Test: Form Validation
 * Verifies form validation prevents invalid submissions
 */

import { test, expect } from '@playwright/test';
import { LoginPage } from './pages/login.page';
import { DashboardPage } from './pages/dashboard.page';
import { TaskFormModal } from './pages/task-form-modal.page';

test.describe('P1: Form Validation', () => {
  let loginPage: LoginPage;
  let dashboardPage: DashboardPage;
  let taskFormModal: TaskFormModal;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    dashboardPage = new DashboardPage(page);
    taskFormModal = new TaskFormModal(page);

    // Login
    await loginPage.goto();
    await loginPage.login('alice@example.com', 'alice123');
    await dashboardPage.expectVisible();
  });

  test('should prevent submission with invalid data', async ({ page }) => {
    // Open task form
    await dashboardPage.clickNewTask();
    await taskFormModal.expectVisible();

    // Try to submit with empty title
    const submitButton = page.getByRole('button', { name: /צור משימה/ });
    await expect(submitButton).toBeDisabled();

    // Fill title with only 2 characters (min is 3)
    await taskFormModal.fillForm('AB');
    const titleInput = page.getByLabel('כותרת');
    await titleInput.blur(); // Trigger validation
    await taskFormModal.expectValidationError('הכותרת חייבת להכיל לפחות 3 תווים');

    // Fill valid title
    await taskFormModal.fillForm('Valid Task Title');
    await expect(submitButton).not.toBeDisabled();

    // Submit successfully
    await taskFormModal.submit();
    
    // Verify task created
    await dashboardPage.expectToastMessage('משימה נוצרה בהצלחה');
  });
});
