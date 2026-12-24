# Framework & Test Setup Verification

This folder contains meta-tests that validate the automation framework itself (agent contracts, declarative DAG skills, MCP configuration, and foundational fixtures/helpers) rather than any application under test.

## CI/CD Exclusion

- The root [`playwright.config.ts`](../playwright.config.ts) sets `testDir: './tests'`, so Playwright never discovers or executes files in `test-setup/` during standard runs (`npm test`, `npm run test:smoke`, `npm run test:regression`).
- GitHub Actions workflows (`.github/workflows/smoke-tests.yml` and `.github/workflows/regression-tests.yml`) execute only application tests under `tests/`.

## Running Locally

To verify framework setup after modifying `.agents/`, `AGENTS.md`, or core scaffolding:

```bash
npm run test:setup
```
