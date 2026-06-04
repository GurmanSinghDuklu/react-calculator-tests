import { test, expect } from '@playwright/test';

test.describe('Compound Interest Calculator', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/finance/compound-interest');
  });

  test('smoke: clicking Calculate Growth with defaults shows a result', async ({ page }) => {
    await expect(page).toHaveTitle(/compound interest/i);
    await page.getByRole('button', { name: /calculate growth/i }).click();
    const result = page.locator('div.font-display').first();
    await expect(result).not.toBeEmpty();
  });

  test('boundary value analysis: 0% interest rate means final value equals principal', async ({ page }) => {
    // Set monthly contribution to 0 so final value equals principal only
    const monthlyInput = page.locator('input[type="number"][placeholder="500"]');
    await monthlyInput.fill('0');

    const rateInput = page.locator('input[type="number"][placeholder="8"]');
    await rateInput.fill('0');

    await page.getByRole('button', { name: /calculate growth/i }).click();

    // First result div is the final value; with 0% rate and 0 monthly contributions it should equal principal £10,000
    const result = page.locator('div.font-display').first();
    await expect(result).toHaveText(/£10,000|10000/);
  });
});
