---
name: qa-test-case-design
description: Produces structured, human-readable, requirement-traced test case specifications under test-cases/{api,ui,end-to-end}/ using this repository's canonical 12-field schema before automation code is generated. Use when designing test cases from requirements, API contracts, defects, or TMS manifests.
---

# QA Test Case Design

Write reviewable test cases **before** generating executable Playwright specs.

## Output Location
- API: `test-cases/api/<domain>/<feature>.md`
- UI: `test-cases/ui/<domain>/<feature>.md`
- End-to-End / Combined: `test-cases/end-to-end/<domain>/<feature>.md`

## Canonical Schema
Read [test-case-schema.md](./references/test-case-schema.md) for the exact Markdown template parsed automatically by `scripts/validate-qa.ts` and `scripts/qa-traceability.ts`.

## Coverage Heuristics (Apply Proportionally to Risk)
1. **Positive / Happy Path**: Standard valid flow confirming core business outcome.
2. **Negative**: Invalid credentials/payloads, unknown entities, wrong methods/types.
3. **Required Fields & Empty Input**: Missing mandatory fields, whitespace-only values.
4. **Boundary Values**: Min/max lengths, zero/negative numbers, empty lists, pagination limits.
5. **Auth & Security**: Unauthenticated (`401`), unauthorized/forbidden (`403`), locked account, token/session handling, injection sanity (no destructive payloads).
6. **Conflict / Idempotency**: Duplicate creation (`409`), double submission, retry safety.
7. **Error & Recovery UX**: Clear validation messaging, ability to correct input and succeed.
8. **Regression / Defect Reproduction**: Exact preconditions and failure signature from bug reports.

## ID Conventions
- Requirement ID: `REQ-<DOMAIN>-NNN` (e.g., `REQ-AUTH-001`, `REQ-CUST-002`)
- Test Case ID: `TC-<LAYER>-<DOMAIN>-NNN` (e.g., `TC-UI-AUTH-001`, `TC-API-CUST-001`, `TC-E2E-CHK-001`)

## Validation
Run after authoring:
```bash
npm run validate:qa
```
Confirm all 12 required fields are present, all `TC-*` IDs are unique, and every `REQ-*` maps to at least one test case or documented exclusion.
