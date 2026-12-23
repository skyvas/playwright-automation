---
name: auto-plan-qa
description: Orchestrates the end-to-end agentic QA automation workflow from a natural-language scenario, user story, defect report, or API specification. Dynamically selects the right specialized QA agents, skills, and MCP servers, checks existing coverage incrementally, generates structured traceable test cases, implements executable Playwright/TypeScript API and/or UI automation, validates quality, runs runnable tests, and produces a complete report. Trigger when the user runs /auto-plan-qa or asks to plan and automate a QA scenario end-to-end.
---

# `/auto-plan-qa` — Intelligent Agentic QA Orchestration

Transforms a single natural-language requirement, user story, defect description, or API specification into **reviewable, requirement-traced test cases** and **executable Playwright + TypeScript automation** using dynamic, minimal multi-agent orchestration.

## Usage

```text
/auto-plan-qa <scenario, user story, defect report, or API specification>
```

Examples:
- `/auto-plan-qa Verify that a user can log in with valid credentials and receives appropriate validation messages for invalid credentials.`
- `/auto-plan-qa Validate the customer creation API, including successful creation, missing required fields, invalid input, duplicate customers, and unauthorized access.`
- `/auto-plan-qa Automate the checkout workflow, including adding products to the cart, applying a discount, completing checkout, and validating the order confirmation.`

---

## Orchestration Workflow (10 Controlled Steps)

Load references **on demand only**:
- Routing rules: [routing-matrix.md](./references/routing-matrix.md)
- Agent handoff schemas: [handoff-contracts.md](./references/handoff-contracts.md)
- MCP discovery & graceful fallback: [mcp-capabilities.md](./references/mcp-capabilities.md)

### Step 1: Parse Request & Classify Scope
From the user input, determine:
- **Intent**: `new-feature` | `extend-existing` | `defect-regression` | `api-contract` | `tms-import`
- **Layer**: `api` | `ui` | `combined` | `e2e`
- **Domain**: normalized kebab-case slug (e.g., `authentication`, `customers`, `checkout`)
- **Complexity**: `simple` (1 flow, single layer) | `standard` (multi-case single layer) | `complex` (multi-layer, stateful data, or cross-page journey)

### Step 2: Incremental Repository Discovery (Mandatory)
Before creating any file, inspect:
- `playwright.config.ts` and `utils/env.ts` (projects, `BASE_URL`, `API_BASE_URL`)
- Existing `pages/`, `api/`, `tests/fixtures/`, `tests/helpers/`, `tests/test-data/`, `utils/testData.ts`
- Existing `test-cases/`, `tests/api/`, `tests/ui/`, `tests/smoke/`, `tests/regression/`, and `manual-tests/`

Record what can be **reused**, **extended**, or must be **created**. Never overwrite manually curated tests or duplicate existing coverage blindly.

### Step 3: Check MCP Availability (Graceful Degradation)
Consult [mcp-capabilities.md](./references/mcp-capabilities.md):
- If Playwright MCP (`@playwright/mcp`) is active and live UI discovery helps, inspect target page roles, labels, and error states.
- If unavailable, proceed cleanly with static repository evidence and note the fallback in Section B of the final report.

### Step 4: Select Minimal Agents & Skills Dynamically
Consult [routing-matrix.md](./references/routing-matrix.md). Select **only** what the scenario needs — never invoke every agent indiscriminately.
- **Simple API task**: `requirement-analyst` → `test-designer` → `api-automation` → `qa-code-reviewer`
- **Simple UI task**: `requirement-analyst` → `test-designer` → `sdet-automation` → `qa-code-reviewer`
- **Combined API + UI / Complex E2E**: `requirement-analyst` → `qa-lead` → (`ux-feasibility-auditor` if UI/a11y relevant) → `test-designer` → **`api-automation` ∥ `sdet-automation` (parallel)** → `qa-code-reviewer`
- **TMS Export in `manual-tests/incoming/`**: `test-ingestion-orchestrator` → `test-designer` → `sdet-automation` / `api-automation` → `qa-code-reviewer`

**Bounded Delegation Limits**:
- Max parallel agents: **3**
- Max retries per stage: **2**
- Zero circular delegation (sub-agents return to `qa-orchestrator` only)

### Step 5: Requirement Analysis & Ambiguity Triage
Follow [requirement-analyst.md](../../agents/requirement-analyst.md):
- Extract `REQ-<DOMAIN>-NNN` items and acceptance criteria grounded in repo/contract evidence.
- Separate **Critical Ambiguities** (ask user if blocking correctness, or flag clearly) from **Reasonable Assumptions** (mark explicitly as `[ASSUMPTION]`).
- For unsupported features (e.g., discount codes on an app that has none), flag clearly rather than fabricating expected outcomes.

### Step 6: Test Strategy & Layer Allocation (When Standard/Complex)
Follow [qa-lead.md](../../agents/qa-lead.md) + `qa-test-planning` skill:
- Assign each `REQ-*` to `api`, `ui`, or `end-to-end` layer and priority (`P0` `@smoke`, `P1`/`P2` `@regression`, `P3`).
- Decide `reuse` | `extend` | `create` | `exclude` per requirement.
- Define test data isolation, factories, and cleanup strategy (`test-data-management` skill).

### Step 7: Generate Structured Test Cases FIRST
Follow [test-designer.md](../../agents/test-designer.md) + `qa-test-case-design` skill:
- Write human-readable Markdown test cases **before** generating `.spec.ts` files:
  - API → `test-cases/api/<domain>/<feature>.md`
  - UI → `test-cases/ui/<domain>/<feature>.md`
  - E2E/Combined → `test-cases/end-to-end/<domain>/<feature>.md`
- Include all 12 canonical schema fields (`Test Case ID`, `Requirement`, `Title`, `Objective`, `Preconditions`, `Test Data`, `Execution Steps`, `Expected Results`, `Test Type`, `Priority`, `Automation Status`, `Related AC / Contract`).
- Cover positive, negative, boundary, authorization, error, and regression scenarios proportional to risk.

### Step 8: Implement Executable Playwright + TypeScript Automation
Run independent API and UI automation tracks in parallel when both are in scope:
- **API Track** ([api-automation.md](../../agents/api-automation.md) + `playwright-api-automation` skill):
  - Reuse/extend `api/BaseApiClient.ts` and `api/schemaValidator.ts`.
  - Use `tests/fixtures/apiTest.ts` and `tests/test-data/factories.ts`.
  - Place specs in `tests/api/<domain>/<feature>.spec.ts`.
  - Gate live execution cleanly with `test.skip(!ENV.API_BASE_URL, ...)` if no API backend URL is configured.
- **UI Track** ([sdet-automation.md](../../agents/sdet-automation.md) + `playwright-ui-automation` skill):
  - Reuse/extend `pages/*` (inheriting `BasePage`) and `tests/fixtures/baseTest.ts`.
  - Use role/label/placeholder/text/test-id locators and web-first async assertions ONLY.
  - Place new domain specs in `tests/ui/<domain>/<feature>.spec.ts` (or extend existing specs when appropriate).
- Attach `annotateTest(test.info(), { reqId, tcIds, layer, priority, source })` from `tests/helpers/traceability.ts` to every test.

### Step 9: Validate, Execute & Self-Correct
Follow [qa-code-reviewer.md](../../agents/qa-code-reviewer.md) + `test-quality-validation` skill:
1. Run `npm run qa:trace` to update `test-cases/traceability-matrix.md`.
2. Run `npm run typecheck` (strict TypeScript).
3. Run `npm run validate:qa` (test-case schema, traceability links, duplicate detection, anti-patterns, secret scan).
4. Execute targeted Playwright tests (`npx playwright test <spec> --project=<API|Chromium>`) when prerequisites exist.
5. Classify any failure explicitly (`TEST_BUG` | `APP_DEFECT` | `ENV_FAILURE` | `MISSING_PREREQUISITE` | `FLAKY_TIMING`).
6. Fix only genuine `TEST_BUG` / validation issues (max 2 retries) and re-run affected checks. Never weaken assertions to mask defects.

### Step 10: Produce Final Standardized Report
Output sections **A–F** concisely with clickable file paths:

- **A. Scenario Understanding**: Original request, interpreted scope & layer, assumptions, unresolved ambiguities.
- **B. Agent Orchestration**: Agents selected (and skipped with rationale), skills loaded, MCP integrations used or fallback noted.
- **C. Test Design**: Count and breakdown by category (positive, negative, boundary, auth/security, edge/regression), exclusions/gaps.
- **D. Generated Artifacts**: Exact paths for test cases, API specs, UI specs, POMs/clients/fixtures/helpers, config/doc updates.
- **E. Validation and Execution**: Commands run, exit status, exact passed/failed/skipped/unverified counts, root-cause notes for non-passing tests.
- **F. Remaining Work**: Unresolved issues, missing env prerequisites (`API_BASE_URL`, credentials, etc.), recommended next steps.

> **Truthfulness Gate**: Never claim tests passed unless backed by actual execution output from Step 9.
