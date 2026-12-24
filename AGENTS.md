# Agentic QA Automation Platform — Repository Guide

This repository is a Playwright + TypeScript test automation platform with intelligent, multi-agent QA orchestration powered by **`/auto-plan-qa`** and declarative Directed Acyclic Graph (DAG) skills.

## Universal Agent Standard & Cross-IDE Contract

This project adheres to the **Universal Agent Standard** (`AGENTS.md` / `CLAUDE.md` / `.mcp.json`). Across Antigravity, Claude Code, Cursor, Windsurf, and VS Code Copilot, follow these standards:

- **`/auto-plan-qa <scenario or requirement>`**: Native slash command (`.agents/skills/auto-plan-qa/SKILL.md`) that analyzes requirements, inspects existing coverage incrementally, selects the right specialized agents/skills/MCPs dynamically, designs structured traceable test cases, implements executable Playwright API/UI automation, validates quality, executes runnable tests, and produces a structured report.
- **Standardized Tooling via MCP**: Use `@playwright/mcp` (configured in `.mcp.json` and `.agents/mcp_config.json`) for live browser exploration and locator verification, with graceful fallback to static repo inspection when unavailable.
- **Execution Verification**: Always run relevant quality gates (`npm run qa:check`, `npm run qa:trace`, `npx playwright test <path>`, or `npm run verify:spec`).

## Non-Negotiable Engineering Standards

Read and follow [`.agents/rules/playwright-standards.md`](.agents/rules/playwright-standards.md) for all QA work:

1. **Test design before automation**: Write structured, traceable test cases under `test-cases/{api,ui,end-to-end}/` before generating specs.
2. **Incremental reuse first**: Inspect `pages/`, `api/`, `tests/`, `test-cases/`, and `manual-tests/` before adding new files. Never duplicate existing coverage or overwrite manually maintained specs.
3. **UI Locator Hierarchy**: `getByRole()` → `getByLabel()` → `getByPlaceholder()` → `getByText()` → `getByTestId()` / `[data-test="..."]`. Avoid fragile CSS/XPath selectors.
4. **Web-First Assertions Only**: Use `await expect(locator)...` and `await expect(page)...`. Never use `expect(await locator.isVisible())` or `expect(await locator.textContent())`.
5. **Zero Artificial Sleeps**: Never use `page.waitForTimeout()`. Rely on auto-retrying assertions, `waitForURL()`, or `waitFor({ state })`.
6. **API Testing Standards**: Use Playwright `APIRequestContext` via `api/BaseApiClient.ts` and `tests/fixtures/apiTest.ts`. Validate status, content-type, schema, body semantics, and error contracts — never just `expect(res.ok()).toBeTruthy()`.
7. **Traceability**: Attach `annotateTest(test.info(), { reqId, tcIds, layer, priority, source })` from `tests/helpers/traceability.ts` to generated tests.
8. **Security & Isolation**: Zero hardcoded secrets; read credentials/URLs from `utils/env.ts` / `.env`. Every test must be isolated and deterministic.
9. **Honest Reporting**: Never claim tests passed unless actually executed with passing output. Clearly distinguish passing, failed, skipped, and unverified tests.

## Autonomous Squad Personas (`.agents/agents/`)

| Persona | File Reference | Primary Responsibility |
| :--- | :--- | :--- |
| **QA Orchestrator** | `.agents/agents/qa-orchestrator.md` | Dynamic routing, repo discovery, DAG/parallel control, final A–F report |
| **Requirement Analyst** | `.agents/agents/requirement-analyst.md` | Extracts `REQ-*` items, acceptance criteria, assumptions vs ambiguities |
| **QA Lead** | `.agents/agents/qa-lead.md` | Risk assessment, coverage gap analysis, API/UI/E2E layer selection, `@smoke` vs `@regression` |
| **Test Designer** | `.agents/agents/test-designer.md` | Structured 12-field test cases under `test-cases/{api,ui,end-to-end}/` |
| **API Automation** | `.agents/agents/api-automation.md` | Playwright `APIRequestContext`, clients, schema/contract/negative tests |
| **SDET Automation Engineer** | `.agents/agents/sdet-automation.md` | Page Object Models (`BasePage`), TypeScript UI specs, accessible locators (`playwright-pro`) |
| **Test Ingestion Orchestrator** | `.agents/agents/test-ingestion-orchestrator.md` | External TMS imports (CSV, Jira/Xray, Zephyr, Markdown) into `test-manifest.json` |
| **UX & Feasibility Auditor** | `.agents/agents/ux-feasibility-auditor.md` | WCAG 2.2 AA accessibility verification, form UX, responsive breakpoints |
| **QA Code Reviewer** | `.agents/agents/qa-code-reviewer.md` | Anti-pattern enforcement, quality gates, execution review, failure triage |

## Declarative DAG Skills (`.agents/skills/`)

- **Platform Core**: `auto-plan-qa`, `qa-test-planning`, `qa-test-case-design`, `playwright-api-automation`, `playwright-ui-automation`, `test-data-management`, `test-quality-validation`
- **Declarative DAG Workflows**: `test-case-generation`, `test-automation-generation`, `flaky-test-healing`, `network-mock-synthesis`, `a11y-visual-audit`, `release-certification`
- **Playwright Pro**: `.agents/skills/playwright-pro/SKILL.md` + sub-skills exposed via `.agents/skills.json` (`generate`, `fix`, `pw-review`, `coverage`, `report`, `testrail`, `browserstack`)

## Repository Layout

| Path | Purpose |
| :--- | :--- |
| `.agents/skills/auto-plan-qa/` | `/auto-plan-qa` orchestrator skill, routing matrix, handoff contracts, MCP guide |
| `.agents/agents/` | Formalized QA agent contracts |
| `.agents/skills/` | Platform, DAG workflow, and domain QA skills |
| `.agents/rules/playwright-standards.md` | Detailed UI, API, test case, traceability, and security rules |
| `api/` | Reusable Playwright `APIRequestContext` clients and runtime schema validation |
| `pages/` | Page Object Models extending `BasePage` |
| `test-cases/` | Human-readable, requirement-traced test cases (`api/`, `ui/`, `end-to-end/`, `traceability-matrix.md`) |
| `tests/api/` | API automation specs (runs on Playwright `API` project — no browser launched) |
| `tests/ui/` | Domain-organized UI specs (e.g., `authentication/`) |
| `tests/smoke/` | Critical path `@smoke` sanity checks |
| `tests/regression/` | Full `@regression` end-to-end suites |
| `test-setup/` | Framework setup & DAG contract verification tests (excluded from CI/CD; run via `npm run test:setup`) |
| `tests/fixtures/` | `baseTest.ts` (UI + API fixtures) and `apiTest.ts` (API-only fixture) |
| `tests/helpers/` | Shared traceability annotation and assertion helpers |
| `tests/test-data/` | Deterministic test data factories |
| `utils/` | Typed environment config (`env.ts`) and shared test data (`testData.ts`) |
| `manual-tests/` | External TMS ingestion dropzone (TestRail, Xray, Zephyr, Markdown) |
| `scripts/` | `validate-qa.ts`, `qa-traceability.ts`, `verify-spec-execution.ts`, `generate-ci-summary.ts`, TMS scripts |
| `docs/AGENTIC-QA-PLATFORM.md` | Full platform guide, command usage, troubleshooting, and architecture docs |

## Quality Gate Commands

```bash
npm run typecheck       # Strict TypeScript check
npm run validate:qa     # Validates test-case schemas, traceability, anti-patterns, duplicates
npm run qa:trace        # Regenerates unified test-cases/traceability-matrix.md
npm run qa:check        # Runs typecheck + validate:qa (CI preflight gate)
npm run test:api        # Runs API project only (no browsers)
npm run test:ui-tests   # Runs UI specs under tests/ui (Chromium)
npm run test:smoke      # Runs @smoke tagged tests (CI workflow: smoke-tests.yml)
npm run test:regression # Runs @regression tagged tests (manual CI workflow: regression-tests.yml)
npm run test:setup      # Runs framework setup tests in test-setup/ (local only, excluded from CI)
npm run test:stress     # Stress runs specs with --repeat-each=3
npm run verify:spec     # Dynamic execution verification script
```
