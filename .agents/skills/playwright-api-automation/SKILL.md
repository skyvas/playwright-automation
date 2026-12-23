---
name: playwright-api-automation
description: Implements reliable Playwright APIRequestContext automation in TypeScript for this repository using api/BaseApiClient.ts, api/schemaValidator.ts, tests/fixtures/apiTest.ts, deterministic factories, and strict status/header/schema/body assertions. Use for REST API testing, contract validation, negative/auth/boundary API suites, and combined API+UI verification.
---

# Playwright API Automation

Procedure for building maintainable API tests inside this repository (`tests/api/` and `api/`).

## Core Building Blocks (Reuse First)
- `api/BaseApiClient.ts` — HTTP request wrapper (`get`, `post`, `put`, `patch`, `delete`), auth header injection, safe secret redaction.
- `api/schemaValidator.ts` — lightweight runtime schema/contract validation (`assertMatchesSchema`).
- `tests/fixtures/apiTest.ts` — browser-free Playwright fixture (`apiClient`, `request`) running on the `API` project.
- `tests/test-data/factories.ts` — unique deterministic payload builders (avoids collisions).
- `tests/helpers/traceability.ts` — `annotateTest()` helper.
- `utils/env.ts` — `ENV.API_BASE_URL` and `ENV.API_TOKEN`.

## Authoring Rules
1. Import `{ test, expect }` from `../../fixtures/apiTest` (for `tests/api/<domain>/<feature>.spec.ts`).
2. Guard unconfigured live environments honestly:
   ```ts
   test.skip(!ENV.API_BASE_URL, 'Set API_BASE_URL in .env to execute live API tests.');
   ```
3. Validate **all applicable layers** of the HTTP contract (not just `expect(res.ok()).toBeTruthy()`):
   - Exact HTTP status code (`201`, `200`, `400`, `401`, `403`, `404`, `409`, `422`).
   - `content-type` header (`application/json`).
   - Runtime JSON schema (`assertMatchesSchema`).
   - Meaningful response values & invariants matching the request payload.
   - Error shape & non-leakage of internal stack traces/secrets on 4xx responses.
4. Clean up created stateful records in `test.afterEach` / `try-finally` when a delete endpoint exists.
5. Tag describe blocks with `@api` plus `@smoke` or `@regression`, and call `annotateTest()` in every test.

Read [api-test-patterns.md](./references/api-test-patterns.md) for reusable client and negative-test patterns.

## Verification
```bash
npm run typecheck
npm run validate:qa
npm run test:api
```
