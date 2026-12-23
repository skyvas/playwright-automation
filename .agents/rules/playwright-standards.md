# Playwright Automation Standards (UI, API, Test Design & Quality)

## 1. UI Locator Hierarchy
Select elements in strict order of precedence:
1. `page.getByRole('button' | 'textbox' | 'link' | 'heading' | 'alert' | 'combobox', { name: ... })`
2. `page.getByLabel(...)` — form controls with associated labels
3. `page.getByPlaceholder(...)` — inputs with placeholder text
4. `page.getByText(...)` — non-interactive visible text
5. `page.getByTestId(...)` or `page.locator('[data-test="..."]')` — dedicated test attributes (acceptable on apps without labels/accessible names, such as SauceDemo login inputs)
6. *Avoid*: Generic CSS selectors (`.btn-primary`, `.cart_item`), deep hierarchies (`div > ul > li:nth-child(2)`), or XPath.

## 2. Test Organization & Naming
- Organize tests by **layer and business domain**:
  - `tests/api/<domain>/<feature>.spec.ts`: API tests using `APIRequestContext` (tagged `@api`, plus `@smoke` or `@regression`).
  - `tests/ui/<domain>/<feature>.spec.ts`: UI tests organized by domain (tagged `@ui`, plus `@smoke` or `@regression`).
  - `tests/smoke/*.smoke.spec.ts`: Critical-path sanity checks (`@smoke`).
  - `tests/regression/*.spec.ts`: Cross-page end-to-end journeys (`@regression`).
- Never use generic filenames (`test1.spec.ts`, `generated-test.ts`, `scenario-final.ts`).
- Always use descriptive `test.describe()` and `test()` titles describing behavior and expected outcome.
- Keep tests independent and idempotent — zero execution-order dependencies and zero shared mutable state.

## 3. Assertions & Synchronization
- **Web-first async assertions ONLY** for UI state:
  - Correct: `await expect(locator).toBeVisible();`
  - Correct: `await expect(locator).toHaveText('1');`
  - Correct: `await expect(locator).toContainText('locked out');`
  - Correct: `await expect(page).toHaveURL(/inventory\.html/);`
  - Avoid: `expect(await locator.isVisible()).toBeTruthy();`
  - Avoid: `expect(await locator.textContent()).toContain(...);`
- **Never use `page.waitForTimeout()`**. Use web-first assertions, `waitForURL()`, or `locator.waitFor({ state: 'visible' })`.
- Avoid `waitForLoadState('networkidle')` as a generic synchronization substitute when an explicit UI assertion works.

## 4. Page Object Architecture (UI)
- All Page Objects MUST extend `BasePage` in `pages/BasePage.ts`.
- Declare locators as `readonly` class properties initialized in the constructor.
- Encapsulate reusable interactions as typed action methods (`login()`, `addItemToCartByName()`).
- Inject page objects through `tests/fixtures/baseTest.ts` instead of calling `new LoginPage(page)` inside specs.
- Keep assertions in specs (or explicitly named verification helpers) so POMs stay reusable across positive and negative tests.

## 5. API Automation Standards
- Use Playwright `APIRequestContext` wrapped by `api/BaseApiClient.ts` and injected via `tests/fixtures/apiTest.ts` (for pure API tests without launching browsers) or `tests/fixtures/baseTest.ts` (for combined API+UI tests).
- Never hardcode base URLs, tokens, or secrets; load from `utils/env.ts`.
- Validate:
  1. HTTP status code (exact expected status, not just `ok()`).
  2. Response `Content-Type` header when JSON/text is expected.
  3. Response schema/contract via `api/schemaValidator.ts`.
  4. Meaningful response fields and business invariants.
  5. Negative/error response contract (error shape, message, no sensitive leak).
- Clean up created resources in `test.afterEach` / `try-finally` when operating against stateful APIs, or use unique factory-generated identifiers from `tests/test-data/factories.ts`.
- If an API suite requires `API_BASE_URL` and it is not configured, gate runtime execution cleanly with `test.skip(!ENV.API_BASE_URL, '...')` rather than inventing fake endpoints or failing CI.

## 6. Test Case Design & Traceability
- Every new automated suite MUST have a corresponding human-readable test case specification in `test-cases/{api,ui,end-to-end}/<domain>/<feature>.md` (or `.json` when machine-parsed).
- Every test case must include: `Test Case ID`, `Requirement`, `Title`, `Objective`, `Preconditions`, `Test Data`, `Steps`, `Expected Results`, `Test Type`, `Priority`, `Automation Status`, and `Related AC / Contract`.
- Link tests to requirements and test cases using `annotateTest()` from `tests/helpers/traceability.ts`:
  - `REQ_ID`: Requirement identifier (e.g., `REQ-AUTH-001`)
  - `TC_ID`: Test Case ID (e.g., `TC-UI-AUTH-001`)
  - `Layer`: `ui` | `api` | `e2e`
  - `Priority`: `P0` | `P1` | `P2` | `P3`
  - `Source`: Path to test case file or TMS source

## 7. Security & Secret Handling
- Never commit `.env`, API keys, bearer tokens, passwords, or session cookies.
- Redact `Authorization`, `Cookie`, `Set-Cookie`, and secret fields in logs/errors.
- Avoid destructive actions against shared/production URLs unless explicitly guarded.
