import { buildSchema, parse, specifiedRules, validate } from 'graphql';
import { describe, expect, it } from 'vitest';
import { maxFieldCountRule } from './queryLimits';

describe('GraphQL field count limit', () => {
  const schema = buildSchema('type Query { value: String }');

  it('rejects aliased fields beyond the configured operation budget', () => {
    const errors = validate(schema, parse('{ first: value second: value }'), [
      ...specifiedRules,
      maxFieldCountRule(1),
    ]);

    expect(errors).toHaveLength(1);
    expect(errors[0].extensions.code).toBe('QUERY_TOO_COMPLEX');
  });

  it('allows queries within the configured operation budget', () => {
    const errors = validate(schema, parse('{ value }'), [
      ...specifiedRules,
      maxFieldCountRule(1),
    ]);

    expect(errors).toHaveLength(0);
  });
});
