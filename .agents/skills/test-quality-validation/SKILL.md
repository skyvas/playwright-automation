---
name: test-quality-validation
description: Executes automated QA quality gates (typecheck, validate:qa, traceability sync, targeted Playwright execution), checks for anti-patterns, classifies failures accurately, and drives bounded self-correction before reporting completion. Use during review/validation of generated or modified tests.
---

# Test Quality Validation & Failure Triage

Quality gate and self-correction runbook for Playwright + TypeScript test automation.

## Step 1: Run Automated Static Gates
```bash
npm run qa:trace      # Rebuild test-cases/traceability-matrix.md
npm run typecheck     # Strict TypeScript compilation check
npm run validate:qa   # Schema, traceability, duplicate IDs, anti-patterns, secrets
```

## Step 2: Run Targeted Execution (When Environment Available)
- API specs: `npx playwright test <spec> --project=API`
- UI specs: `npx playwright test <spec> --project=Chromium`
- Burn-in check for suspected flakiness: `npx playwright test <spec> --project=Chromium --repeat-each=3`

## Step 3: Classify Every Failure Honestly
| Category | Meaning | Permitted Action |
| :--- | :--- | :--- |
| `TEST_BUG` | Type error, wrong locator, missing `await`, bad import/assertion | Fix test/POM (max 2 retries), re-run checks |
| `APP_DEFECT` | App violates documented requirement or API contract | Do NOT weaken assertion; report defect evidence |
| `ENV_FAILURE` | Target server down, network blocked, timeout/DNS | Report environment blocker; mark runtime unverified |
| `MISSING_PREREQUISITE` | Missing `API_BASE_URL`, credentials, or browser binary | Gate with `test.skip` and list env prerequisite |
| `FLAKY_TIMING` | Non-deterministic race condition or shared state | Replace sleeps/non-waiting assertions with web-first checks |

## Step 4: Manual Review Checklist
- [ ] Zero `page.waitForTimeout()` calls in new/modified specs.
- [ ] Zero `expect(await ...)` non-web-first UI assertions in new/modified specs.
- [ ] API tests validate status + content-type + schema + business semantics (not just `ok()`).
- [ ] No hardcoded tokens, passwords, or internal URLs.
- [ ] Every generated test includes `annotateTest()` metadata matching an existing `TC-*` ID.
- [ ] Final reported counts match actual CLI output verbatim.
