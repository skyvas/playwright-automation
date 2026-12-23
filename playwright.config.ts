import { defineConfig, devices } from '@playwright/test';
import { ENV } from './utils/env';

const reporters = ENV.IS_CI
  ? [
      ['github'] as const,
      ['html', { open: 'never' }] as const,
      ['json', { outputFile: 'test-results/report.json' }] as const,
      ['list'] as const,
    ]
  : [
      ['html', { open: 'never' }] as const,
      ['json', { outputFile: 'test-results/report.json' }] as const,
      ['list'] as const,
    ];

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: ENV.IS_CI,
  retries: ENV.IS_CI ? 2 : 0,
  workers: ENV.IS_CI ? 1 : undefined,
  reporter: [...reporters],
  timeout: ENV.TEST_TIMEOUT,
  expect: {
    timeout: ENV.EXPECT_TIMEOUT,
  },
  use: {
    baseURL: ENV.BASE_URL,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects: [
    {
      name: 'API',
      testMatch: /tests\/api\/.*\.spec\.ts/,
      use: {
        baseURL: ENV.API_BASE_URL || undefined,
        trace: 'off',
        screenshot: 'off',
        video: 'off',
      },
    },
    {
      name: 'Chromium',
      testIgnore: /tests\/api\/.*\.spec\.ts/,
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'Firefox',
      testIgnore: /tests\/api\/.*\.spec\.ts/,
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'WebKit',
      testIgnore: /tests\/api\/.*\.spec\.ts/,
      use: { ...devices['Desktop Safari'] },
    },
  ],
});
