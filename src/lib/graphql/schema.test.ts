import { buildSchema, validate } from 'graphql';
import { describe, expect, it } from 'vitest';
import { typeDefs } from './schema';
import { GET_DISCOVERY_PLACE, GET_DISCOVERY_PLACES, GET_HANOK, GET_HANOKS, GET_WORK, GET_WORKS } from './queries';

describe('GraphQL client contracts', () => {
  const schema = buildSchema(typeDefs);

  it.each([
    ['hanok', GET_HANOK],
    ['hanoks', GET_HANOKS],
    ['discovery place', GET_DISCOVERY_PLACE],
    ['discovery places', GET_DISCOVERY_PLACES],
    ['work detail', GET_WORK],
    ['works', GET_WORKS],
  ])('validates the %s query against the server schema', (_name, query) => {
    expect(validate(schema, query)).toEqual([]);
  });
});
