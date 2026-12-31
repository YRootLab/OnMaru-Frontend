import { useLocale } from 'next-intl';

export default function Loading() {
  const locale = useLocale();
  return (
    <div
      role="status"
      aria-live="polite"
      style={{
        position: 'relative',
        width: '100%',
        minHeight: '100dvh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '8px',
        zIndex: 9999,
        pointerEvents: 'none',
        userSelect: 'none',
      }}
    >
      <img src="/images/character/oni_loading.webp" width={138} height={126} alt="" />
      {/* The body colour follows data-theme even before hydration. */}
      <span style={{ fontSize: '14px', fontWeight: 500, color: 'inherit' }}>{({ko:'페이지 로딩 중', en:'Loading page…', ja:'読み込み中…', zh:'正在加载…'} as Record<string,string>)[locale]}</span>
    </div>
  );
}
