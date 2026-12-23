import { test as baseTest, expect } from '@playwright/test';
import { BaseApiClient } from '../../api/BaseApiClient';

export type ApiTestFixtures = {
  apiClient: BaseApiClient;
};

/**
 * Lightweight Playwright fixture for pure API tests (launches no browsers).
 */
export const test = baseTest.extend<ApiTestFixtures>({
  apiClient: async ({ request }, use) => {
    const client = new BaseApiClient(request);
    await use(client);
  },
});

export { expect };
