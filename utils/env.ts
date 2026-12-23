import dotenv from 'dotenv';

dotenv.config();

const parsePositiveInt = (value: string | undefined, fallback: number): number => {
  if (!value) return fallback;
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
};

export interface EnvConfig {
  readonly BASE_URL: string;
  readonly API_BASE_URL: string;
  readonly TEST_USERNAME: string;
  readonly TEST_PASSWORD: string;
  readonly API_TOKEN: string;
  readonly API_AUTH_HEADER: string;
  readonly TEST_TIMEOUT: number;
  readonly EXPECT_TIMEOUT: number;
  readonly IS_CI: boolean;
}

export const ENV: EnvConfig = {
  BASE_URL: process.env.BASE_URL || 'https://www.saucedemo.com',
  API_BASE_URL: (process.env.API_BASE_URL || '').trim().replace(/\/+$/, ''),
  TEST_USERNAME: process.env.TEST_USERNAME || 'standard_user',
  TEST_PASSWORD: process.env.TEST_PASSWORD || 'secret_sauce',
  API_TOKEN: (process.env.API_TOKEN || '').trim(),
  API_AUTH_HEADER: (process.env.API_AUTH_HEADER || 'Authorization').trim(),
  TEST_TIMEOUT: parsePositiveInt(process.env.TEST_TIMEOUT, 30000),
  EXPECT_TIMEOUT: parsePositiveInt(process.env.EXPECT_TIMEOUT, 5000),
  IS_CI: Boolean(process.env.CI),
};

/**
 * Redacts sensitive header/object keys before printing diagnostic logs.
 */
export function redactSecrets(input: Record<string, unknown>): Record<string, unknown> {
  const sensitivePattern = /(authorization|token|password|secret|cookie|api[-_]?key)/i;
  const sanitized: Record<string, unknown> = {};

  for (const [key, value] of Object.entries(input)) {
    if (sensitivePattern.test(key)) {
      sanitized[key] = value ? '[REDACTED]' : '';
    } else {
      sanitized[key] = value;
    }
  }

  return sanitized;
}
