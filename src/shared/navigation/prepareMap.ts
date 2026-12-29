import { KAKAO_SDK_SRC } from '@/features/map/infrastructure/kakaoSdk';

// Fetch only static map resources on intent. SDK execution stays on the map page.
export function prepareMap() {
  if (document.querySelector('link[data-map-origin]')) return;
  const sdk = document.createElement('link');
  sdk.rel = 'preload';
  sdk.as = 'script';
  sdk.href = KAKAO_SDK_SRC;
  sdk.dataset.mapOrigin = 'true';
  sdk.onerror = () => sdk.remove();
  document.head.append(sdk);
  void import('@/features/map/MapPage').catch(() => sdk.remove());
}
