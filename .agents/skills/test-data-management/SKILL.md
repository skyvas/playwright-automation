---
name: test-data-management
description: Designs deterministic, isolated, secret-safe test data factories, environment configurations, and cleanup strategies for Playwright API and UI tests. Use when tests create stateful resources, require boundary/invalid payloads, or depend on environment variables and credentials.
---

# Test Data & Environment Management

Procedure for repeatable, isolated, and secure test data across UI and API automation.

## Rules
1. **Never hardcode secrets**: Passwords, API tokens, cookies, and keys live in `.env` (gitignored), documented as empty/placeholder keys in `.env.example`, and read through `utils/env.ts`.
2. **Preserve static shared constants** in `utils/testData.ts` (e.g., SauceDemo built-in users/products).
3. **Use factories for dynamic/stateful data** in `tests/test-data/factories.ts`:
   - Generate unique identifiers (`qa+${tag}-${Date.now()}-${rand}@example.test`) so parallel workers never collide.
   - Support partial overrides (`buildCustomer({ email: '' })`) for clean negative & boundary tests.
   - Reserve `.example` / `.test` domains for synthetic email addresses.
4. **Cleanup strategy**: Track created entity IDs inside each test (never module-level shared arrays across parallel tests!) and delete them in `test.afterEach` or `try-finally`.
5. **Log safety**: Wrap logged headers/payloads with `redactSecrets()` from `utils/env.ts`.
6. **Repeatability**: Every test must pass when run alone, in parallel (`fullyParallel: true`), and repeatedly (`--repeat-each=3`).
