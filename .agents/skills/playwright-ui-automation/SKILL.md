---
name: playwright-ui-automation
description: Implements reliable Playwright browser UI automation in TypeScript following this repository's POM architecture (BasePage), baseTest fixtures, accessible locator hierarchy, web-first async assertions, zero sleeps, and traceability annotations. Use when generating or extending UI/E2E Playwright specs and Page Objects.
---

# Playwright UI Automation (Repository Standards)

Procedure for writing deterministic UI specs in `tests/ui/<domain>/<feature>.spec.ts` (or extending `tests/smoke/` and `tests/regression/`).

## Before Writing Code
1. Check `pages/` to reuse existing POMs (`BasePage`, `LoginPage`, `InventoryPage`, `ProductDetailPage`, `CartPage`, `CheckoutPage`).
2. Check `tests/fixtures/baseTest.ts` — inject POMs via fixtures; register any newly created POM there.
3. Check `tests/smoke/`, `tests/regression/`, and `tests/ui/` to avoid duplicating existing flows.
4. Check `utils/testData.ts` and `tests/test-data/factories.ts` for reusable data.

## Authoring Rules
- **Locator priority**: `getByRole` → `getByLabel` → `getByPlaceholder` → `getByText` → `getByTestId` / `[data-test="..."]`.
- **Web-first assertions only**:
  - `await expect(page).toHaveURL(/inventory\.html/);`
  - `await expect(locator).toBeVisible();`
  - `await expect(locator).toContainText('...');`
  - `await expect(locator).toHaveText('...');`
  - Never `expect(await locator.isVisible()).toBeTruthy()` or `expect(await locator.textContent())`.
- **Zero `page.waitForTimeout()`** and avoid generic `waitForLoadState('networkidle')`.
- **POM hygiene**: All POMs extend `BasePage`, keep locators as `readonly` constructor properties, expose typed action methods.
- **Step clarity & traceability**: Wrap multi-step user journeys in `test.step(...)` and call `annotateTest(test.info(), { reqId, tcIds, layer: 'ui' | 'e2e', priority, source })`.
- **Tags**: Include `@ui` (or `@e2e`) plus `@smoke` or `@regression` in `test.describe(...)`.

## Verification
```bash
npm run typecheck
npm run validate:qa
npx playwright test <path-to-spec> --project=Chromium
```
