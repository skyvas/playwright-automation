import { APIRequestContext, APIResponse } from '@playwright/test';
import { BaseApiClient } from './BaseApiClient';
import { FieldSchema } from './schemaValidator';

export interface CustomerPayload {
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
}

export interface CustomerResponse extends CustomerPayload {
  id: string;
  createdAt?: string;
}

export const customerResponseSchema: FieldSchema = {
  id: { type: 'string', required: true, nonEmpty: true },
  email: { type: 'string', required: true, pattern: /^[^@\s]+@[^@\s]+\.[^@\s]+$/ },
  firstName: { type: 'string', required: true, nonEmpty: true },
  lastName: { type: 'string', required: true, nonEmpty: true },
};

/**
 * Reusable client for Customer API operations.
 * Adjust endpoint paths once the target service's OpenAPI contract is configured.
 */
export class CustomersApiClient extends BaseApiClient {
  private readonly basePath = '/api/v1/customers';

  constructor(request: APIRequestContext, baseUrl?: string, authToken?: string) {
    super(request, baseUrl, authToken);
  }

  async createCustomer(
    payload: Partial<CustomerPayload>,
    options?: { skipAuth?: boolean; authTokenOverride?: string }
  ): Promise<APIResponse> {
    return this.post(this.basePath, {
      data: payload,
      skipAuth: options?.skipAuth,
      authTokenOverride: options?.authTokenOverride,
    });
  }

  async getCustomer(id: string): Promise<APIResponse> {
    return this.get(`${this.basePath}/${encodeURIComponent(id)}`);
  }

  async deleteCustomer(id: string): Promise<APIResponse> {
    return this.delete(`${this.basePath}/${encodeURIComponent(id)}`);
  }
}
