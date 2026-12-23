# Login Credential Validation — UI Test Cases

- **Domain**: `authentication`
- **Layer**: `ui`
- **Target Spec**: `tests/ui/authentication/login-validation.spec.ts`
- **Status**: `Active`
- **Last Updated**: `2026-12-23`

## Requirements Covered

| Requirement ID | Summary | Acceptance Criteria / Contract | Existing Coverage |
| :--- | :--- | :--- | :--- |
| `REQ-AUTH-001` | Valid user can authenticate and reach inventory catalog | Redirects to `/inventory\.html/` | `Covered` (`tests/smoke/auth.smoke.spec.ts`) |
| `REQ-AUTH-002` | Locked-out user is denied access with explicit message | Shows `Sorry, this user has been locked out.` | `Covered` (`tests/smoke/auth.smoke.spec.ts`) |
| `REQ-AUTH-003` | Invalid or unknown credentials display validation error | Shows `Username and password do not match any user in this service` | `None` (created below) |
| `REQ-AUTH-004` | Missing username or password displays required-field validation error | Shows `Username is required` or `Password is required` | `None` (created below) |
| `REQ-AUTH-005` | User can recover after invalid login error and authenticate | Error clears or redirects cleanly to inventory on valid retry | `None` (created below) |

## Assumptions & Exclusions

- **[ASSUMPTION]**: Validation copy reflects SauceDemo (`BASE_URL=https://www.saucedemo.com`) observed behavior and existing repository conventions.
- **Excluded**: Account lockout threshold / rate limiting and password reset — SauceDemo does not implement configurable rate limiting or password reset workflows.

---

### TC-UI-AUTH-001 — Display error for valid username with invalid password

- **Test Case ID**: `TC-UI-AUTH-001`
- **Requirement**: `REQ-AUTH-003`
- **Title**: Display error for valid username with invalid password
- **Objective**: Confirm invalid password does not grant access and provides clear feedback.
- **Preconditions**: User is on the login page (`/`).
- **Test Data**: `credentials.validUser.username` with synthetic invalid password `'invalid_pass_check'`.
- **Execution Steps**:
  1. Navigate to `/`.
  2. Enter valid username and invalid password.
  3. Click Login button.
- **Expected Results**:
  1. User remains on `/`.
  2. Error banner displays `Username and password do not match any user in this service`.
- **Test Type**: `Negative`
- **Priority**: `P1`
- **Automation Status**: `Automated`
- **Related AC / Contract**: `REQ-AUTH-003`

### TC-UI-AUTH-002 — Display error for unknown username

- **Test Case ID**: `TC-UI-AUTH-002`
- **Requirement**: `REQ-AUTH-003`
- **Title**: Display error for unknown username
- **Objective**: Confirm unknown accounts cannot authenticate and return non-enumerating error copy.
- **Preconditions**: User is on the login page (`/`).
- **Test Data**: `credentials.invalidUser` from `utils/testData.ts`.
- **Execution Steps**:
  1. Navigate to `/`.
  2. Enter unknown username and invalid password.
  3. Click Login button.
- **Expected Results**:
  1. User remains on `/`.
  2. Error banner displays `Username and password do not match any user in this service`.
- **Test Type**: `Negative`
- **Priority**: `P1`
- **Automation Status**: `Automated`
- **Related AC / Contract**: `REQ-AUTH-003`

### TC-UI-AUTH-003 — Require username when submitting empty form

- **Test Case ID**: `TC-UI-AUTH-003`
- **Requirement**: `REQ-AUTH-004`
- **Title**: Require username when submitting empty form
- **Objective**: Verify empty login submission enforces required username validation.
- **Preconditions**: User is on the login page (`/`).
- **Test Data**: Empty username `''` and empty password `''`.
- **Execution Steps**:
  1. Navigate to `/`.
  2. Click Login button without filling fields.
- **Expected Results**:
  1. Error banner displays `Username is required`.
- **Test Type**: `Boundary`
- **Priority**: `P1`
- **Automation Status**: `Automated`
- **Related AC / Contract**: `REQ-AUTH-004`

### TC-UI-AUTH-004 — Require password when username is provided alone

- **Test Case ID**: `TC-UI-AUTH-004`
- **Requirement**: `REQ-AUTH-004`
- **Title**: Require password when username is provided alone
- **Objective**: Verify submitting username without password enforces required password validation.
- **Preconditions**: User is on the login page (`/`).
- **Test Data**: `credentials.validUser.username` and empty password `''`.
- **Execution Steps**:
  1. Navigate to `/`.
  2. Fill username only and click Login button.
- **Expected Results**:
  1. Error banner displays `Password is required`.
- **Test Type**: `Boundary`
- **Priority**: `P1`
- **Automation Status**: `Automated`
- **Related AC / Contract**: `REQ-AUTH-004`

### TC-UI-AUTH-005 — Recover from validation error and log in successfully

- **Test Case ID**: `TC-UI-AUTH-005`
- **Requirement**: `REQ-AUTH-005`
- **Title**: Recover from validation error and log in successfully
- **Objective**: Confirm user can correct invalid input and complete login without reloading.
- **Preconditions**: User is on the login page (`/`).
- **Test Data**: Invalid password followed by `credentials.validUser`.
- **Execution Steps**:
  1. Attempt login with invalid password and assert error appears.
  2. Re-enter valid credentials and click Login button.
- **Expected Results**:
  1. User is redirected to `/inventory\.html/` and product catalog title is visible.
- **Test Type**: `Positive`
- **Priority**: `P2`
- **Automation Status**: `Automated`
- **Related AC / Contract**: `REQ-AUTH-005`
