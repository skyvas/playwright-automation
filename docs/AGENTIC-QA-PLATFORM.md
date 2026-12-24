# Agentic QA Automation Platform Guide

This guide documents the architecture, `/auto-plan-qa` orchestration command, specialized agent contracts, reusable skills, artifact conventions, MCP configuration, and troubleshooting for this Playwright + TypeScript platform.

---

## 1. Quick Start: `/auto-plan-qa`

Invoke a single slash command in your agent chat interface (Antigravity native skill auto-discovered from `.agents/skills/auto-plan-qa/SKILL.md`):

```text
/auto-plan-qa Verify that a user can log in with valid credentials and receives appropriate validation messages for invalid credentials.
```

```text
/auto-plan-qa Validate the customer creation API, including successful creation, missing required fields, invalid input, duplicate customers, and unauthorized access.
```

```text
/auto-plan-qa Automate the checkout workflow, including adding products to the cart, completing checkout, and validating the order confirmation.
```

For cross-IDE assistants that look under `.agents/commands/`, a thin shim exists at [`.agents/commands/auto-plan-qa.md`](../.agents/commands/auto-plan-qa.md) referencing the canonical skill.

---

## 2. End-to-End Orchestration Flow

```mermaid
flowchart TD
    U["/auto-plan-qa &lt;scenario&gt;"] --> O["qa-orchestrator<br/>(Parse, Repo Discovery, Routing)"]
    O --> RA["requirement-analyst<br/>(REQ-* IDs, Assumptions, Ambiguities)"]
    RA --> QL["qa-lead<br/>(Risk Strategy &amp; Layer Allocation)"]
    QL --> UX["ux-feasibility-auditor<br/>(UI/A11y only when relevant)"]
    QL --> TD["test-designer<br/>(test-cases/{api,ui,end-to-end}/)"]
    UX -.-> TD
    TD --> API["api-automation<br/>(tests/api/ + api/*Client.ts)"]
    TD --> UI["sdet-automation<br/>(tests/ui/ + pages/*.ts)"]
    API --> QR["qa-code-reviewer<br/>(typecheck, validate:qa, execution)"]
    UI --> QR
    QR -->|TEST_BUG / Gate Fail, max 2 retries| API
    QR -->|TEST_BUG / Gate Fail, max 2 retries| UI
    QR --> R["Standardized Report (Sections A–F)<br/>+ test-cases/traceability-matrix.md"]
```

**Note**: Simple single-layer requests skip `qa-lead` and `ux-feasibility-auditor` automatically. External TMS imports (`manual-tests/incoming/`) route through `test-ingestion-orchestrator`.

---

## 3. Agent Contracts (`.agents/agents/`)

| Agent | Responsibility | Can Delegate | Max Retries |
| :--- | :--- | :--- | :--- |
| `qa-orchestrator` | Central router, incremental repo discovery, DAG/parallel control, final A–F report | Yes (max 3 parallel) | 2 / stage |
| `requirement-analyst` | Extracts `REQ-*` items, ACs, evidence, assumptions vs critical ambiguities | No | 1 |
| `qa-lead` | Risk-based strategy, API vs UI vs E2E layer allocation, reuse/extend/create decisions | No | 1 |
| `test-designer` | Authors 12-field Markdown test cases under `test-cases/` before automation code | No | 2 |
| `api-automation` | Playwright `APIRequestContext` specs, `api/*Client.ts`, schema/status/error assertions | No | 2 |
| `sdet-automation` | Browser UI specs, `BasePage` POMs, fixtures, accessible locators, web-first assertions | No | 2 |
| `test-ingestion-orchestrator` | Imports external TMS exports (`TestRail`, `Xray`, `Zephyr`, `Markdown`) into `test-manifest.json` | No | 1 |
| `ux-feasibility-auditor` | Usability heuristics, WCAG 2.2 AA accessibility, form UX, viewport checks | No | 1 |
| `qa-code-reviewer` | Static gates, security/anti-pattern review, test execution, root-cause failure triage | No | 2 |

Detailed handoff payloads are defined in [`.agents/skills/auto-plan-qa/references/handoff-contracts.md`](../.agents/skills/auto-plan-qa/references/handoff-contracts.md).

---

## 4. Skills Organization

### Core Platform Skills (`.agents/skills/`)
- `auto-plan-qa` — Main orchestration command and dynamic routing matrix
- `qa-test-planning` — Requirement extraction, layer selection, risk prioritization
- `qa-test-case-design` — Canonical 12-field Markdown schema and test-design heuristics
- `playwright-api-automation` — `BaseApiClient`, `schemaValidator`, cleanup, auth, and negative API patterns
- `playwright-ui-automation` — Repository POM rules, locator hierarchy, web-first assertions, traceability
- `test-data-management` — Deterministic factories, parallel isolation, cleanup, secret redaction
- `test-quality-validation` — Static gate checks, failure classification, bounded self-correction

### Indexed Playwright Pro Sub-Skills (via `.agents/skills.json`)
`.agents/skills.json` exposes selected sub-skills from `.agents/skills/playwright-pro/skills/` without duplicating files:
`generate`, `fix`, `pw-review`, `coverage`, `report`, `testrail`, `browserstack`.

### Preserved Domain Skills
`a11y-audit`, `ux-researcher-designer`, `form-cro`, `focused-fix`, `code-reviewer`, `security-pen-testing`, `performance-profiler`, `ship-gate`, `api-test-suite-builder` (secondary: backend source-route scanning), `senior-qa` (secondary: React/Jest projects).

---

## 5. Artifact & Directory Conventions

| Directory | Contents |
| :--- | :--- |
| `api/` | Reusable Playwright `APIRequestContext` clients (`BaseApiClient.ts`, `customersClient.ts`) and `schemaValidator.ts` |
| `pages/` | Page Object Models extending `BasePage.ts` |
| `test-cases/api/<domain>/` | Human-readable API test case specifications |
| `test-cases/ui/<domain>/` | Human-readable UI test case specifications |
| `test-cases/end-to-end/<domain>/` | Cross-layer E2E test case specifications |
| `test-cases/traceability-matrix.md` | Unified matrix generated by `npm run qa:trace` |
| `tests/api/<domain>/` | Browser-free API specs (Playwright `API` project) |
| `tests/ui/<domain>/` | Domain-grouped UI specs (Chromium/Firefox/WebKit projects) |
| `tests/smoke/`, `tests/regression/` | Preserved core smoke and end-to-end regression suites |
| `test-setup/` | Framework setup & DAG verification specs (excluded from CI/CD; run via `npm run test:setup`) |
| `tests/fixtures/` | `apiTest.ts` (API-only) and `baseTest.ts` (POMs + API client) |
| `tests/helpers/` | `traceability.ts` (`annotateTest`) and `assertions.ts` (`expectJsonResponse`, `expectSafeErrorBody`) |
| `tests/test-data/` | Deterministic unique factories (`factories.ts`) |
| `utils/` | Typed env configuration (`env.ts`) and static test data (`testData.ts`) |

---

## 6. Configuration & Environment Variables

Copy `.env.example` to `.env` (never commit `.env`):

| Variable | Default | Required For |
| :--- | :--- | :--- |
| `BASE_URL` | `https://www.saucedemo.com` | UI tests (`tests/ui/`, `tests/smoke/`, `tests/regression/`) |
| `TEST_USERNAME` | `standard_user` | Authenticated UI flows |
| `TEST_PASSWORD` | `secret_sauce` | Authenticated UI flows |
| `API_BASE_URL` | _(empty)_ | Live API tests (`tests/api/`). When empty, API tests cleanly skip instead of failing falsely. |
| `API_TOKEN` | _(empty)_ | Auth-protected API endpoints |
| `API_AUTH_HEADER` | `Authorization` | Header name used by `BaseApiClient` |
| `TEST_TIMEOUT` | `30000` | Playwright per-test timeout (ms) |
| `EXPECT_TIMEOUT` | `5000` | Playwright assertion timeout (ms) |

---

## 7. MCP Configuration & Graceful Fallback

- **Active**: `playwright` (`@playwright/mcp --headless`) configured in `.mcp.json` and `.agents/mcp_config.json`.
- **Optional (not auto-enabled)**: `testrail-mcp` and `browserstack-mcp` require local package installs and external credentials; see [`.agents/skills/auto-plan-qa/references/mcp-capabilities.md`](../.agents/skills/auto-plan-qa/references/mcp-capabilities.md).
- If MCP is unavailable in a session, `/auto-plan-qa` falls back to static repository inspection and documents the fallback in Section B of its report.

---

## 8. Commands & Quality Gates

```bash
npm run qa:trace          # Rebuild test-cases/traceability-matrix.md
npm run typecheck         # Strict TypeScript check (tsc --noEmit)
npm run validate:qa       # Enforce schema, traceability, anti-pattern, secret gates
npm run qa:check          # Run typecheck + validate:qa (also runs in CI)
npm run test:api          # Execute API project only (browser-free)
npm run test:ui-tests     # Execute tests/ui on Chromium
npm run test:smoke        # Execute @smoke tests (CI: .github/workflows/smoke-tests.yml)
npm run test:regression   # Execute @regression tests (manual CI: .github/workflows/regression-tests.yml)
npm run test:setup        # Execute framework setup tests in test-setup/ (local only, not in CI)
npm run qa:summary        # Generate test-results/ci-summary.md from report.json
```

---

## 9. Troubleshooting

| Symptom | Cause | Fix |
| :--- | :--- | :--- |
| API tests all show `skipped` | `API_BASE_URL` is unset in `.env` | Set `API_BASE_URL` (and `API_TOKEN` if required) in `.env`, then re-run `npm run test:api`. |
| `validate:qa` fails with `unlinked-automated-tc` | Test case is marked `Automated` without a spec referencing its `TC-*` ID | Add `annotateTest(test.info(), { ..., tcIds: ['TC-...'] })` in the implementing spec, or set status to `Planned`. |
| `validate:qa` fails with `no-non-web-first-assertion` | A managed spec under `tests/api/` or `tests/ui/` uses `expect(await ...)` | Replace with auto-retrying `await expect(locator)...` assertion. |
| `validate:qa` shows warnings on `tests/regression/` | Legacy pre-existing specs contain `expect(await ...)` | Remediate incrementally when touching those legacy files; managed suites under `tests/api/` and `tests/ui/` are strictly gated. |
| `tsc` reports TS5108 | Removed `moduleResolution: "node"` in TypeScript 7 | Fixed in `tsconfig.json` by omitting `moduleResolution` with `"module": "commonjs"`. |
| Playwright MCP unavailable | Session lacks MCP server binary/connection | Workflow falls back automatically to static repo discovery; install/verify via `npm run mcp:playwright`. |
