import { test, expect } from '@playwright/test';

test.describe('Advanced UI Widgets', () => {
    test('Automate Dual-Handle Price Range Slider', async ({ page }) => {
        // 1. Navigate to the practice site
        await page.goto('https://testautomationpractice.blogspot.com/');
        await page.waitForLoadState('networkidle');

        console.log('Navigated to practice site.');

        // 2. Locate the Price Range slider handles
        // jQuery UI sliders usually have handles with class .ui-slider-handle
        const handles = page.locator('#slider-range .ui-slider-handle');
        await expect(handles).toHaveCount(2);

        const leftHandle = handles.nth(0);
        const rightHandle = handles.nth(1);

        // 3. Move Handle A (Left) to 50
        // We'll use keyboard events as they are more precise than dragging for specific values
        await leftHandle.click();
        console.log('Setting left handle...');
        for (let i = 0; i < 5; i++) { // Assuming steps of 10 or similar, adjusting until target
            await page.keyboard.press('ArrowRight');
        }

        // 4. Move Handle B (Right) to 400
        await rightHandle.click();
        console.log('Setting right handle...');
        for (let i = 0; i < 20; i++) { // Moving left to decrease from default max
            await page.keyboard.press('ArrowLeft');
        }

        // 5. Verify the displayed amount
        const amountDisplay = page.locator('#amount');
        const finalValue = await amountDisplay.inputValue();
        console.log(`Final Range Displayed: ${finalValue}`);

        // 6. Final verification and screenshot
        await page.screenshot({ path: 'test-results/price-range.png' });

        // Success Criteria Check
        expect(finalValue).toContain('50');
        expect(finalValue).toContain('400');
    });
});
