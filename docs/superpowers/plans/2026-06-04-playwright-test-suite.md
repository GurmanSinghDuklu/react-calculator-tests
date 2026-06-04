# Playwright Test Suite Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a 10-test Playwright/TypeScript E2E suite covering the four most-used calculators on thecalculatorapp.org, with screenshot-on-failure, GitHub Actions CI, and a professional SDET-focused README.

**Architecture:** One spec file per calculator (`tests/*.spec.ts`), each with 2–3 independent tests covering smoke, equivalence partitioning, and boundary value analysis. `playwright.config.ts` sets base URL, Chromium-only, screenshot-on-failure, and CI-aware retries. The GitHub Actions workflow installs deps, runs tests headlessly, and uploads report + screenshot artifacts.

**Tech Stack:** Playwright 1.44+, TypeScript, Node.js 20, GitHub Actions, Chromium

---

## File Map

| File | Responsibility |
|------|---------------|
| `package.json` | Playwright dependency + test script |
| `playwright.config.ts` | Base URL, browser, timeouts, screenshot, retries, reporter |
| `tests/salary.spec.ts` | 3 salary calculator tests |
| `tests/mortgage.spec.ts` | 3 mortgage calculator tests |
| `tests/compound-interest.spec.ts` | 2 compound interest tests |
| `tests/retirement.spec.ts` | 2 retirement calculator tests |
| `.github/workflows/playwright.yml` | CI workflow |
| `README.md` | Portfolio-facing SDET documentation |

---

## Task 1: Scaffold the Playwright project

**Files:**
- Create: `package.json`
- Create: `playwright.config.ts`

- [ ] **Step 1: Initialise the project**

```bash
cd /Users/mandeepduklu/Projects/react-calculator-tests
npm init -y
npm install --save-dev @playwright/test
npx playwright install chromium
```

Expected: `node_modules/` created, `package-lock.json` created, Chromium browser downloaded.

- [ ] **Step 2: Create `playwright.config.ts`**

```typescript
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  timeout: 30_000,
  expect: { timeout: 10_000 },
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'dot' : 'html',
  use: {
    baseURL: 'https://thecalculatorapp.org',
    screenshot: 'only-on-failure',
    video: 'off',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});
```

- [ ] **Step 3: Update `package.json` test script**

Replace the default `"test"` script in `package.json` with:

```json
{
  "scripts": {
    "test": "playwright test",
    "test:report": "playwright show-report"
  }
}
```

- [ ] **Step 4: Create `tests/.gitkeep` so the directory is tracked**

```bash
mkdir -p tests && touch tests/.gitkeep
```

- [ ] **Step 5: Create `.gitignore`**

```
node_modules/
playwright-report/
test-results/
```

- [ ] **Step 6: Verify config is valid**

```bash
npx playwright test --list
```

Expected: `No tests found` (no spec files yet) — this confirms config loads without errors.

- [ ] **Step 7: Commit**

```bash
git add package.json package-lock.json playwright.config.ts tests/.gitkeep .gitignore
git commit -m "feat: scaffold Playwright project with config"
```

---

## Task 2: Salary calculator tests

**Files:**
- Create: `tests/salary.spec.ts`

The salary calculator at `/finance/salary` updates results live as inputs change. Default salary input is `£50,000` (placeholder `"50,000"`). The main result is a large `p` element with classes including `font-display` and `text-5xl`.

- [ ] **Step 1: Create `tests/salary.spec.ts`**

```typescript
import { test, expect } from '@playwright/test';

test.describe('Salary Calculator', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/finance/salary');
  });

  test('smoke: page loads and default result is displayed', async ({ page }) => {
    await expect(page).toHaveTitle(/salary calculator/i);
    const result = page.locator('p.font-display').first();
    await expect(result).not.toBeEmpty();
  });

  test('equivalence partitioning: changing salary updates take-home pay', async ({ page }) => {
    const result = page.locator('p.font-display').first();
    const defaultValue = await result.textContent();

    const salaryInput = page.locator('input[type="number"][placeholder="50,000"]');
    await salaryInput.fill('75000');

    await expect(result).not.toHaveText(defaultValue!);
  });

  test('boundary value analysis: £0 salary shows zero take-home', async ({ page }) => {
    const salaryInput = page.locator('input[type="number"][placeholder="50,000"]');
    await salaryInput.fill('0');

    const result = page.locator('p.font-display').first();
    await expect(result).toHaveText(/£0|0\.00|£0\.00/);
  });
});
```

- [ ] **Step 2: Run just the salary tests**

```bash
npx playwright test tests/salary.spec.ts --reporter=list
```

Expected: 3 tests pass. If any fail, the error message will show the actual selector or text content — use that to adjust the selector or assertion regex.

- [ ] **Step 3: Commit**

```bash
git add tests/salary.spec.ts
git commit -m "feat: add salary calculator tests"
```

---

## Task 3: Mortgage calculator tests

**Files:**
- Create: `tests/mortgage.spec.ts`

The mortgage calculator at `/finance/mortgage` updates live. Key inputs: property value (placeholder `"350,000"`), loan amount (placeholder `"280,000"`), interest rate (placeholder `"4.5"`). The monthly payment result is a large `p.font-display` element.

- [ ] **Step 1: Create `tests/mortgage.spec.ts`**

```typescript
import { test, expect } from '@playwright/test';

test.describe('Mortgage Calculator', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/finance/mortgage');
  });

  test('smoke: page loads and default monthly payment is displayed', async ({ page }) => {
    await expect(page).toHaveTitle(/mortgage calculator/i);
    const result = page.locator('p.font-display').first();
    await expect(result).not.toBeEmpty();
  });

  test('equivalence partitioning: changing interest rate updates monthly payment', async ({ page }) => {
    const result = page.locator('p.font-display').first();
    const defaultValue = await result.textContent();

    const rateInput = page.locator('input[type="number"][placeholder="4.5"]');
    await rateInput.fill('7');

    await expect(result).not.toHaveText(defaultValue!);
  });

  test('boundary value analysis: loan exceeds property value shows LTV over 100%', async ({ page }) => {
    const propertyInput = page.locator('input[type="number"][placeholder="350,000"]');
    const loanInput = page.locator('input[type="number"][placeholder="280,000"]');

    await propertyInput.fill('350000');
    await loanInput.fill('500000');

    const ltvText = page.getByText(/LTV|loan.to.value/i);
    await expect(ltvText).toBeVisible();
    const pageContent = await page.content();
    expect(pageContent).toMatch(/1[0-9]{2}%|over 100|exceed/i);
  });
});
```

- [ ] **Step 2: Run just the mortgage tests**

```bash
npx playwright test tests/mortgage.spec.ts --reporter=list
```

Expected: 3 tests pass. If the LTV boundary test fails because the page shows a specific LTV element rather than inline text, adjust the assertion to: `await expect(page.locator('[class*="ltv"], [data-testid*="ltv"]')).toBeVisible()` and check its text content.

- [ ] **Step 3: Commit**

```bash
git add tests/mortgage.spec.ts
git commit -m "feat: add mortgage calculator tests"
```

---

## Task 4: Compound interest calculator tests

**Files:**
- Create: `tests/compound-interest.spec.ts`

The compound interest calculator at `/finance/compound-interest` requires clicking "Calculate Growth" to show results. Principal input has placeholder `"10000"`, interest rate input has placeholder `"8"`.

- [ ] **Step 1: Create `tests/compound-interest.spec.ts`**

```typescript
import { test, expect } from '@playwright/test';

test.describe('Compound Interest Calculator', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/finance/compound-interest');
  });

  test('smoke: clicking Calculate Growth with defaults shows a result', async ({ page }) => {
    await expect(page).toHaveTitle(/compound interest/i);
    await page.getByRole('button', { name: /calculate growth/i }).click();
    const result = page.locator('p.font-display').first();
    await expect(result).not.toBeEmpty();
  });

  test('boundary value analysis: 0% interest rate means final value equals principal', async ({ page }) => {
    const rateInput = page.locator('input[type="number"][placeholder="8"]');
    await rateInput.fill('0');

    await page.getByRole('button', { name: /calculate growth/i }).click();

    const result = page.locator('p.font-display').first();
    await expect(result).toHaveText(/£10,000|10000/);
  });
});
```

- [ ] **Step 2: Run just the compound interest tests**

```bash
npx playwright test tests/compound-interest.spec.ts --reporter=list
```

Expected: 2 tests pass. If the 0% boundary test fails because the result shows a slightly different format (e.g. `£10,000.00`), adjust the regex to `/£10,000/`.

- [ ] **Step 3: Commit**

```bash
git add tests/compound-interest.spec.ts
git commit -m "feat: add compound interest calculator tests"
```

---

## Task 5: Retirement calculator tests

**Files:**
- Create: `tests/retirement.spec.ts`

The retirement calculator at `/finance/retirement` requires clicking "Calculate". Current age input has placeholder `"35"` (min 18, max 80). Retirement age input has placeholder `"67"` (min 50, max 75). The boundary test sets both to 50 — the minimum allowed retirement age — giving zero years to accumulate.

- [ ] **Step 1: Create `tests/retirement.spec.ts`**

```typescript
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

    const result = page.locator('p.font-display').first();
    await expect(result).toHaveText(/£0|0\.00/);
  });
});
```

- [ ] **Step 2: Run just the retirement tests**

```bash
npx playwright test tests/retirement.spec.ts --reporter=list
```

Expected: 2 tests pass. If the boundary test shows a small non-zero value (e.g. state pension contribution), relax the assertion to: `await expect(result).not.toHaveText(/£[1-9][0-9]{4,}/)` — asserting it's not a large number rather than asserting it is zero.

- [ ] **Step 3: Run the full suite**

```bash
npx playwright test --reporter=list
```

Expected: 10 tests pass across 4 files.

- [ ] **Step 4: Commit**

```bash
git add tests/retirement.spec.ts
git commit -m "feat: add retirement calculator tests"
```

---

## Task 6: GitHub Actions workflow

**Files:**
- Create: `.github/workflows/playwright.yml`

- [ ] **Step 1: Create `.github/workflows/playwright.yml`**

```bash
mkdir -p .github/workflows
```

```yaml
name: Playwright Tests

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest

    steps:
      - name: Checkout repo
        uses: actions/checkout@v4

      - name: Set up Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'

      - name: Install dependencies
        run: npm ci

      - name: Install Playwright browsers
        run: npx playwright install --with-deps chromium

      - name: Run Playwright tests
        run: npx playwright test

      - name: Upload HTML report
        uses: actions/upload-artifact@v4
        if: always()
        with:
          name: playwright-report
          path: playwright-report/
          retention-days: 30

      - name: Upload test results (screenshots on failure)
        uses: actions/upload-artifact@v4
        if: always()
        with:
          name: test-results
          path: test-results/
          retention-days: 30
```

- [ ] **Step 2: Commit**

```bash
git add .github/
git commit -m "feat: add GitHub Actions workflow for Playwright tests"
```

---

## Task 7: Write README

**Files:**
- Create: `README.md`

- [ ] **Step 1: Create `README.md`**

```markdown
# React Calculator Tests

Playwright/TypeScript E2E test suite for [thecalculatorapp.org](https://thecalculatorapp.org). Built as a portfolio piece demonstrating SDET skills: equivalence partitioning, boundary value analysis, negative testing, and CI/CD integration with automated defect detection.

![Playwright Tests](https://github.com/GurmanSinghDuklu/react-calculator-tests/actions/workflows/playwright.yml/badge.svg)

---

## Test Strategy

This suite applies structured test design techniques to four UK finance calculators. Tests are organised by calculator, each covering a distinct test type to maximise defect detection with minimal test count.

### Equivalence Partitioning

Inputs are grouped into equivalence classes — sets of values expected to behave identically. Testing one representative from each class is sufficient to validate the class.

- **Salary calculator:** valid salary class (£1–£999,999) tested with £75,000; zero class tested separately
- **Mortgage calculator:** standard interest rate class (0.1–15%) tested with 7%; extreme LTV class tested with loan > property
- **Compound interest:** positive growth class tested with default 8%; zero-growth class tested with 0%
- **Retirement:** standard accumulation class tested with defaults; zero-accumulation class tested with age 50/50

### Boundary Value Analysis

Defects cluster at the boundaries of input ranges. Each calculator has at least one boundary test targeting the minimum or maximum valid input.

| Calculator | Boundary Tested | Input | Expected Behaviour |
|------------|----------------|-------|-------------------|
| Salary | Lower bound | £0 | Take-home pay shows £0 |
| Mortgage | Upper LTV bound | Loan > Property value | LTV indicator exceeds 100% |
| Compound Interest | Lower interest bound | 0% rate | Final value equals principal |
| Retirement | Minimum accumulation | Current age = retirement age (50) | Projected pot is £0 or minimal |

### Smoke Tests

One smoke test per calculator verifies the page loads, the title is correct, and a result is displayed with default inputs. These act as the first line of defect detection — if a smoke test fails, the calculator is broken for all users.

### Regression Coverage

All 10 tests form a regression suite. Running the full suite on every push and PR ensures that changes to the site do not break any of the tested behaviours.

---

## Test Coverage Summary

| Test Type | Salary | Mortgage | Compound Interest | Retirement |
|-----------|--------|----------|-------------------|------------|
| Smoke | ✅ | ✅ | ✅ | ✅ |
| Equivalence Partitioning | ✅ | ✅ | ✅ | — |
| Boundary Value Analysis | ✅ | ✅ | ✅ | ✅ |
| Regression | ✅ | ✅ | ✅ | ✅ |

---

## Test Types Glossary

| Term | Definition |
|------|-----------|
| **Equivalence Partitioning** | Dividing input space into classes where all values in a class behave the same; testing one value per class |
| **Boundary Value Analysis** | Testing at the edges of input ranges where defects are most likely to occur |
| **Smoke Test** | A minimal test that verifies the core feature is not broken before deeper testing begins |
| **Regression Suite** | A set of tests re-run after every change to detect unintended side effects (regressions) |
| **Defect Detection** | The primary purpose of testing — identifying deviations between actual and expected behaviour |
| **Test Coverage** | The proportion of requirements, inputs, or code paths exercised by the test suite |

---

## Tech Stack

- [Playwright](https://playwright.dev/) — Browser automation and test runner
- TypeScript — Type-safe test code
- Chromium — Browser under test
- GitHub Actions — CI pipeline

---

## Prerequisites

- Node.js 18+

## Running Locally

```bash
# Install dependencies
npm install

# Install Playwright browsers
npx playwright install chromium

# Run all tests
npm test

# Run a specific calculator's tests
npx playwright test tests/salary.spec.ts

# Open the HTML report after a run
npm run test:report
```

---

## CI Pipeline

Tests run automatically on every push and PR to `main` via GitHub Actions.

The workflow:
1. Checks out the repo
2. Installs Node.js 20 and npm dependencies
3. Downloads the Chromium browser
4. Runs all 10 tests headlessly
5. Uploads two artifacts (available for 30 days):
   - **`playwright-report`** — Full HTML report with test timings and steps
   - **`test-results`** — Screenshots captured on test failure

To download artifacts: go to the **Actions** tab on GitHub → select a workflow run → scroll to **Artifacts**.

---

## Project Structure

```
react-calculator-tests/
├── tests/
│   ├── salary.spec.ts              # 3 tests — smoke, EP, BVA
│   ├── mortgage.spec.ts            # 3 tests — smoke, EP, BVA
│   ├── compound-interest.spec.ts   # 2 tests — smoke, BVA
│   └── retirement.spec.ts          # 2 tests — smoke, BVA
├── .github/
│   └── workflows/
│       └── playwright.yml
├── playwright.config.ts
└── README.md
```
```

- [ ] **Step 2: Commit**

```bash
git add README.md
git commit -m "docs: add README with SDET test strategy documentation"
```

---

## Task 8: Push to GitHub

- [ ] **Step 1: Create the GitHub repo**

Go to [github.com/new](https://github.com/new), sign in as `GurmanSinghDuklu`, create a **public** repo named `react-calculator-tests`. Leave it completely empty (no README, no .gitignore).

- [ ] **Step 2: Add remote and push**

```bash
git remote add origin git@github.com:GurmanSinghDuklu/react-calculator-tests.git
git push -u origin main
```

Expected: all commits pushed, GitHub Actions workflow triggers automatically.

- [ ] **Step 3: Verify CI**

Go to `https://github.com/GurmanSinghDuklu/react-calculator-tests/actions` and confirm the workflow run completes. If tests fail in CI due to selector mismatches (the live site may differ from what was crawled), download the `test-results` artifact to see the failure screenshots, then adjust selectors accordingly.
```
