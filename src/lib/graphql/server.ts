import { ApolloServer } from '@apollo/server';
import { typeDefs } from './schema';
import { resolvers } from './resolvers';
import { maxFieldCountRule } from './queryLimits';

let server: ApolloServer | null = null;

export function getApolloServer(): ApolloServer {
  if (!server) {
    server = new ApolloServer({ typeDefs, resolvers, validationRules: [maxFieldCountRule(100)] });
  }
  return server;
}
