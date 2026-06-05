/**
 * Login Page Object
 * Handles all interactions with the login page
 */

import { Page, expect } from '@playwright/test';

export class LoginPage {
  constructor(private page: Page) {}

  async goto() {
    await this.page.goto('/login');
    await this.page.locator('#email').waitFor({ state: 'visible' });
  }

  async login(email: string, password: string) {
    await this.page.locator('#email').fill(email);
    await this.page.locator('#password').fill(password);
    await this.page.getByRole('button', { name: 'התחברות' }).click();
    await this.page.waitForURL('/dashboard');
  }

  async expectVisible() {
    await expect(this.page).toHaveURL('/login');
    await expect(this.page.getByRole('button', { name: 'התחברות' })).toBeVisible();
  }

  async expectLoginError() {
    await expect(this.page.locator('.text-red-600')).toBeVisible();
  }
}
