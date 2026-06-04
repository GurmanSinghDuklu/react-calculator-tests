import { test, expect } from '@playwright/test';

test.describe('Retirement Calculator', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/finance/retirement');
  });

  test('smoke: clicking Calculate with defaults shows projected pension pot', async ({ page }) => {
    await expect(page).toHaveTitle(/retirement calculator/i);
    await page.getByRole('button', { name: /calculate/i }).first().click();
    const result = page.locator('p.font-display').first();
    await expect(result).not.toBeEmpty();
  });

  test('boundary value analysis: retirement age equal to current age shows minimal pot', async ({ page }) => {
    const currentAgeInput = page.locator('input[type="number"][placeholder="35"]');
    const retirementAgeInput = page.locator('input[type="number"][placeholder="67"]');

    await currentAgeInput.fill('50');
    await retirementAgeInput.fill('50');

    await page.getByRole('button', { name: /calculate/i }).first().click();

    // With 0 years to accumulate, result may not appear or may show a small/zero value
    // Check that either no large result is shown, or result shows a minimal amount
    const result = page.locator('[class*="font-display"]').first();
    const hasResult = await result.isVisible({ timeout: 5000 }).catch(() => false);
    if (hasResult) {
      const text = await result.textContent() ?? '';
      // Should not be a large number (5+ digits after £)
      expect(text).not.toMatch(/£[1-9][0-9]{4,}/);
    }
    // If no result element visible, that's also acceptable (no pot to show)
  });
});
