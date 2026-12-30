'use client';
import { useMemo, type ReactNode } from 'react';
import { useLocale } from 'next-intl';
import { ApolloProvider } from '@apollo/client/react';
import { createApolloClient } from './client';

/** Each language gets its own normalized cache and explicit BFF language header. */
export function ApolloLocaleProvider({children}: {children:ReactNode}) {
  const locale=useLocale();
  const client=useMemo(()=>createApolloClient(locale),[locale]);
  return <ApolloProvider client={client}>{children}</ApolloProvider>;
}

