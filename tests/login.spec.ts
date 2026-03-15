import { test, expect } from '@playwright/test';

test.describe('Login Test Plan', () => {
  test('Valid Login', async ({ page }) => {
    // 1. Navigate to https://opensource-demo.orangehrmlive.com/web/index.php/auth/login
    await page.goto('https://opensource-demo.orangehrmlive.com/web/index.php/auth/login');
    
    // 2. Wait for the login form to be visible.
    // The OrangeHRM demo page sometimes takes a moment to load the form fully.
    await page.waitForSelector('input[name="username"]');

    // 3. Fill the username field with "Admin".
    await page.fill('input[name="username"]', 'Admin');

    // 4. Fill the password field with "admin123".
    await page.fill('input[name="password"]', 'admin123');

    // 5. Click the "Login" button.
    // The button has a specific type and class
    await page.click('button[type="submit"]');

    // 6. Verify that the URL changes to the dashboard (e.g., /dashboard/index).
    await expect(page).toHaveURL(/.*dashboard\/index/);

    // 7. Verify that the user profile picture or dashboard text is visible.
    // We can check if the top bar or dashboard title is visible as confirmation.
    const dashboardHeader = page.locator('h6', { hasText: 'Dashboard' });
    await expect(dashboardHeader).toBeVisible();
  });
});
