# Inter-Agent Handoff Contracts

Standardized payloads passed between agents during `/auto-plan-qa` so downstream stages consume upstream outputs reliably without guessing or duplicating work.

## 1. `RequirementAnalysis` (`requirement-analyst` → `qa-lead` / `test-designer`)

```json
{
  "reqIdPrefix": "REQ-AUTH",
  "domain": "authentication",
  "layer": "ui",
  "intent": "extend-existing",
  "requirements": [
    {
      "id": "REQ-AUTH-001",
      "statement": "Valid credentials redirect user to inventory page",
      "acceptanceCriteria": ["URL matches /inventory\\.html/"],
      "evidence": "tests/smoke/auth.smoke.spec.ts",
      "existingCoverage": "covered"
    }
  ],
  "assumptions": [
    "Standard SauceDemo error messages apply because no separate spec file was provided."
  ],
  "criticalAmbiguities": [],
  "dataAndEnvNeeds": ["BASE_URL", "TEST_USERNAME", "TEST_PASSWORD"]
}
```

## 2. `TestStrategy` (`qa-lead` → `test-designer` / implementers)

```json
{
  "domain": "authentication",
  "crossBrowserScope": ["Chromium"],
  "decisions": [
    {
      "reqId": "REQ-AUTH-001",
      "layer": "ui",
      "priority": "P0",
      "tag": "@smoke",
      "action": "reuse",
      "targetPath": "tests/smoke/auth.smoke.spec.ts",
      "rationale": "Already verified in existing smoke suite."
    },
    {
      "reqId": "REQ-AUTH-002",
      "layer": "ui",
      "priority": "P1",
      "tag": "@regression",
      "action": "create",
      "targetPath": "tests/ui/authentication/login-validation.spec.ts",
      "rationale": "Negative credential validation cases are missing."
    }
  ],
  "exclusions": [],
  "reuseAssets": ["pages/LoginPage.ts", "tests/fixtures/baseTest.ts", "utils/testData.ts"]
}
```

## 3. `TestDesignArtifact` (`test-designer` → `api-automation` / `sdet-automation`)

- Written to disk at `test-cases/<layer>/<domain>/<feature>.md`
- Returned summary:

```json
{
  "artifactPath": "test-cases/ui/authentication/login-validation.md",
  "layer": "ui",
  "domain": "authentication",
  "testCaseIds": ["TC-UI-AUTH-001", "TC-UI-AUTH-002", "TC-UI-AUTH-003"],
  "reqIdsCovered": ["REQ-AUTH-002", "REQ-AUTH-003"],
  "countsByType": { "positive": 1, "negative": 4, "boundary": 1 }
}
```

## 4. `AutomationArtifact` (`api-automation` / `sdet-automation` → `qa-code-reviewer`)

```json
{
  "layer": "ui",
  "specPaths": ["tests/ui/authentication/login-validation.spec.ts"],
  "supportingFiles": ["pages/LoginPage.ts"],
  "implementedTcIds": ["TC-UI-AUTH-001", "TC-UI-AUTH-002"],
  "reusedAssets": ["tests/fixtures/baseTest.ts", "utils/testData.ts"],
  "envPrerequisites": ["BASE_URL", "TEST_USERNAME", "TEST_PASSWORD"],
  "notes": []
}
```

## 5. `QualityReviewReport` (`qa-code-reviewer` → `qa-orchestrator`)

```json
{
  "verdict": "PASS",
  "checksRun": [
    { "command": "npm run typecheck", "exitCode": 0, "summary": "0 errors" },
    { "command": "npm run validate:qa", "exitCode": 0, "summary": "All gates passed" }
  ],
  "executionResults": {
    "command": "npx playwright test tests/ui/authentication/login-validation.spec.ts --project=Chromium",
    "passed": 6,
    "failed": 0,
    "skipped": 0,
    "unverified": 0
  },
  "findings": [],
  "failureClassifications": []
}
```

## Delegation Guardrails
- `can_delegate`: only `qa-orchestrator` delegates.
- `max_parallel_agents`: 3.
- `max_retries_per_stage`: 2.
- Every artifact referenced in a handoff MUST exist on disk before the next stage consumes it.
