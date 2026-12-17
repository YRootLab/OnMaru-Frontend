import { startServerAndCreateNextHandler } from '@as-integrations/next';
import { getApolloServer } from '@/lib/graphql/server';
import { NextRequest } from 'next/server';

const handler = startServerAndCreateNextHandler<NextRequest>(getApolloServer(), {
  context: async (req) => ({ req }),
});

export { handler as GET, handler as POST };
