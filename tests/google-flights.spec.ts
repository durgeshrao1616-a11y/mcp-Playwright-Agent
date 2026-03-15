// spec: specs/flights-plan.md
// seed: tests/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('Google Flights — Mumbai to Delhi Round Trip', () => {
  test('Search for Round Trip Flight and verify first result', async ({ page }) => {

    // 1. Navigate to Google Flights
    await page.goto('https://www.google.com/travel/flights?gl=US&hl=en-US');

    // 2. Verify page title contains "Flights"
    await expect(page).toHaveTitle(/Flights/);

    // 3. Wait for page to fully load
    await page.waitForLoadState('networkidle');

    // 4. Click origin field and type "Mumbai"
    // Google Flights uses a combobox role for inputs
    const originBox = page.locator('[role="combobox"]').nth(2);
    await originBox.click();
    await page.keyboard.type('Mumbai', { delay: 80 });

    // 5. Wait for autocomplete listbox and select Mumbai BOM
    await page.waitForSelector('[role="listbox"]', { timeout: 8000 });
    // First option in listbox typically matches the typed city
    await page.locator('[role="option"]').filter({ hasText: /Mumbai|BOM/i }).first().click();

    // 6. Click destination field and type "Delhi"
    const destBox = page.locator('[role="combobox"]').nth(1);
    await destBox.click();
    await page.keyboard.type('Delhi', { delay: 80 });

    // 7. Wait for autocomplete and select Delhi DEL
    await page.waitForSelector('[role="listbox"]', { timeout: 8000 });
    await page.locator('[role="option"]').filter({ hasText: /Delhi|DEL/i }).first().click();

    // 8. Open the departure date calendar — click the departure date input
    // Google Flights date inputs are inside a container that looks for "Departure"
    const dateInputs = page.locator('input[readonly]');
    await dateInputs.first().click();

    // 9. Wait for the calendar grid to appear
    await page.waitForSelector('[role="grid"]', { timeout: 8000 });

    // 10. Select March 19 as departure — calendar day cells have aria-label like "Wednesday, March 19, 2026"
    await page.locator('[role="gridcell"]')
      .filter({ hasText: '19' })
      .and(page.locator('[aria-label*="March 19"]'))
      .first()
      .click();

    // 11. Select March 28 as return date (calendar stays open for return)
    await page.locator('[role="gridcell"]')
      .filter({ hasText: '28' })
      .and(page.locator('[aria-label*="March 28"]'))
      .first()
      .click();

    // 12. Click Done to confirm dates
    const doneButton = page.locator('button').filter({ hasText: /^Done$/i });
    await doneButton.waitFor({ timeout: 5000 });
    await doneButton.click();

    // 13. Click Search button
    await page.locator('button[aria-label*="Search"]').or(
      page.locator('button').filter({ hasText: /^Search$/i })
    ).first().click();

    // 14. Wait for flight results to appear
    await page.waitForLoadState('networkidle', { timeout: 30000 });

    // ── Verify Results ────────────────────────────────────────────────────
    // Google Flights renders results in a list - wait for visible flight rows
    const firstResultSelector = page.locator('[jsname="IWWDBc"] li').or(
      page.locator('ul[role="list"] li')
    );
    await firstResultSelector.first().waitFor({ timeout: 20000 });

    const count = await firstResultSelector.count();
    expect(count).toBeGreaterThan(0);
    console.log(`✅ Found ${count} flight results`);

    // Log first result details
    const firstText = await firstResultSelector.first().textContent();
    console.log(`\n📋 First flight details:\n${firstText}\n`);

    // Verify a price is shown somewhere on the page ($NNN format)
    await expect(
      page.locator('span, div').filter({ hasText: /\$\d{2,3}/ }).first()
    ).toBeVisible({ timeout: 10000 });

    // Take screenshot
    await page.screenshot({
      path: 'test-results/google-flights-results.png',
      fullPage: false
    });
    console.log('✅ Screenshot saved: test-results/google-flights-results.png');
  });
});
