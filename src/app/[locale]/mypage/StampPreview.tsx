import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import styled from '@emotion/styled';
import { Link } from '@/i18n/navigation';
import { readStampBook, type StampBookResponse } from '@/features/stamp/public/activity';
import { compactStampName, getStampArtwork } from '@/features/stamp/public/artwork';

const Album = styled.section`
  padding: 18px 20px;
  border-block: 1px solid #99846738;
  background: linear-gradient(105deg, #f3d69d1c, transparent);
  color: var(--color-text-primary);
  font-size: 13px;
  a {
    display: flex;
    align-items: center;
    justify-content: space-between;
    color: inherit;
    text-decoration: none;
    min-height: 44px;
  }
  strong {
    font-size: 17px;
  }
  ol {
    list-style: none;
    display: flex;
    padding: 0;
    margin: 8px 0 18px;
    gap: 8px;
  }
  li {
    flex: 1;
    max-width: 33%;
    text-align: center;
    font-weight: 600;
  }
  img {
    display: block;
    margin: 0 auto 5px;
    width: min(100%, 72px);
    aspect-ratio: 1;
    object-fit: contain;
  }
  @media (prefers-reduced-motion: no-preference) {
    img {
      transition: transform 0.3s ease;
    }
    li:hover img {
      transform: rotate(-6deg) scale(1.08);
    }
  }
  small {
    display: flex;
    justify-content: space-between;
    font-size: 12px;
    color: var(--color-text-secondary);
  }
  progress {
    width: 100%;
    height: 5px;
    display: block;
    margin-top: 9px;
    border: none;
    appearance: none;
    background: #92836326;
    border-radius: 8px;
    overflow: hidden;
  }
  progress::-webkit-progress-bar {
    background: transparent;
  }
  progress::-webkit-progress-value {
    background: #ff893c;
  }
  progress::-moz-progress-bar {
    background: #ff893c;
  }
  button {
    background: none;
    border: 0;
    text-decoration: underline;
    color: inherit;
    cursor: pointer;
    min-height: 44px;
  }
`;

function useBook() {
  const [book, setBook] = useState<StampBookResponse>();
  const [failed, setFailed] = useState(false);
  const [attempt, retry] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    readStampBook(signal)
      .then((data) => {
        if (!signal.aborted) setBook(data);
      })
      .catch(() => {
        if (!signal.aborted) setFailed(true);
      });
    return () => controller.abort();
  }, [attempt]);
  return { book, failed, retry, setFailed };
}

const StampContext = createContext<ReturnType<typeof useBook> | null>(null);
export function StampProvider({ children }: { children: ReactNode }) {
  return <StampContext.Provider value={useBook()}>{children}</StampContext.Provider>;
}
export function useProfileStamps() {
  const state = useContext(StampContext);
  if (!state) throw Error('Missing stamp provider');
  return state;
}

export function StampPreview() {
  const { book, failed, retry, setFailed } = useProfileStamps();
  const recent = book?.stamps
    .filter((s) => s.collected)
    .sort((a, b) => (Date.parse(b.collectedAt || '') || 0) - (Date.parse(a.collectedAt || '') || 0))
    .slice(0, 3);
  const { collectedCount = 0, totalCount = 0 } = book?.summary ?? {};
  return (
    <Album aria-label="나의 수결첩">
      <Link href="/stamps">
        <strong>나의 수결첩</strong>
        <span>전체 보기 →</span>
      </Link>
      {failed ? (
        <div role="alert" style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <img src="/images/journey/oni-search-cutout.webp" alt="" style={{ width: 42, height: 'auto', margin: 0 }} />
          <div>
            온이가 도장을 찾지 못했어요.
            <br />{' '}
            <button
              type="button"
              onClick={() => {
                setFailed(false);
                retry((n) => n + 1);
              }}
            >
              도장 다시 불러오기
            </button>
          </div>
        </div>
      ) : !book ? (
        <p role="status">도장을 불러오고 있어요.</p>
      ) : (
        <>
          {recent?.length ? (
            <ol aria-label="최근에 모은 도장">
              {recent.map((s) => {
                const src = getStampArtwork(s.code, true);
                return (
                  <li key={s.code} title={s.name}>
                    {src ? <img src={src} alt={s.name} /> : s.sealText}
                    {compactStampName(s.code, s.name)}
                  </li>
                );
              })}
            </ol>
          ) : (
            <p>한옥을 방문하고 첫 도장을 찍어 보세요.</p>
          )}
          {totalCount > 0 && (
            <>
              <small>
                <span>
                  도장 {collectedCount} / {totalCount}개
                </span>
                <b>{Math.round((100 * collectedCount) / totalCount)}%</b>
              </small>
              <progress aria-label="도장 수집률" value={collectedCount} max={totalCount} />
            </>
          )}
        </>
      )}
    </Album>
  );
}
