# Customer Creation — API Test Cases

- **Domain**: `customers`
- **Layer**: `api`
- **Target Spec**: `tests/api/customers/customer-creation.spec.ts`
- **Status**: `Blocked (Missing Env)` — Requires `API_BASE_URL` (and `API_TOKEN` when auth is enforced)
- **Last Updated**: `2026-12-23`

## Requirements Covered

| Requirement ID | Summary | Acceptance Criteria / Contract | Existing Coverage |
| :--- | :--- | :--- | :--- |
| `REQ-CUST-001` | Authorized client can create a customer with valid payload | Returns `201 Created`, `application/json`, schema with `id`, `email`, `firstName`, `lastName` | `None` |
| `REQ-CUST-002` | Missing required fields are rejected | Returns `400` or `422` with descriptive error body and no stack trace | `None` |
| `REQ-CUST-003` | Invalid input formats/boundaries are rejected | Returns `400` or `422` for malformed email or blank name fields | `None` |
| `REQ-CUST-004` | Duplicate customer email is rejected | Second create with same email returns `409 Conflict` | `None` |
| `REQ-CUST-005` | Unauthorized request without valid credentials is rejected | Returns `401 Unauthorized` and safe error body | `None` |

## Assumptions & Exclusions

- **[ASSUMPTION]**: Endpoint path defaults to `POST /api/v1/customers` and cleanup uses `DELETE /api/v1/customers/:id` because no OpenAPI specification exists in the repository yet. Update `api/customersClient.ts` once the backend contract is finalized.
- **[ASSUMPTION]**: Validation errors return `400` or `422` with JSON containing `message`, `error`, `errors`, or `detail`.
- **Excluded**: Rate limiting and bulk import — not requested in scenario scope.

---

### TC-API-CUST-001 — Create customer successfully with valid payload

- **Test Case ID**: `TC-API-CUST-001`
- **Requirement**: `REQ-CUST-001`
- **Title**: Create customer successfully with valid payload
- **Objective**: Verify happy-path creation returns `201`, valid JSON schema, and persisted field values.
- **Preconditions**: `API_BASE_URL` configured; valid `API_TOKEN` if endpoint requires auth.
- **Test Data**: Unique synthetic customer from `buildCustomer()`.
- **Execution Steps**:
  1. Send `POST /api/v1/customers` with valid payload.
  2. Validate response status, `content-type`, schema, and echoed fields.
  3. Clean up created customer in `afterEach`.
- **Expected Results**:
  1. HTTP `201` with `application/json`.
  2. Response includes non-empty `id` and matches submitted `email`, `firstName`, `lastName`.
- **Test Type**: `Positive`
- **Priority**: `P0`
- **Automation Status**: `Automated`
- **Related AC / Contract**: `REQ-CUST-001`

### TC-API-CUST-002 — Reject customer creation missing required email

- **Test Case ID**: `TC-API-CUST-002`
- **Requirement**: `REQ-CUST-002`
- **Title**: Reject customer creation missing required email
- **Objective**: Verify missing mandatory `email` field returns client validation error.
- **Preconditions**: `API_BASE_URL` configured.
- **Test Data**: `omitFields(buildCustomer(), ['email'])`.
- **Execution Steps**:
  1. Send `POST /api/v1/customers` without `email`.
- **Expected Results**:
  1. HTTP `400` or `422` with safe JSON error payload and no stack trace.
- **Test Type**: `Negative`
- **Priority**: `P1`
- **Automation Status**: `Automated`
- **Related AC / Contract**: `REQ-CUST-002`

### TC-API-CUST-003 — Reject customer creation with invalid email format

- **Test Case ID**: `TC-API-CUST-003`
- **Requirement**: `REQ-CUST-003`
- **Title**: Reject customer creation with invalid email format
- **Objective**: Verify malformed email values fail input validation.
- **Preconditions**: `API_BASE_URL` configured.
- **Test Data**: `buildCustomer({ email: 'not-an-email' })`.
- **Execution Steps**:
  1. Send `POST /api/v1/customers` with malformed email string.
- **Expected Results**:
  1. HTTP `400` or `422` with safe JSON error payload.
- **Test Type**: `Boundary`
- **Priority**: `P1`
- **Automation Status**: `Automated`
- **Related AC / Contract**: `REQ-CUST-003`

### TC-API-CUST-004 — Reject customer creation with blank firstName

- **Test Case ID**: `TC-API-CUST-004`
- **Requirement**: `REQ-CUST-003`
- **Title**: Reject customer creation with blank firstName
- **Objective**: Verify whitespace-only required string fails validation.
- **Preconditions**: `API_BASE_URL` configured.
- **Test Data**: `buildCustomer({ firstName: '   ' })`.
- **Execution Steps**:
  1. Send `POST /api/v1/customers` with whitespace-only `firstName`.
- **Expected Results**:
  1. HTTP `400` or `422` with safe JSON error payload.
- **Test Type**: `Boundary`
- **Priority**: `P2`
- **Automation Status**: `Automated`
- **Related AC / Contract**: `REQ-CUST-003`

### TC-API-CUST-005 — Reject duplicate customer email with conflict status

- **Test Case ID**: `TC-API-CUST-005`
- **Requirement**: `REQ-CUST-004`
- **Title**: Reject duplicate customer email with conflict status
- **Objective**: Confirm uniqueness constraint prevents duplicate customer accounts.
- **Preconditions**: `API_BASE_URL` configured.
- **Test Data**: Unique payload from `buildCustomer()` submitted twice.
- **Execution Steps**:
  1. Create customer once and record `id` for cleanup.
  2. Re-submit same payload with identical `email`.
- **Expected Results**:
  1. First request returns `201`.
  2. Second request returns `409` with safe JSON error payload.
- **Test Type**: `Negative`
- **Priority**: `P1`
- **Automation Status**: `Automated`
- **Related AC / Contract**: `REQ-CUST-004`

### TC-API-CUST-006 — Reject unauthenticated customer creation request

- **Test Case ID**: `TC-API-CUST-006`
- **Requirement**: `REQ-CUST-005`
- **Title**: Reject unauthenticated customer creation request
- **Objective**: Confirm endpoint enforces authentication before creating resources.
- **Preconditions**: `API_BASE_URL` configured on an auth-protected API.
- **Test Data**: Valid payload from `buildCustomer()` sent with `skipAuth: true`.
- **Execution Steps**:
  1. Send `POST /api/v1/customers` without auth header.
- **Expected Results**:
  1. HTTP `401` with safe JSON error payload.
- **Test Type**: `Security`
- **Priority**: `P0`
- **Automation Status**: `Automated`
- **Related AC / Contract**: `REQ-CUST-005`
