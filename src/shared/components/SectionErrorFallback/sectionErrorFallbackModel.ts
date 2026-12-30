import { getApiErrorDetails, isOnmaruApiError } from '@/shared/api/errors';

export interface ResolvedSectionErrorState {
  title: string;
  description: string;
  requestId: string | null;
  classification: string;
  isWaking: boolean;
  canRetry: boolean;
}

export function resolveSectionErrorState(
  error?: unknown,
  customTitle?: string,
  customDescription?: string,
  customRequestId?: string | null
): ResolvedSectionErrorState {
  const isApiError = isOnmaruApiError(error);
  // The legacy guard only checks status and code. Partial errors can reach this UI.
  const classification = isApiError && typeof error.classification === 'string'
    ? error.classification
    : 'UNKNOWN_ERROR';
  const defaultDetails = getApiErrorDetails(classification);
  const message = error && typeof error === 'object' && 'message' in error && typeof error.message === 'string'
    ? error.message
    : undefined;

  const title = customTitle || (isApiError ? defaultDetails.title : '데이터를 불러오는 중 문제가 발생했어요.');
  const description =
    customDescription ||
    (isApiError
      ? message || defaultDetails.description
      : message ?? '잠시 후 다시 시도해 주세요.');

  const requestId = customRequestId !== undefined
    ? customRequestId
    : isApiError && typeof error.requestId === 'string' ? error.requestId : null;
  const isWaking = classification === 'SERVER_WAKING';

  return {
    title,
    description,
    requestId,
    classification,
    isWaking,
    canRetry: !isWaking,
  };
}
