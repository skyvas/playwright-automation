---
name: qa-test-planning
description: Requirement analysis, acceptance-criteria decomposition, risk-based test planning, and API/UI/E2E layer selection procedure tailored to this Playwright + TypeScript framework. Use during /auto-plan-qa discovery and strategy stages or when scoping test coverage for a new feature or defect.
---

# QA Test Planning & Strategy

Reusable procedure for turning requirements, user stories, defect reports, or API specs into an evidence-based, risk-prioritized test plan.

## 1. Requirement Extraction
- Break input into discrete, testable requirements with stable IDs: `REQ-<DOMAIN>-001`, `REQ-<DOMAIN>-002`, ...
- Record concrete acceptance criteria (observable UI state, URL, message, HTTP status, JSON field, error shape).
- Cross-check existing code (`pages/`, `api/`, `tests/`, `test-cases/`, `manual-tests/`).
- Separate:
  - **Critical Ambiguities**: missing rules that flip expected pass/fail behavior.
  - **Assumptions**: reasonable defaults consistent with existing repo patterns (explicitly labeled `[ASSUMPTION]`).

## 2. Layer Allocation (Optimize Speed & Signal)
| Verification Concern | Preferred Layer | Why |
| :--- | :--- | :--- |
| Input validation, required fields, boundaries, HTTP status, schema, auth `401`/`403`, duplicate `409` | `api` | Fast, deterministic, browser-free |
| Browser rendering, form UX, error copy, navigation, URL routing, accessibility | `ui` | Verifies real user interaction |
| Critical end-to-end business journeys spanning UI + backend side effects | `end-to-end` | Confirms cross-layer integration |

## 3. Priority & Tagging
- **P0 (`@smoke`)**: Blocks core revenue/login/health path; run on every PR.
- **P1 (`@regression`)**: Key functional, negative, and contract behaviors.
- **P2 (`@regression`)**: Secondary boundary, edge, and recovery scenarios.
- **P3**: Extended exploratory / rare edge cases (document first; automate selectively).

## 4. Incremental Reuse Decision
For every `REQ-*`, choose exactly one action:
- `reuse` — already fully covered in an existing spec/test case.
- `extend` — partially covered; add missing assertions or cases to the existing domain artifact.
- `create` — no existing coverage; author new test case doc and spec in the proper domain folder.
- `exclude` — out of scope or unsupported by the target application (state rationale).

## Validation Checklist
- [ ] Every requirement has a `REQ-*` ID.
- [ ] Unsupported features are flagged, never assumed.
- [ ] API-only validation logic is not forced into slow browser specs.
- [ ] Existing coverage is explicitly acknowledged before new files are planned.
