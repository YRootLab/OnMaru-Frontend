import { ApolloClient, InMemoryCache, HttpLink } from '@apollo/client';

const isBrowser = typeof window !== 'undefined';

const uri = isBrowser
  ? '/api/graphql'
  : `${process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'}/api/graphql`;

export function createApolloClient(locale = 'ko') { return new ApolloClient({
  link: new HttpLink({ uri, headers: {'Accept-Language': locale} }),
  cache: new InMemoryCache(),
  ssrMode: !isBrowser,
}); }
