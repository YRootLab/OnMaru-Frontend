'use client';

import { useEffect, useState } from 'react';
import { Link, useRouter } from '@/i18n/navigation';
import { sanitizeInternalNextPath } from '@/features/auth/public/session';
import { providers, type LoginProvider, useAuth } from '@/features/auth';
import s from './Login.module.css';

import DayScene from './DayScene';

export default function LoginPage() {
  const router = useRouter();
  const { beginLogin, completeMockKakaoLogin } = useAuth();

  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const reset = () => setBusy(false);
    window.addEventListener('pageshow', reset);
    return () => window.removeEventListener('pageshow', reset);
  }, []);

  function start(provider: LoginProvider) {
    if (busy) return;
    setBusy(true);
    setFailed(false);
    try {
      beginLogin(provider);
    } catch {
      setBusy(false);
      setFailed(true);
    }
  }

  return (
    <section className={s.page} aria-labelledby="welcome">
      <div className={s.spread}>
        <DayScene />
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
          <button className={s.kakao} type="button" onClick={() => start('kakao')} disabled={busy}>
            <KakaoBubbleIcon />
            카카오로 시작하기
          </button>
          {providers.filter((item) => item.enabled).map(({ id, label }) => (
            <button key={id} className={s[id]} type="button" onClick={() => start(id)} disabled={busy}>
              {label}
            </button>
          ))}
          {failed && <p role="alert">로그인을 시작하지 못했어요. 다시 시도해 주세요.</p>}
          <Link href="/" className={s.home}>
            로그인 없이 둘러보기
          </Link>
          {process.env.NODE_ENV === 'development' && (
            <button
              className={s.dev}
              type="button"
              disabled={busy}
              onClick={() => {
                if (completeMockKakaoLogin()) {
                  const rawNext = typeof window !== 'undefined'
                    ? new URLSearchParams(window.location.search).get('next')
                    : null;
                  const target = sanitizeInternalNextPath(rawNext, { stripLocale: true, fallback: '/mypage' });
                  router.push(target);
                }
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
