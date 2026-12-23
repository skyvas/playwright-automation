# API Automation Tests

Playwright `APIRequestContext` test suites running under the `API` project (`npm run test:api`) without launching browser binaries.

## Conventions
- Import `{ test, expect }` from `../../fixtures/apiTest`.
- Use domain API clients extending `api/BaseApiClient.ts`.
- Validate status, `Content-Type`, schema (`api/schemaValidator.ts`), response invariants, and error shape via `tests/helpers/assertions.ts`.
- Read target base URL and auth token strictly from `utils/env.ts` (`API_BASE_URL`, `API_TOKEN`).
- Gate live suites cleanly with `test.skip(!ENV.API_BASE_URL, ...)` when the backend environment is unconfigured.
- Attach traceability via `annotateTest()` from `tests/helpers/traceability.ts`.
