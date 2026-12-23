import crypto from 'crypto';

export interface CustomerFactoryInput {
  email: string;
  firstName: string;
  lastName: string;
  phone: string;
}

/**
 * Generates collision-free unique suffix suitable for parallel Playwright workers.
 */
export function uniqueSuffix(prefix: string = 'qa'): string {
  const rand = crypto.randomBytes(3).toString('hex');
  return `${prefix}-${Date.now()}-${rand}`;
}

/**
 * Builds an isolated, synthetic customer record with safe `.example.test` domain.
 */
export function buildCustomer(overrides: Partial<CustomerFactoryInput> = {}): CustomerFactoryInput {
  const suffix = uniqueSuffix('cust');
  return {
    email: `${suffix}@example.test`,
    firstName: 'Test',
    lastName: `Customer-${suffix.slice(-6)}`,
    phone: '+1-555-0100',
    ...overrides,
  };
}

/**
 * Builds a copy of a customer payload with specified fields omitted (for required-field API tests).
 */
export function omitFields<T extends Record<string, unknown>>(obj: T, keys: (keyof T)[]): Partial<T> {
  const clone: Record<string, unknown> = { ...obj };
  for (const key of keys) {
    delete clone[key as string];
  }
  return clone as Partial<T>;
}

/**
 * Builds credential test cases cleanly without hardcoding secrets in test files.
 */
export function buildCredentialCase(username: string, password: string): { username: string; password: string } {
  return { username, password };
}
