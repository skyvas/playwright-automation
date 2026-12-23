import { test, expect } from '../../fixtures/baseTest';
import { credentials } from '../../../utils/testData';
import { annotateTest } from '../../helpers/traceability';
import { buildCredentialCase } from '../../test-data/factories';

const SOURCE_DOC = 'test-cases/ui/authentication/login-validation.md';
const INVALID_CREDENTIALS_MESSAGE =
  'Username and password do not match any user in this service';

test.describe('Authentication Credential Validation @ui @regression', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
  });

  test('should display error message for valid username with invalid password', async ({
    loginPage,
    page,
  }, testInfo) => {
    annotateTest(testInfo, {
      reqId: 'REQ-AUTH-003',
      tcIds: ['TC-UI-AUTH-001'],
      layer: 'ui',
      priority: 'P1',
      source: SOURCE_DOC,
    });

    const badPassCase = buildCredentialCase(
      credentials.validUser.username,
      'invalid_pass_check'
    );

    await loginPage.login(badPassCase.username, badPassCase.password);
    await expect(page).toHaveURL(/\/$/);
    await expect(loginPage.errorMessage).toBeVisible();
    await expect(loginPage.errorMessage).toContainText(INVALID_CREDENTIALS_MESSAGE);
  });

  test('should display error message for unknown username', async ({
    loginPage,
    page,
  }, testInfo) => {
    annotateTest(testInfo, {
      reqId: 'REQ-AUTH-003',
      tcIds: ['TC-UI-AUTH-002'],
      layer: 'ui',
      priority: 'P1',
      source: SOURCE_DOC,
    });

    await loginPage.login(credentials.invalidUser.username, credentials.invalidUser.password);
    await expect(page).toHaveURL(/\/$/);
    await expect(loginPage.errorMessage).toBeVisible();
    await expect(loginPage.errorMessage).toContainText(INVALID_CREDENTIALS_MESSAGE);
  });

  test('should require username when submitting an empty login form', async ({
    loginPage,
  }, testInfo) => {
    annotateTest(testInfo, {
      reqId: 'REQ-AUTH-004',
      tcIds: ['TC-UI-AUTH-003'],
      layer: 'ui',
      priority: 'P1',
      source: SOURCE_DOC,
    });

    await loginPage.loginButton.click();
    await expect(loginPage.errorMessage).toBeVisible();
    await expect(loginPage.errorMessage).toContainText('Username is required');
  });

  test('should require password when username is provided alone', async ({
    loginPage,
  }, testInfo) => {
    annotateTest(testInfo, {
      reqId: 'REQ-AUTH-004',
      tcIds: ['TC-UI-AUTH-004'],
      layer: 'ui',
      priority: 'P1',
      source: SOURCE_DOC,
    });

    await loginPage.usernameInput.fill(credentials.validUser.username);
    await loginPage.loginButton.click();
    await expect(loginPage.errorMessage).toBeVisible();
    await expect(loginPage.errorMessage).toContainText('Password is required');
  });

  test('should recover from an invalid login error and authenticate successfully', async ({
    loginPage,
    inventoryPage,
    page,
  }, testInfo) => {
    annotateTest(testInfo, {
      reqId: 'REQ-AUTH-005',
      tcIds: ['TC-UI-AUTH-005'],
      layer: 'ui',
      priority: 'P2',
      source: SOURCE_DOC,
    });

    await test.step('Trigger invalid login error', async () => {
      await loginPage.login(credentials.invalidUser.username, credentials.invalidUser.password);
      await expect(loginPage.errorMessage).toBeVisible();
      await expect(loginPage.errorMessage).toContainText(INVALID_CREDENTIALS_MESSAGE);
    });

    await test.step('Retry with valid credentials and verify catalog loads', async () => {
      await loginPage.login(credentials.validUser.username, credentials.validUser.password);
      await expect(page).toHaveURL(/inventory\.html/);
      await expect(inventoryPage.pageTitle).toHaveText('Products');
    });
  });
});
