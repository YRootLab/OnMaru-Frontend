// Safe to import from UI code without initializing the HTTP client.
export {
  classifyApiError,
  getApiErrorDetails,
  getApiErrorMessage,
  isRecord,
  isOnmaruApiError,
  normalizeApiError,
  type ApiErrorClassification,
  type ApiErrorCode,
  type OnmaruApiError,
} from '@/lib/api/errors';
