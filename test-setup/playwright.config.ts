import { defineConfig } from '@playwright/test';

/**
 * Isolated Playwright configuration for framework/setup verification tests.
 * Intentionally separated from the root playwright.config.ts (testDir: './tests')
 * so these checks never execute as part of CI/CD smoke or regression pipelines.
 *
 * Run locally with: npm run test:setup
 */
export default defineConfig({
  testDir: '.',
  fullyParallel: true,
  retries: 0,
  reporter: [['list']],
  use: {
    trace: 'off',
    screenshot: 'off',
    video: 'off',
  },
});
