import { APIResponse, expect } from '@playwright/test';
import { assertMatchesSchema, FieldSchema } from '../../api/schemaValidator';

/**
 * Validates HTTP status, JSON content-type, schema, and returns typed parsed JSON.
 */
export async function expectJsonResponse<T = Record<string, unknown>>(
  response: APIResponse,
  expectedStatus: number | number[],
  schema?: FieldSchema,
  schemaName: string = 'ResponsePayload'
): Promise<T> {
  const allowedStatuses = Array.isArray(expectedStatus) ? expectedStatus : [expectedStatus];
  const actualStatus = response.status();

  expect(
    allowedStatuses,
    `Expected HTTP status in [${allowedStatuses.join(', ')}], received ${actualStatus} from ${response.url()}`
  ).toContain(actualStatus);

  const contentType = response.headers()['content-type'] || '';
  expect(
    contentType.toLowerCase(),
    `Expected application/json content-type, received "${contentType}"`
  ).toContain('application/json');

  const body = (await response.json()) as T;

  if (schema) {
    assertMatchesSchema(body, schema, schemaName);
  }

  return body;
}

/**
 * Ensures error responses expose a meaningful message and do not leak stack traces.
 */
export function expectSafeErrorBody(body: Record<string, unknown>, context: string = 'ErrorResponse'): void {
  const serialized = JSON.stringify(body);
  expect(
    body.message ?? body.error ?? body.errors ?? body.detail,
    `${context}: expected error payload to include message, error, errors, or detail`
  ).toBeTruthy();

  expect(serialized, `${context}: must not leak internal stack traces`).not.toMatch(/at\s+\S+\s+\(.*:\d+:\d+\)/);
}
