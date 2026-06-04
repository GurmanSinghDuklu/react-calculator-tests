import { test, expect } from '@playwright/test';

test.describe('Mortgage Calculator', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/finance/mortgage');
  });

  test('smoke: page loads and default monthly payment is displayed', async ({ page }) => {
    await expect(page).toHaveTitle(/mortgage calculator/i);

    // Click Calculate to trigger the result display
    await page.click('button:has-text("Calculate Mortgage")');

    const result = page.locator('p.font-display.text-4xl.text-white').first();
    await expect(result).not.toBeEmpty();
  });

  test('equivalence partitioning: changing interest rate updates monthly payment', async ({ page }) => {
    // Get default result
    await page.click('button:has-text("Calculate Mortgage")');
    const result = page.locator('p.font-display.text-4xl.text-white').first();
    const defaultValue = await result.textContent();

    // Change interest rate and recalculate
    const rateInput = page.locator('input[type="number"][placeholder="4.5"]');
    await rateInput.fill('7');
    await page.click('button:has-text("Calculate Mortgage")');

    await expect(result).not.toHaveText(defaultValue!);
  });

  test('boundary value analysis: loan exceeds property value shows LTV over 100%', async ({ page }) => {
    const propertyInput = page.locator('input[type="number"][placeholder="350,000"]');
    const loanInput = page.locator('input[type="number"][placeholder="280,000"]');

    await propertyInput.fill('350000');
    await loanInput.fill('500000');

    // LTV updates live as inputs change
    const ltvEl = page.locator('p').filter({ hasText: /LTV:/ }).first();
    await expect(ltvEl).toContainText(/1\d\d/); // e.g. "142.9%"
  });
});
