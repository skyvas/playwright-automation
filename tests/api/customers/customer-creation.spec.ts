import { test, expect } from '../../fixtures/apiTest';
import {
  CustomersApiClient,
  CustomerResponse,
  customerResponseSchema,
} from '../../../api/customersClient';
import { ENV } from '../../../utils/env';
import { expectJsonResponse, expectSafeErrorBody } from '../../helpers/assertions';
import { annotateTest } from '../../helpers/traceability';
import { buildCustomer, omitFields } from '../../test-data/factories';

const SOURCE_DOC = 'test-cases/api/customers/customer-creation.md';

test.describe('Customer Creation API @api @regression', () => {
  test.skip(
    !ENV.API_BASE_URL,
    'Requires API_BASE_URL in .env to execute live Customer API contract tests.'
  );

  let createdCustomerIds: string[];

  test.beforeEach(() => {
    createdCustomerIds = [];
  });

  test.afterEach(async ({ request }) => {
    if (!ENV.API_BASE_URL || createdCustomerIds.length === 0) return;
    const client = new CustomersApiClient(request);
    for (const id of createdCustomerIds) {
      await client.deleteCustomer(id);
    }
  });

  test('should create a customer successfully with a valid payload @smoke', async ({
    request,
  }, testInfo) => {
    annotateTest(testInfo, {
      reqId: 'REQ-CUST-001',
      tcIds: ['TC-API-CUST-001'],
      layer: 'api',
      priority: 'P0',
      source: SOURCE_DOC,
    });

    const client = new CustomersApiClient(request);
    const payload = buildCustomer();
    const response = await client.createCustomer(payload);
    const body = await expectJsonResponse<CustomerResponse>(
      response,
      201,
      customerResponseSchema,
      'CreateCustomerResponse'
    );

    createdCustomerIds.push(body.id);
    expect(body.email).toBe(payload.email);
    expect(body.firstName).toBe(payload.firstName);
    expect(body.lastName).toBe(payload.lastName);
  });

  test('should reject customer creation when required email is missing', async ({
    request,
  }, testInfo) => {
    annotateTest(testInfo, {
      reqId: 'REQ-CUST-002',
      tcIds: ['TC-API-CUST-002'],
      layer: 'api',
      priority: 'P1',
      source: SOURCE_DOC,
    });

    const client = new CustomersApiClient(request);
    const payload = omitFields(
      buildCustomer() as unknown as Record<string, unknown>,
      ['email']
    );
    const response = await client.createCustomer(payload);
    const body = await expectJsonResponse<Record<string, unknown>>(response, [400, 422]);
    expectSafeErrorBody(body, 'MissingEmailError');
  });

  test('should reject customer creation with an invalid email format', async ({
    request,
  }, testInfo) => {
    annotateTest(testInfo, {
      reqId: 'REQ-CUST-003',
      tcIds: ['TC-API-CUST-003'],
      layer: 'api',
      priority: 'P1',
      source: SOURCE_DOC,
    });

    const client = new CustomersApiClient(request);
    const response = await client.createCustomer(buildCustomer({ email: 'not-an-email' }));
    const body = await expectJsonResponse<Record<string, unknown>>(response, [400, 422]);
    expectSafeErrorBody(body, 'InvalidEmailError');
  });

  test('should reject customer creation with a blank firstName', async ({
    request,
  }, testInfo) => {
    annotateTest(testInfo, {
      reqId: 'REQ-CUST-003',
      tcIds: ['TC-API-CUST-004'],
      layer: 'api',
      priority: 'P2',
      source: SOURCE_DOC,
    });

    const client = new CustomersApiClient(request);
    const response = await client.createCustomer(buildCustomer({ firstName: '   ' }));
    const body = await expectJsonResponse<Record<string, unknown>>(response, [400, 422]);
    expectSafeErrorBody(body, 'BlankFirstNameError');
  });

  test('should reject duplicate customer email with conflict status', async ({
    request,
  }, testInfo) => {
    annotateTest(testInfo, {
      reqId: 'REQ-CUST-004',
      tcIds: ['TC-API-CUST-005'],
      layer: 'api',
      priority: 'P1',
      source: SOURCE_DOC,
    });

    const client = new CustomersApiClient(request);
    const payload = buildCustomer();

    const firstResponse = await client.createCustomer(payload);
    const created = await expectJsonResponse<CustomerResponse>(
      firstResponse,
      201,
      customerResponseSchema,
      'CreateCustomerFirstResponse'
    );
    createdCustomerIds.push(created.id);

    const duplicateResponse = await client.createCustomer(payload);
    const errorBody = await expectJsonResponse<Record<string, unknown>>(duplicateResponse, 409);
    expectSafeErrorBody(errorBody, 'DuplicateCustomerError');
  });

  test('should reject unauthenticated customer creation requests @smoke', async ({
    request,
  }, testInfo) => {
    annotateTest(testInfo, {
      reqId: 'REQ-CUST-005',
      tcIds: ['TC-API-CUST-006'],
      layer: 'api',
      priority: 'P0',
      source: SOURCE_DOC,
    });

    const client = new CustomersApiClient(request);
    const response = await client.createCustomer(buildCustomer(), { skipAuth: true });
    const errorBody = await expectJsonResponse<Record<string, unknown>>(response, 401);
    expectSafeErrorBody(errorBody, 'UnauthorizedCustomerError');
  });
});
