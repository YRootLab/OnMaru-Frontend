import { ApolloServer } from '@apollo/server';
import { typeDefs } from './schema';
import { resolvers } from './resolvers';

let server: ApolloServer | null = null;

export function getApolloServer(): ApolloServer {
  if (!server) {
    server = new ApolloServer({ typeDefs, resolvers });
  }
  return server;
}
