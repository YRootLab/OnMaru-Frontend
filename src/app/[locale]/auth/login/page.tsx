'use client';

import { useEffect, useState } from 'react';
import { Link, useRouter } from '@/i18n/navigation';
import { useAuth } from '@/features/auth';
import s from './Login.module.css';

const views = [
  { image: '1-harmony', label: '산자락에 내려앉은 가을' },
  { image: '5-maru', label: '마루에 머문 오후의 빛' },
  { image: '4-curves', label: '하늘과 맞닿은 처마 끝' },
];

export default function LoginPage() {
  const router = useRouter();
  const { loginWithKakao, completeMockKakaoLogin } = useAuth();
  const [index, setIndex] = useState(0);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const view = views[index];

  useEffect(() => {
    const reset = () => setBusy(false);
    window.addEventListener('pageshow', reset);
    return () => window.removeEventListener('pageshow', reset);
  }, []);

  function start() {
    if (busy) return;
    setBusy(true);
    setFailed(false);
    try {
      loginWithKakao();
    } catch {
      setBusy(false);
      setFailed(true);
    }
  }

  return (
    <section className={s.page} aria-labelledby="welcome">
      <div className={s.spread}>
        <div className={s.scene}>
          <div className={s.photo}>
            <img key={view.image} src={`/images/about/${view.image}.jpg`} alt={view.label} fetchPriority="high" />
            <div className={s.caption}>
              <span aria-live="polite">
                0{index + 1}　{view.label}
              </span>
              <button type="button" aria-label="다음 한옥 풍경" onClick={() => setIndex((index + 1) % views.length)}>
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  aria-hidden="true"
                >
                  <path d="M3 12h17m-7-7 7 7-7 7" />
                </svg>
              </button>
            </div>
          </div>
          <img className={s.oni} src="/images/journey/oni-holding.webp" alt="등불을 든 온이" />
        </div>
        <div className={s.entry}>
          <svg className={s.logo} viewBox="0 0 80 44" fill="none" aria-hidden="true">
            <circle cx="59" cy="10" r="7" fill="#ff893c" />
            <path
              d="M3 33Q26 29 39 9Q54 30 76 33M16 41Q30 38 37 31"
              stroke="currentColor"
              strokeLinecap="round"
              strokeWidth="3.4"
            />
          </svg>
          <h1 id="welcome">
            온마루에 <br />
            어서 오세요
          </h1>
          <p>
            다시 가고 싶은 한옥과 오래 듣고 싶은 소리,
            <br />내 여정에 차곡차곡 담아 보세요.
          </p>
          <button className={s.kakao} type="button" onClick={start} disabled={busy}>
            <KakaoBubbleIcon />
            {busy ? '카카오로 이동 중…' : '카카오로 시작하기'}
          </button>
          {failed && <p role="alert">로그인을 시작하지 못했어요. 다시 시도해 주세요.</p>}
          <Link href="/" className={s.home}>
            로그인 없이 둘러보기
          </Link>
          {process.env.NODE_ENV !== 'production' && (
            <button
              className={s.dev}
              type="button"
              disabled={busy}
              onClick={() => {
                completeMockKakaoLogin();
                router.push('/mypage');
              }}
            >
              개발용 빠른 로그인
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

function KakaoBubbleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
      <path
        d="M9 1.5C4.58 1.5 1 4.28 1 7.71c0 2.19 1.47 4.12 3.68 5.23-.16.6-.6 2.2-.69 2.54-.11.42.15.42.32.3.13-.09 2.1-1.43 2.96-2.02.55.08 1.12.12 1.73.12 4.42 0 8-2.78 8-6.17S13.42 1.5 9 1.5Z"
        fill="#191919"
      />
    </svg>
  );
}
