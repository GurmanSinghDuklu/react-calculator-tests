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
| Salary | Lower bound | £0 | Take-home pay shows £0 or result hidden |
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
