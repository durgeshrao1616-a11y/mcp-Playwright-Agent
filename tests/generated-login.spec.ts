// spec: specs/generated-plan.md
// seed: tests/seed.spec.ts
import { test, expect } from '@playwright/test';

test.describe('Login Tests', () => {
  test('Valid Login', async ({ page }) => {
    // 1. Navigate to the login page
    await page.goto('https://www.google.com/travel/flights?gl=US&hl=en-US');

    // 2. Wait for username input to be visible
    await page.waitForSelector('input[name="username"]');

    // 3. Fill username
    await page.fill('input[name="username"]', 'Admin');

    // 4. Fill password
    await page.fill('input[name="password"]', 'admin123');

    // 5. Click Login button
    await page.click('button[type="submit"]');

    // 6. Verify dashboard URL
    await expect(page).toHaveURL(/dashboard/);

    // 7. Verify page title
    await expect(page).toHaveTitle(/OrangeHRM/);

    // 8. Verify user profile is visible
    await expect(page.locator('.oxd-userdropdown')).toBeVisible();

  });
});
