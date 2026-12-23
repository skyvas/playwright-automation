# `/auto-plan-qa` Dynamic Routing Matrix

Select the **smallest sufficient** combination of agents, skills, and MCP servers for each scenario. Never invoke unrelated agents or load irrelevant skills.

## Routing Table

| Scenario Profile | Agents Selected (Execution Order) | Skills Loaded | MCP Usage | Target Artifacts |
| :--- | :--- | :--- | :--- | :--- |
| **Simple API** (single endpoint or CRUD sanity) | `requirement-analyst` → `test-designer` → `api-automation` → `qa-code-reviewer` | `qa-test-case-design`, `playwright-api-automation`, `test-quality-validation` | None (skip browser MCP) | `test-cases/api/<domain>/<feature>.md`, `tests/api/<domain>/<feature>.spec.ts` |
| **Complex API** (auth/RBAC, multi-endpoint contract, state cleanup) | `requirement-analyst` → `qa-lead` → `test-designer` → `api-automation` → `qa-code-reviewer` | `qa-test-planning`, `qa-test-case-design`, `playwright-api-automation`, `test-data-management`, `test-quality-validation` | Optional OpenAPI/repo search | `test-cases/api/<domain>/<feature>.md`, `api/<domain>Client.ts`, `tests/api/<domain>/<feature>.spec.ts` |
| **Simple UI** (single page/form flow) | `requirement-analyst` → `test-designer` → `sdet-automation` → `qa-code-reviewer` | `qa-test-case-design`, `playwright-ui-automation`, `test-quality-validation` | `@playwright/mcp` if live app reachable (else static POMs) | `test-cases/ui/<domain>/<feature>.md`, `tests/ui/<domain>/<feature>.spec.ts` |
| **Complex UI / Checkout / Multi-Step** | `requirement-analyst` → `qa-lead` → `ux-feasibility-auditor` → `test-designer` → `sdet-automation` → `qa-code-reviewer` | `qa-test-planning`, `qa-test-case-design`, `playwright-ui-automation`, `test-data-management`, `a11y-audit` (when a11y relevant), `test-quality-validation` | `@playwright/mcp` if live app reachable | `test-cases/ui|end-to-end/<domain>/<feature>.md`, POM updates in `pages/`, `tests/ui|regression/...` |
| **Combined API + UI / Full E2E** | `requirement-analyst` → `qa-lead` → `test-designer` → (`api-automation` ∥ `sdet-automation`) → `qa-code-reviewer` | `qa-test-planning`, `qa-test-case-design`, `playwright-api-automation`, `playwright-ui-automation`, `test-data-management`, `test-quality-validation` | `@playwright/mcp` for UI discovery if available | Both `test-cases/api|ui|end-to-end/...` and `tests/api/...` + `tests/ui/...` |
| **Defect / Regression Request** | `requirement-analyst` → `test-designer` → (`api-automation` or `sdet-automation`) → `qa-code-reviewer` | `qa-test-case-design`, layer skill, `fix` (if diagnosing existing flaky test), `test-quality-validation` | `@playwright/mcp` if reproducing UI defect | Regression case added to existing domain doc + spec (reproducing defect without masking it) |
| **Existing Suite Extension** | `requirement-analyst` → `qa-lead` (gap audit only) → `test-designer` (delta only) → owning automation agent → `qa-code-reviewer` | `coverage`, layer skill, `test-quality-validation` | As needed for new locators | Minimal delta extending existing `test-cases/` and `tests/` files |
| **External TMS Import** (`manual-tests/incoming/`) | `test-ingestion-orchestrator` → `test-designer` → (`sdet-automation` / `api-automation`) → `qa-code-reviewer` | `qa-test-case-design`, `testrail` (only if TestRail sync requested), layer skill, `test-quality-validation` | None by default | `manual-tests/parsed/test-manifest.json`, `test-cases/...`, `tests/...`, unified `traceability-matrix.md` |
| **Explicit A11y / UX Audit** | `requirement-analyst` → `ux-feasibility-auditor` → `test-designer` → `sdet-automation` (optional) → `qa-code-reviewer` | `a11y-audit`, `ux-researcher-designer`, `form-cro` (forms only) | `@playwright/mcp` recommended | Audit report + optional a11y cases/specs |

## Parallelism Rules
- Run **`api-automation` and `sdet-automation` in parallel** only after `test-designer` completes and writes distinct `test-cases/api/...` vs `test-cases/ui/...` files.
- Never let two parallel agents edit the same file (e.g., coordinate `tests/test-data/factories.ts` edits sequentially or in separate named helpers).
- Cap concurrent subagents at **3**.

## Explicit Skip Rules
- Do **not** load `api-test-suite-builder` unless scanning repository backend route code (Express/Next.js/FastAPI/Django). For Playwright API tests, load `playwright-api-automation`.
- Do **not** load `senior-qa` unless testing React/Next.js components with Jest/RTL.
- Do **not** invoke `ux-feasibility-auditor` for pure API scenarios.
- Do **not** invoke `test-ingestion-orchestrator` unless importing files from `manual-tests/incoming/`.
