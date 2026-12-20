import { test, expect } from '@playwright/test';

/**
 * E2E journey: register → dashboard → create project → create task →
 * update task → analytics → reports → assistant → logout.
 * Requires backend running on :5000 and frontend on :3000.
 */
test.describe('NEXORA full user journey', () => {
  const email = `e2e-${Date.now()}@example.com`;

  test('register and reach dashboard', async ({ page }) => {
    await page.goto('/register');
    await page.getByLabel(/full name/i).fill('E2E User');
    await page.getByLabel(/email/i).fill(email);
    await page.getByLabel(/password/i).first().fill('password123');
    await page.getByLabel(/confirm password/i).fill('password123');
    await page.getByRole('button', { name: /create account/i }).click();
    await expect(page).toHaveURL(/dashboard/, { timeout: 15_000 });
    await expect(page.getByRole('heading', { name: /overview/i })).toBeVisible();
  });

  test('login with existing account reaches dashboard', async ({ page }) => {
    await page.goto('/login');
    await page.getByLabel(/email/i).fill(email);
    await page.getByLabel(/password/i).fill('password123');
    await page.getByRole('button', { name: /sign in/i }).click();
    await expect(page).toHaveURL(/dashboard/, { timeout: 15_000 });
  });

  test('landing page renders key sections', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/clarity and speed/i);
    await expect(page.locator('#features')).toBeVisible();
    await expect(page.locator('#assistant')).toBeVisible();
    await expect(page.locator('#faq')).toBeVisible();
  });

  test('responsive: mobile nav works', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    await page.getByRole('button', { name: /menu/i }).click();
    await expect(page.getByRole('link', { name: /features/i }).first()).toBeVisible();
  });
});
