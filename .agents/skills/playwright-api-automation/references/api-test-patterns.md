# Playwright API Test Patterns

## 1. Domain API Client Pattern (`api/<domain>Client.ts`)

```typescript
import { APIRequestContext, APIResponse } from '@playwright/test';
import { BaseApiClient } from './BaseApiClient';

export interface CustomerPayload {
  email: string;
  firstName: string;
  lastName: string;
}

export class CustomersApiClient extends BaseApiClient {
  constructor(request: APIRequestContext, baseUrl?: string, authToken?: string) {
    super(request, baseUrl, authToken);
  }

  async createCustomer(payload: Partial<CustomerPayload>, options?: { unauthenticated?: boolean }): Promise<APIResponse> {
    return this.post('/api/v1/customers', {
      data: payload,
      skipAuth: options?.unauthenticated,
    });
  }

  async deleteCustomer(id: string): Promise<APIResponse> {
    return this.delete(`/api/v1/customers/${encodeURIComponent(id)}`);
  }
}
```

## 2. Schema Validation Pattern

```typescript
import { assertMatchesSchema, FieldSchema } from '../../../api/schemaValidator';

const customerSchema: FieldSchema = {
  id: { type: 'string', required: true, nonEmpty: true },
  email: { type: 'string', required: true, pattern: /^[^@\s]+@[^@\s]+\.[^@\s]+$/ },
  firstName: { type: 'string', required: true, nonEmpty: true },
  lastName: { type: 'string', required: true, nonEmpty: true },
};

const body = await response.json();
assertMatchesSchema(body, customerSchema, 'CustomerResponse');
```

## 3. Cleanup & Isolation Pattern

```typescript
const createdIds: string[] = [];

test.afterEach(async ({ request }) => {
  const client = new CustomersApiClient(request);
  while (createdIds.length > 0) {
    const id = createdIds.pop();
    if (id) await client.deleteCustomer(id);
  }
});
```

## 4. Safe Negative/Auth Coverage
- Missing required field → expect `400` or `422` + error field referencing missing key.
- Invalid email / boundary string length → expect `400` or `422`.
- Duplicate unique key (e.g., email) → create once, repeat, expect `409`.
- Missing/invalid bearer token → `skipAuth: true` or invalid token override, expect `401`.
- Never assert only `expect(response.ok()).toBe(false)`; assert exact contract status & error shape.
