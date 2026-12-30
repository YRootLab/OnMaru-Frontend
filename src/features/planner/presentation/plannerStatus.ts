export function status(error: unknown) {
  const value = error as { status?: number; code?: string } | null;
  if (value?.status === 401) return '로그인 후 내 플랜을 확인해 주세요.';
  if (value?.status === 403) return '이 일정에 접근할 권한이 없어요.';
  if (value?.status === 410 || value?.status === 404) return '더 이상 열 수 없는 일정이에요.';
  if (value?.code === 'PLACE_CHANGED') return '장소 정보가 변경됐어요. 다시 검색해 주세요.';
  if (value?.status === 409) return '일정이 변경됐어요. 최신 일정을 확인하고 다시 미리 보세요.';
  if (value?.status === 429) return '요청이 많아요. 잠시 후 다시 시도해 주세요.';
  if (value?.status === 422 || value?.status === 400) return '방문 시각과 입력값을 확인해 주세요.';
  return '플래너에 연결하지 못했어요. 잠시 후 다시 시도해 주세요.';
}
