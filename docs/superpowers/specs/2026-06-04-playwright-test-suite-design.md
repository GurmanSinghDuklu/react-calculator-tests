# Playwright Test Suite Design — thecalculatorapp.org

**Date:** 2026-06-04
**Project:** `react-calculator-tests`
**Target:** https://thecalculatorapp.org — four UK finance calculators

---

## Overview

A standalone Playwright/TypeScript E2E test suite covering the four most prominent calculators on thecalculatorapp.org. Built as a portfolio piece demonstrating SDET skills: equivalence partitioning, boundary value analysis, negative testing, and CI/CD integration. 10 tests across 4 files, one file per calculator.

---

## Repo Structure

```
react-calculator-tests/
├── tests/
│   ├── salary.spec.ts
│   ├── mortgage.spec.ts
│   ├── compound-interest.spec.ts
│   └── retirement.spec.ts
├── .github/
│   └── workflows/
│       └── playwright.yml
├── playwright.config.ts
├── package.json
└── README.md
```

---

## Calculators Under Test

All four calculators are at `https://thecalculatorapp.org`:

| Calculator | URL | Trigger |
|------------|-----|---------|
| Salary | `/finance/salary` | Live (updates as you type) |
| Mortgage | `/finance/mortgage` | Live (updates as you type) |
| Compound Interest | `/finance/compound-interest` | Button: "Calculate Growth" |
| Retirement | `/finance/retirement` | Button: "Calculate" |

---

## Test Coverage

### `salary.spec.ts` — 3 tests

| Test | Type | What it does |
|------|------|-------------|
| Page loads and default result is shown | Smoke | Navigate to `/finance/salary`, assert page title visible and result element is non-empty with default £50,000 salary |
| Live update: changing salary updates take-home pay | Equivalence Partitioning | Clear salary input, type 75000, assert result element updates (different value from default) |
| Boundary: £0 salary shows zero or minimal take-home | Boundary Value Analysis | Enter 0, assert result reflects £0 or near-zero value |

**Selectors:**
- Salary input: `input[type="number"][placeholder="50,000"]`
- Result (net annual): `p.font-display` or first large result value (class contains `text-5xl`)

---

### `mortgage.spec.ts` — 3 tests

| Test | Type | What it does |
|------|------|-------------|
| Page loads and default monthly payment is shown | Smoke | Navigate to `/finance/mortgage`, assert page heading visible and result element non-empty with defaults |
| Live update: changing interest rate updates monthly payment | Equivalence Partitioning | Clear rate input (default 4.5), type 7, assert result changes |
| Boundary: loan amount exceeds property value → LTV > 100% | Boundary Value Analysis | Set property to 350000, loan to 500000, assert LTV indicator text reflects >100% |

**Selectors:**
- Property value input: `input[type="number"][placeholder="350,000"]`
- Loan amount input: `input[type="number"][placeholder="280,000"]`
- Interest rate input: `input[type="number"][placeholder="4.5"]`
- Monthly payment result: first `p` with class containing `text-5xl` or `font-display`

---

### `compound-interest.spec.ts` — 2 tests

| Test | Type | What it does |
|------|------|-------------|
| Page loads, Calculate Growth shows a result | Smoke | Navigate to `/finance/compound-interest`, click "Calculate Growth" with defaults, assert result element appears and is non-empty |
| Boundary: 0% interest rate → final value equals principal | Boundary Value Analysis | Set interest rate input to 0, click "Calculate Growth", assert final value equals initial principal (£10,000) |

**Selectors:**
- Principal input: `input[type="number"][placeholder="10000"]`
- Interest rate input: `input[type="number"][placeholder="8"]`
- Calculate button: `button:has-text("Calculate Growth")`
- Result: first element with class containing `font-display` or `text-5xl`

---

### `retirement.spec.ts` — 2 tests

| Test | Type | What it does |
|------|------|-------------|
| Page loads, Calculate shows projected pension pot | Smoke | Navigate to `/finance/retirement`, click "Calculate" with defaults, assert projected pension pot result is non-empty |
| Boundary: retirement age equals current age → minimal projected pot | Boundary Value Analysis | Set current age to 50 and retirement age to 50 (minimum allowed retirement age), click "Calculate", assert result is £0 or near-zero |

**Selectors:**
- Current age input: `input[type="number"][placeholder="35"]` (min=18, max=80)
- Retirement age input: `input[type="number"][placeholder="67"]` (min=50, max=75)
- Note: retirement age min is 50 — boundary uses age 50/50 (zero years to retire)
- Calculate button: `button:has-text("Calculate")`
- Result: first element with class containing `font-display` or `text-5xl`

---

## Playwright Config

```typescript
// playwright.config.ts
{
  baseURL: 'https://thecalculatorapp.org',
  use: {
    screenshot: 'only-on-failure',
    video: 'off',
    actionTimeout: 10_000,
  },
  timeout: 30_000,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'dot' : 'html',
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } }
  ]
}
```

---

## GitHub Actions Workflow

Triggers: push and PR to `main`

Steps:
1. Checkout repo
2. Setup Node.js 20
3. `npm ci`
4. `npx playwright install --with-deps chromium`
5. `npx playwright test`
6. Upload `playwright-report/` artifact (30-day retention)
7. Upload `test-results/` artifact — screenshots on failure (30-day retention)
8. Both upload steps run with `if: always()` so artifacts are saved even when tests fail

---

## README Sections

1. Title + one-line description
2. CI badge
3. Test strategy — equivalence partitioning, BVA, negative testing, smoke defined and applied
4. Coverage summary table (test type × calculator)
5. Test types glossary
6. How to run locally
7. CI pipeline explanation + artifact download instructions
8. Tech stack
