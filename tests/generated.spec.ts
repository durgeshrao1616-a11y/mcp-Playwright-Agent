import { test, expect } from '@playwright/test';
test('Navigate to google.com and search for 'Playwright'', async ({ page }) => {
  await page.goto('https://google.com');
  await page.screenshot({ path: 'test-results/screenshot.png' });
});