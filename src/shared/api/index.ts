// Keep one client instance for authentication, CSRF recovery and retries.
export {
  USE_MOCK,
  getApiRootBaseUrl,
  getApiV1BaseUrl,
  apiRequest,
  apiGet,
  apiPost,
  apiPut,
  apiPatch,
  apiDelete,
  type ApiRequestOptions,
} from '@/lib/api/client';
export { shouldLoadNextPage, type CursorPage } from '@/lib/api/cursor';
export * from './errors';
