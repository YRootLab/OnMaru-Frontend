'use client';

import { stampAccount } from '../stampAccount';
import { stampCatalog } from '../stampCatalog';
import { useCallback, useEffect } from 'react';
import type { StampBookResponse, StampCatalogResponse } from '../domain/models';
import { useStampStore } from './useStampStore';

stampAccount.onChange(() => useStampStore.getState().clearPrivateState());
const loadingBooks = new WeakMap<AbortSignal, Promise<StampBookResponse | null>>();
let bookRequest = 0;

interface UseStampSessionOptions {
  authLoading: boolean;
  loggedIn: boolean;
  accountId?: string | null;
  initialCatalog?: StampCatalogResponse | null;
}

export function useStampSession({
  authLoading,
  loggedIn,
  accountId = null,
  initialCatalog = null,
}: UseStampSessionOptions) {
  const catalog = useStampStore((state) => state.catalog);
  const book = useStampStore((state) => state.book);
  const catalogLoading = useStampStore((state) => state.catalogLoading);
  const bookLoading = useStampStore((state) => state.bookLoading);
  const catalogError = useStampStore((state) => state.catalogError);
  const bookError = useStampStore((state) => state.bookError);

  const refreshCatalog = useCallback(async () => {
    useStampStore.getState().setCatalogLoading(true);
    try {
      const nextCatalog = await stampCatalog.load();
      useStampStore.getState().setCatalog(nextCatalog);
      return nextCatalog;
    } catch (error) {
      useStampStore.getState().setCatalogError(error);
      throw error;
    } finally {
      useStampStore.getState().setCatalogLoading(false);
    }
  }, []);

  const refreshBook = useCallback(async () => {
    const signal = stampAccount.session(accountId);
    if (!signal) return null;
    const requestVersion = ++bookRequest;
    useStampStore.getState().setBookLoading(true);
    try {
      const nextBook = await stampAccount.loadBook(signal);
      signal.throwIfAborted();
      if (requestVersion === bookRequest) useStampStore.getState().setBook(nextBook);
      return nextBook;
    } catch (error) {
      if (!signal.aborted && requestVersion === bookRequest) useStampStore.getState().setBookError(error);
      throw error;
    } finally {
      if (!signal.aborted && requestVersion === bookRequest) useStampStore.getState().setBookLoading(false);
    }
  }, [accountId]);

  useEffect(() => {
    if (initialCatalog) useStampStore.getState().setCatalog(initialCatalog);
  }, [initialCatalog]);

  useEffect(() => {
    if (!initialCatalog && !useStampStore.getState().catalog) {
      void refreshCatalog().catch(() => undefined);
    }
  }, [initialCatalog, refreshCatalog]);

  useEffect(() => {
    const signal = stampAccount.session(accountId);
    if (authLoading || !loggedIn || !signal || useStampStore.getState().book || loadingBooks.has(signal)) return;
    const pending = refreshBook().finally(() => loadingBooks.delete(signal));
    loadingBooks.set(signal, pending);
    void pending.catch(() => undefined);
  }, [accountId, authLoading, loggedIn, refreshBook]);

  return {
    catalog,
    book,
    catalogLoading,
    bookLoading,
    catalogError,
    bookError,
    refreshCatalog,
    refreshBook,
  };
}
