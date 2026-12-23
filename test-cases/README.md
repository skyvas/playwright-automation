# Test Cases Directory

Human-readable, requirement-traced test case specifications authored **before** Playwright automation code.

## Layout

- `api/<domain>/<feature>.md` — REST/API contract, validation, auth, boundary, and error test cases
- `ui/<domain>/<feature>.md` — Browser UI, form validation, navigation, and accessibility test cases
- `end-to-end/<domain>/<feature>.md` — Cross-layer and multi-page user journey test cases
- `traceability-matrix.md` — Unified traceability matrix auto-generated via `npm run qa:trace`

## Schema & Validation

All files follow [the canonical 12-field schema](../.agents/skills/qa-test-case-design/references/test-case-schema.md).

Run validation after edits:
```bash
npm run qa:trace
npm run validate:qa
```

> Legacy TMS imports (`TestRail`, `Xray`, `Zephyr`, `Markdown`) remain supported under `manual-tests/` and are merged into `traceability-matrix.md` automatically.
