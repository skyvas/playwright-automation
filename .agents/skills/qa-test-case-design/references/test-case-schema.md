# Canonical Test Case Markdown Schema

All test case documents under `test-cases/{api,ui,end-to-end}/<domain>/<feature>.md` MUST follow this structure so humans can review them easily and `scripts/validate-qa.ts` / `scripts/qa-traceability.ts` can parse them deterministically.

## Template

```markdown
# <Feature Name> — <Layer> Test Cases

- **Domain**: `<domain>`
- **Layer**: `api` | `ui` | `end-to-end`
- **Target Spec**: `tests/<layer>/<domain>/<feature>.spec.ts`
- **Status**: `Active` | `Draft` | `Blocked (Missing Env)`
- **Last Updated**: `YYYY-MM-DD`

## Requirements Covered

| Requirement ID | Summary | Acceptance Criteria / Contract | Existing Coverage |
| :--- | :--- | :--- | :--- |
| `REQ-<DOMAIN>-001` | <concise statement> | <observable criteria> | `None` / `Partial` / `Covered` |

## Assumptions & Exclusions

- **[ASSUMPTION]**: <explicit assumption when spec is incomplete>
- **Excluded**: <out-of-scope item and rationale>

---

### TC-<LAYER>-<DOMAIN>-001 — <Concise Behavior Title>

- **Test Case ID**: `TC-<LAYER>-<DOMAIN>-001`
- **Requirement**: `REQ-<DOMAIN>-001`
- **Title**: <Concise behavior title>
- **Objective**: <What risk or behavior this verifies>
- **Preconditions**: <Required state, env vars, or setup>
- **Test Data**: <Factory/reference name — never real secrets>
- **Execution Steps**:
  1. <Clear action step>
  2. <Clear action step>
- **Expected Results**:
  1. <Observable, deterministic assertion>
- **Test Type**: `Positive` | `Negative` | `Boundary` | `Security` | `Integration` | `Regression` | `Accessibility`
- **Priority**: `P0` | `P1` | `P2` | `P3`
- **Automation Status**: `Automated` | `Planned` | `Manual` | `Blocked`
- **Related AC / Contract**: <REQ/AC ID, endpoint, or source reference>
```

## Parser Rules (Checked by `scripts/validate-qa.ts`)
- Every test case heading matches `### TC-(API|UI|E2E)-[A-Z0-9]+-\d{3}`.
- All 12 bold field labels above must appear inside each test case section.
- `Test Case ID` values must be globally unique across `test-cases/`.
- Never include plaintext API keys, passwords, or bearer tokens inside `Test Data`.
