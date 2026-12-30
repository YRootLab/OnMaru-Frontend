import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useLocale } from 'next-intl';
import { useAuth } from '@/features/auth';
import { validToken, type Collaboration } from '../application/contracts';
import s from './controls.module.css';
import Image from 'next/image';
import kakao from '../../presentation/visit-assets/kakao.svg';

const pending = 'onmaru.planner.invite';
function useJoin(api: Collaboration) {
  const router = useRouter();
  const locale = useLocale();
  const { isLoggedIn, isLoading, loginWithKakao } = useAuth();
  const [token, setToken] = useState<string>();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [existing, setExisting] = useState('');
  const [expired, setExpired] = useState(false);
  const open = (id: string) => router.replace('/' + locale + '/planner?planId=' + encodeURIComponent(id));

  useEffect(() => {
    // Keep the token out of request URLs and the OAuth returnTo parameter.
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      const supplied = new URLSearchParams(window.location.hash.slice(1)).get('invite');
      try {
        const saved = sessionStorage.getItem(pending);
        sessionStorage.removeItem(pending);
        setToken(supplied ?? saved ?? '');
      } catch {
        setToken(supplied ?? '');
      }
    });
    return () => {
      active = false;
    };
  }, []);

  async function accept() {
    if (!validToken(token) || busy || isLoading) return;
    setError('');
    if (!isLoggedIn) {
      try {
        sessionStorage.setItem(pending, token);
        loginWithKakao();
      } catch {
        setError('로그인을 시작하지 못했어요. 브라우저 저장 권한을 확인해 주세요.');
      }
      return;
    }
    setBusy(true);
    try {
      const result = await api.join(token);
      if (result.alreadyMember) {
        setExisting(result.planId);
        setBusy(false);
      } else open(result.planId);
    } catch (reason) {
      setBusy(false);
      const code = reason && typeof reason === 'object' && 'code' in reason ? reason.code : '';
      if (
        ['INVITE_NOT_FOUND', 'ROOM_EXPIRED', 'INVITE_REVOKED', 'ROOM_CLOSED', 'INVITE_EXPIRED'].includes(
          String(code),
        )
      )
        setExpired(true);
      else setError('여행 일정을 열 수 없어요. 잠시 후 다시 시도해 주세요.');
    }
  }
  return {
    accept,
    error,
    busy,
    isLoggedIn,
    loading: isLoading || token === undefined,
    valid: validToken(token) && !expired,
    existing,
    reopen: () => open(existing),
    leave: () =>
      router.replace(
        '/' + locale + '/planner' + (!expired && validToken(token) && isLoggedIn ? '' : '?newTrip=1'),
      ),
  };
}

export function Join({ api }: { api: Collaboration }) {
  const c = useJoin(api);
  const confirm = c.valid && c.isLoggedIn && !c.existing;
  const [title, body, hint] = c.loading
    ? ['초대 확인 중', '', '']
    : !c.valid
      ? [
          '이 초대는 사용할 수 없어요',
          '링크가 만료됐거나 초대가 취소됐어요.',
          '초대한 분에게 새 링크를 요청해 주세요.',
        ]
      : c.existing
        ? [
            '이미 참여한 여행이에요',
            '이 계정으로 참여한 일정이 있어요.',
            '초대 링크 없이도 내 플랜에서 열 수 있어요.',
          ]
        : confirm
          ? [
              '여행에 참여할까요?',
              '참여하면 일정을 함께 수정할 수 있어요.',
              '내 닉네임과 프로필 사진이 동행에게 보여요.',
            ]
          : [
              '여행 계획에 초대받았어요',
              '로그인하면 참여 여부를 정할 수 있어요.',
              '참여한 뒤에만 일정과 동행을 볼 수 있어요.',
            ];
  return (
    <main className={s.backdrop}>
      <section className={s.join}>
        <h1>{confirm ? '공동 편집' : '여행 초대'}</h1>
        <h2>{title}</h2>
        <p>{body}</p>
        <small>{hint}</small>
        <small role="status">{c.error}</small>
        {!c.loading &&
          (c.valid ? (
            <>
              <button
                className={c.isLoggedIn ? s.primary : s.kakao}
                disabled={c.busy}
                onClick={c.existing ? c.reopen : c.accept}
              >
                {c.busy ? (
                  '일정 여는 중'
                ) : c.existing ? (
                  '일정 열기'
                ) : c.isLoggedIn ? (
                  '참여하고 일정 열기'
                ) : (
                  <>
                    <span className={s.bubble}>
                      <Image alt="" src={kakao} width={10} height={8} unoptimized />
                    </span>
                    카카오로 계속하기
                  </>
                )}
              </button>
              {!c.existing && (
                <button disabled={c.busy} onClick={c.leave}>
                  {confirm ? '참여하지 않기' : '새 여행 만들기'}
                </button>
              )}
            </>
          ) : (
            <button className={s.primary} style={{ marginTop: 'auto' }} onClick={c.leave}>
              새 여행 만들기
            </button>
          ))}
      </section>
    </main>
  );
}
