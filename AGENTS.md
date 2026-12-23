# Agentic QA Automation Platform — Repository Guide

This repository is a Playwright + TypeScript test automation platform with intelligent, multi-agent QA orchestration powered by `/auto-plan-qa`.

## Primary Entry Point

- **`/auto-plan-qa <scenario or requirement>`**: Native slash command (`.agents/skills/auto-plan-qa/SKILL.md`) that analyzes requirements, inspects existing coverage incrementally, selects the right specialized agents/skills/MCPs dynamically, designs structured traceable test cases, implements executable Playwright API/UI automation, validates quality, executes runnable tests, and produces a structured report.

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

## Repository Layout

| Path | Purpose |
| :--- | :--- |
| `.agents/skills/auto-plan-qa/` | `/auto-plan-qa` orchestrator skill, routing matrix, handoff contracts, MCP guide |
| `.agents/agents/` | Specialized QA agent contracts (orchestrator, requirement analyst, qa-lead, test designer, api-automation, sdet-automation, test-ingestion-orchestrator, ux-feasibility-auditor, qa-code-reviewer) |
| `.agents/skills/` | Reusable QA skills (plus `.agents/skills.json` exposing `playwright-pro/skills`) |
| `.agents/rules/playwright-standards.md` | Detailed UI, API, test case, traceability, and security rules |
| `api/` | Reusable Playwright `APIRequestContext` clients and runtime schema validation |
| `pages/` | Page Object Models extending `BasePage` |
| `test-cases/` | Human-readable, requirement-traced test cases (`api/`, `ui/`, `end-to-end/`, `traceability-matrix.md`) |
| `tests/api/` | API automation specs (runs on Playwright `api` project — no browser launched) |
| `tests/ui/` | Domain-organized UI specs (e.g., `authentication/`, `checkout/`) |
| `tests/smoke/` | Critical path `@smoke` sanity checks (preserved legacy + core suite) |
| `tests/regression/` | Full `@regression` end-to-end suites (preserved legacy + core suite) |
| `tests/fixtures/` | `baseTest.ts` (UI + API fixtures) and `apiTest.ts` (API-only fixture) |
| `tests/helpers/` | Shared traceability annotation and assertion helpers |
| `tests/test-data/` | Deterministic test data factories |
| `utils/` | Typed environment config (`env.ts`) and shared test data (`testData.ts`) |
| `manual-tests/` | External TMS ingestion dropzone (TestRail, Xray, Zephyr, Markdown) |
| `scripts/` | QA validator (`validate-qa.ts`), traceability builder (`qa-traceability.ts`), CI summary, and legacy TMS scripts |
| `docs/AGENTIC-QA-PLATFORM.md` | Full platform guide, command usage, troubleshooting, and architecture docs |

## Quality Gate Commands

```bash
npm run typecheck      # Strict TypeScript check
npm run validate:qa    # Validates test-case schemas, traceability, anti-patterns, duplicates
npm run qa:trace       # Regenerates unified test-cases/traceability-matrix.md
npm run test:api       # Runs API project only (no browsers)
npm run test:smoke     # Runs @smoke tagged tests
npm run test:ui-tests  # Runs UI specs under tests/ui (Chromium)
npm run test:regression # Runs tests/regression
```
