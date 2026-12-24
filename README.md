# Agentic Playwright QA Automation Platform

A scalable **Playwright + TypeScript** test automation platform transformed into an intelligent, agentic QA ecosystem powered by **`/auto-plan-qa`**.

---

## Key Highlights

- **Single-Command Orchestration (`/auto-plan-qa`)**: Provide a scenario, user story, defect, or API spec to dynamically coordinate specialized QA agents, design traceable test cases, and generate executable API/UI automation.
- **Universal Agent Standard**: Native cross-IDE support (`AGENTS.md`, `CLAUDE.md`, `.mcp.json`) for Antigravity, Claude Code, Cursor, and VS Code.
- **Unified API & UI Architecture**: Browser-free `API` project (`api/`, `tests/api/`, `tests/fixtures/apiTest.ts`) alongside cross-browser POM UI suites (`pages/`, `tests/ui/`, `tests/smoke/`, `tests/regression/`).
- **Declarative DAG QA Workflows**: Self-contained skills (`.agents/skills/`) for test case generation, automation generation, flaky test healing, network mock synthesis, a11y/visual auditing, and release certification.
- **Design-First Traceability**: Canonical 12-field Markdown test cases under `test-cases/` linked to executable specs via `annotateTest()` and unified into `test-cases/traceability-matrix.md`.
- **Dynamic Verification & Quality Gates**: Strict TypeScript (`npm run typecheck`), schema/anti-pattern/secret gate (`npm run validate:qa`), trial execution (`npm run verify:spec`), stress testing (`npm run test:stress`), and GitHub Actions summary + report artifacts.
- **Indexed Agent Skills & Contracts**: 9 formalized agent contracts (`.agents/agents/`), 7 core QA platform skills (`.agents/skills/`), plus `playwright-pro` sub-skills exposed via `.agents/skills.json`.
- **Legacy TMS Ingestion Preserved**: TestRail, Jira Xray, Zephyr, and Markdown import support via `manual-tests/` and `npm run parse:manual`.
- **Playwright MCP Support**: Live browser inspection and locator discovery via `@playwright/mcp` with graceful fallback when unavailable.

---

## Core Project Structure

| Directory / File | Purpose |
| :--- | :--- |
| `AGENTS.md` / `CLAUDE.md` | Auto-loaded repository rules, Universal Agent Standard, and `/auto-plan-qa` overview |
| `.agents/skills/auto-plan-qa/` | Native `/auto-plan-qa` slash command, routing matrix, handoff contracts, and MCP guide |
| `.agents/agents/` | 9 formalized QA agent contracts (orchestrator, analyst, lead, designer, API, UI, ingestion, UX, reviewer) |
| `.agents/skills.json` | Exposes `playwright-pro/skills` to Antigravity without duplication |
| `api/` | Reusable Playwright `APIRequestContext` clients and runtime schema validator |
| `pages/` | Page Object Models extending `BasePage` |
| `test-cases/` | Human-readable test cases (`api/`, `ui/`, `end-to-end/`) and unified `traceability-matrix.md` |
| `tests/api/` | Browser-free API automation specs (Playwright `API` project) |
| `tests/ui/` | Domain-organized UI specs (Chromium, Firefox, WebKit) |
| `tests/smoke/`, `tests/regression/` | Preserved core `@smoke` and `@regression` end-to-end suites |
| `test-setup/` | Framework setup and DAG orchestration verification suite (excluded from CI/CD; run locally via `npm run test:setup`) |
| `tests/fixtures/`, `tests/helpers/`, `tests/test-data/` | Fixtures (`apiTest.ts`, `baseTest.ts`), traceability & assertion helpers, deterministic factories |
| `manual-tests/` | External TMS ingestion dropzone (`incoming/`), parsed manifest, and legacy traceability matrix |
| `scripts/` | QA validator (`validate-qa.ts`), traceability builder (`qa-traceability.ts`), dynamic spec verifier, CI summary, and TMS scripts |
| `docs/AGENTIC-QA-PLATFORM.md` | Complete architecture, orchestration, skill, MCP, and troubleshooting guide |

---

## Getting Started

### 1. Installation
```bash
git clone https://github.com/skyvas/playwright-automation.git
cd playwright-automation
npm install
npx playwright install --with-deps
cp .env.example .env
```

### 2. Using `/auto-plan-qa`
```text
/auto-plan-qa Verify that a user can log in with valid credentials and receives appropriate validation messages for invalid credentials.
```
See [docs/AGENTIC-QA-PLATFORM.md](docs/AGENTIC-QA-PLATFORM.md) for API, UI, and combined E2E examples.

### 3. Running Quality Gates & Tests
```bash
# TypeScript + QA schema/traceability/anti-pattern checks
npm run qa:check

# Rebuild unified traceability matrix
npm run qa:trace

# Run API project only (browser-free; requires API_BASE_URL in .env)
npm run test:api

# Run domain UI suite on Chromium
npm run test:ui-tests

# Run critical smoke tests (also runs automatically in CI via smoke-tests.yml)
npm run test:smoke

# Run full regression suite (manual CI workflow via regression-tests.yml)
npm run test:regression

# Run framework setup verification tests (local only; excluded from CI/CD)
npm run test:setup

# Run flakiness stress test (consecutive repeat loop)
npm run test:stress

# Dynamically verify a specific spec
npm run verify:spec -- --spec <path> --stress 3

# Interactive UI mode
npm run test:ui

# View HTML report
npm run test:report
```

---

## Agent-Driven Ingestion Pipeline & Orchestration

This framework features an autonomous orchestration pipeline where specialized AI agents under `.agents/` collaborate to convert manual test exports into verified, industry-standard Playwright automation:

```mermaid
flowchart TD
    A["TMS Export Files<br/>(TestRail, Xray, Zephyr, Markdown)"] --> B["Test Ingestion Orchestrator<br/>(.agents/agents/test-ingestion-orchestrator.md)"]
    B -->|Normalized Manifest| C["QA Lead Agent<br/>(.agents/agents/qa-lead.md)"]
    C -->|Scope & Risk Prioritization| D["SDET Automation Engineer<br/>(.agents/agents/sdet-automation.md)"]
    D -->|Draft POMs & Specs| E["UX & Feasibility Auditor<br/>(.agents/agents/ux-feasibility-auditor.md)"]
    E -->|A11y & Usability Review| F["QA Code Reviewer<br/>(.agents/agents/qa-code-reviewer.md)"]
    F -->|Pass Quality Gate| G["Production Spec & Traceability Matrix<br/>(tests/regression/ & traceability-matrix.md)"]
    F -->|Flagged Anti-Patterns| D
```

### Step-by-Step Agent Pipeline:

1. **Ingestion & Normalization (`test-ingestion-orchestrator`)**
   - Ingests manual test cases dropped in `manual-tests/incoming/` across supported formats (TestRail CSV, Jira Xray `.feature`, Zephyr JSON, Markdown).
   - Normalizes heterogeneous test data into a unified schema: `manual-tests/parsed/test-manifest.json` (`npm run parse:manual`).

2. **Test Strategy & Risk Prioritization (`qa-lead`)**
   - Evaluates test intent and tags suites appropriately (`@smoke` for critical path sanity checks, `@regression` for full flows).
   - Audits coverage gaps across critical user journeys and assigns execution priorities.

3. **Page Object & Spec Synthesis (`sdet-automation`)**
   - Leverages the `playwright-pro` skill to synthesize clean Page Object Models (`pages/`) extending `BasePage`.
   - Generates executable Playwright test specs (`npm run generate:tests`) using custom fixtures (`tests/fixtures/baseTest.ts`), accessible locators (`getByRole`, `getByLabel`), and web-first async assertions (`expect(locator).toBeVisible()`).

4. **UX & Accessibility Verification (`ux-feasibility-auditor`)**
   - Validates user journey feasibility, form input edge cases, error messaging, and WCAG 2.2 Level AA accessibility standards.

5. **Rigorous Review & Quality Gatekeeping (`qa-code-reviewer`)**
   - Performs automated static and behavioral code review: strictly rejects anti-patterns (no hardcoded `page.waitForTimeout()`, no brittle XPath/CSS).
   - Enforces test state independence and auto-retrying assertions.
   - Enforces the Definition of Done (`ship-gate`), logs verification, and updates `manual-tests/traceability-matrix.md`.

---

## Working with Agents (Example Prompts)

Trigger the embedded QA Agent Squad using natural language queries in your AI assistant (e.g. Antigravity, Claude Code, Cursor):

### 1. Ingest Manual Tests & Generate Automation
> *"Ingest the manual test export files from `manual-tests/incoming/`. Parse the test manifest, map steps to existing Page Object Models, generate Playwright specs adhering to industry standards, and update the traceability matrix."*

### 2. Generate a New Feature Test Spec
> *"Write an automated Playwright smoke test for the user checkout flow using our Page Object Model in `pages/` and custom test fixture. Ensure all locators use `getByRole` and assertions are web-first."*

### 3. QA Code Review & Flakiness Remediation
> *"Review tests in `tests/regression/` against our Playwright standards. Check for hardcoded timeouts, fragile CSS/XPath selectors, or missing assertions, and fix any violations."*

### 4. Accessibility & Quality Audits
> *"Run an accessibility audit on target application views using the `a11y-audit` skill. Verify WCAG 2.2 Level AA compliance and report any contrast or label violations."*

---

## Playwright MCP Server Integration

Enable live browser control and DOM inspection for AI agents via Model Context Protocol:

```bash
# Headless mode
npm run mcp:playwright

# Headed mode (watch agent interactions live)
npm run mcp:playwright:headed
```

Configuration is maintained in `.agents/mcp_config.json` and `.mcp.json`.

---

## License

This project is licensed under the MIT License.