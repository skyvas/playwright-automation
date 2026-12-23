import { APIRequestContext, APIResponse } from '@playwright/test';
import { ENV, redactSecrets } from '../utils/env';

export interface ApiRequestOptions {
  headers?: Record<string, string>;
  params?: Record<string, string | number | boolean>;
  data?: unknown;
  skipAuth?: boolean;
  authTokenOverride?: string;
  timeout?: number;
}

/**
 * Reusable wrapper around Playwright's APIRequestContext.
 * Centralizes base URL resolution, auth headers, and secret-safe error context.
 */
export class BaseApiClient {
  protected readonly request: APIRequestContext;
  protected readonly baseUrl: string;
  protected readonly authToken: string;
  protected readonly authHeader: string;

  constructor(
    request: APIRequestContext,
    baseUrl: string = ENV.API_BASE_URL,
    authToken: string = ENV.API_TOKEN,
    authHeader: string = ENV.API_AUTH_HEADER
  ) {
    this.request = request;
    this.baseUrl = baseUrl.replace(/\/+$/, '');
    this.authToken = authToken;
    this.authHeader = authHeader;
  }

  protected resolveUrl(endpoint: string): string {
    if (/^https?:\/\//i.test(endpoint)) {
      return endpoint;
    }
    const normalizedPath = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
    return this.baseUrl ? `${this.baseUrl}${normalizedPath}` : normalizedPath;
  }

  protected buildHeaders(options: ApiRequestOptions = {}): Record<string, string> {
    const headers: Record<string, string> = {
      Accept: 'application/json',
      ...(options.headers || {}),
    };

    if (options.data !== undefined && !headers['Content-Type']) {
      headers['Content-Type'] = 'application/json';
    }

    if (!options.skipAuth) {
      const token = options.authTokenOverride ?? this.authToken;
      if (token && !headers[this.authHeader]) {
        headers[this.authHeader] =
          this.authHeader.toLowerCase() === 'authorization' && !token.includes(' ')
            ? `Bearer ${token}`
            : token;
      }
    }

    return headers;
  }

  async get(endpoint: string, options: ApiRequestOptions = {}): Promise<APIResponse> {
    return this.request.get(this.resolveUrl(endpoint), {
      headers: this.buildHeaders(options),
      params: options.params,
      timeout: options.timeout,
    });
  }

  async post(endpoint: string, options: ApiRequestOptions = {}): Promise<APIResponse> {
    return this.request.post(this.resolveUrl(endpoint), {
      headers: this.buildHeaders(options),
      params: options.params,
      data: options.data,
      timeout: options.timeout,
    });
  }

  async put(endpoint: string, options: ApiRequestOptions = {}): Promise<APIResponse> {
    return this.request.put(this.resolveUrl(endpoint), {
      headers: this.buildHeaders(options),
      params: options.params,
      data: options.data,
      timeout: options.timeout,
    });
  }

  async patch(endpoint: string, options: ApiRequestOptions = {}): Promise<APIResponse> {
    return this.request.patch(this.resolveUrl(endpoint), {
      headers: this.buildHeaders(options),
      params: options.params,
      data: options.data,
      timeout: options.timeout,
    });
  }

  async delete(endpoint: string, options: ApiRequestOptions = {}): Promise<APIResponse> {
    return this.request.delete(this.resolveUrl(endpoint), {
      headers: this.buildHeaders(options),
      params: options.params,
      timeout: options.timeout,
    });
  }

  /**
   * Formats secret-safe diagnostic details for assertions or logs.
   */
  formatDiagnostics(method: string, endpoint: string, headers: Record<string, string>, status: number): string {
    return JSON.stringify({
      method,
      url: this.resolveUrl(endpoint),
      status,
      headers: redactSecrets(headers),
    });
  }
}
