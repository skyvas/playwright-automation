export type PrimitiveType = 'string' | 'number' | 'boolean' | 'object' | 'array';

export interface FieldRule {
  type: PrimitiveType;
  required?: boolean;
  nullable?: boolean;
  nonEmpty?: boolean;
  minLength?: number;
  maxLength?: number;
  pattern?: RegExp;
  enumValues?: readonly (string | number | boolean)[];
  itemsSchema?: FieldSchema;
  properties?: FieldSchema;
}

export type FieldSchema = Record<string, FieldRule>;

/**
 * Validates a parsed JSON object against a declarative field schema.
 * Throws a descriptive Error listing every schema mismatch found.
 */
export function validateSchema(
  payload: unknown,
  schema: FieldSchema,
  schemaName: string = 'ResponsePayload'
): string[] {
  const errors: string[] = [];

  if (typeof payload !== 'object' || payload === null || Array.isArray(payload)) {
    return [`${schemaName}: expected a JSON object, received ${payload === null ? 'null' : Array.isArray(payload) ? 'array' : typeof payload}`];
  }

  const record = payload as Record<string, unknown>;

  for (const [field, rule] of Object.entries(schema)) {
    const value = record[field];

    if (value === undefined) {
      if (rule.required) {
        errors.push(`${schemaName}.${field}: missing required field`);
      }
      continue;
    }

    if (value === null) {
      if (!rule.nullable) {
        errors.push(`${schemaName}.${field}: expected ${rule.type}, received null`);
      }
      continue;
    }

    const actualType = Array.isArray(value) ? 'array' : typeof value;
    if (actualType !== rule.type) {
      errors.push(`${schemaName}.${field}: expected ${rule.type}, received ${actualType}`);
      continue;
    }

    if (rule.type === 'string' && typeof value === 'string') {
      if (rule.nonEmpty && value.trim().length === 0) {
        errors.push(`${schemaName}.${field}: expected non-empty string`);
      }
      if (rule.minLength !== undefined && value.length < rule.minLength) {
        errors.push(`${schemaName}.${field}: length ${value.length} < minLength ${rule.minLength}`);
      }
      if (rule.maxLength !== undefined && value.length > rule.maxLength) {
        errors.push(`${schemaName}.${field}: length ${value.length} > maxLength ${rule.maxLength}`);
      }
      if (rule.pattern && !rule.pattern.test(value)) {
        errors.push(`${schemaName}.${field}: value "${value}" does not match ${rule.pattern}`);
      }
    }

    if (rule.enumValues && !rule.enumValues.includes(value as string | number | boolean)) {
      errors.push(`${schemaName}.${field}: value "${String(value)}" not in [${rule.enumValues.join(', ')}]`);
    }

    if (rule.type === 'object' && rule.properties) {
      errors.push(...validateSchema(value, rule.properties, `${schemaName}.${field}`));
    }

    if (rule.type === 'array' && rule.itemsSchema && Array.isArray(value)) {
      value.forEach((item, idx) => {
        errors.push(...validateSchema(item, rule.itemsSchema!, `${schemaName}.${field}[${idx}]`));
      });
    }
  }

  return errors;
}

export function assertMatchesSchema(
  payload: unknown,
  schema: FieldSchema,
  schemaName: string = 'ResponsePayload'
): void {
  const errors = validateSchema(payload, schema, schemaName);
  if (errors.length > 0) {
    throw new Error(`Schema validation failed for ${schemaName}:\n- ${errors.join('\n- ')}`);
  }
}
