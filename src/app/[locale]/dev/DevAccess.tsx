'use client';

import Link from "next/link";
import { useEffect, useState, type FormEvent } from 'react';
import { useLocale } from 'next-intl';
import { apiRequest, USE_MOCK } from '@/lib/api/client';
import styles from './access.module.css';

type Session = {state: 'guest' | 'member'} | {state: 'qa'; id: string};
const readSession = (signal?: AbortSignal) => apiRequest<Session>('/qa/session', {
  auth: false, cache: 'no-store', retry: false, signal,
});

export default function DevAccess({login}: {login: boolean}) {
  const locale = useLocale();
  const root = '/' + locale + '/dev';
  const [session, setSession] = useState<Session>();
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    if (USE_MOCK) {
      setMessage('API 연결이 필요한 화면입니다.');
      return;
    }
    readSession(controller.signal).then(result => {
      if (controller.signal.aborted) return;
      if (result.state === 'guest' && !login) window.location.replace(root + '/login');
      else if (result.state === 'qa' && login) window.location.replace(root);
      else setSession(result);
    }).catch(() => {
      if (!controller.signal.aborted) setMessage('지금은 개발자 로그인을 사용할 수 없어요.');
    });
    return () => controller.abort();
  }, [login, root]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setMessage('');
    try {
      await apiRequest('/qa/login', {method:'POST', csrf:true, auth:false, retry:false,
        body: {id: String(form.get('id')).trim(), password: form.get('password')}});
      if ((await readSession()).state !== 'qa') {
        setMessage('로그인 쿠키를 확인할 수 없어요. 브라우저 설정을 확인해 주세요.');
        return;
      }
      window.location.replace(root);
    } catch (error) {
      const status = (error as {status?: number}).status;
      setMessage(status === 429 ? '시도가 많아요. 5분 뒤 다시 시도해 주세요.' :
        status === 401 ? '아이디와 비밀번호를 확인해 주세요.' :
        status === 409 ? '이미 로그인한 계정이 있어요. 새로고침해 주세요.' :
        '로그인할 수 없어요. 잠시 후 다시 시도해 주세요.');
    } finally { setBusy(false); }
  }

  async function signOut() {
    setBusy(true);
    try {
      await apiRequest('/auth/logout', {method:'POST', csrf:true, auth:false, retry:false});
      window.location.replace(root + '/login');
    } catch { setMessage('로그아웃하지 못했어요. 다시 시도해 주세요.'); setBusy(false); }
  }

  return <main className={styles.wrap}>
    <div className={styles.content}>
      <small>ONMARU　/　QA</small>
      <h1>{session?.state === 'qa' ? '개발자 도구' : '개발자 로그인'}</h1>
      {!session && !message && <p role="status">로그인 상태 확인 중…</p>}
      {session?.state === 'guest' && <form onSubmit={submit} method="post">
        <label>아이디<input required name="id" autoComplete="username" autoCapitalize="none" spellCheck={false} maxLength={32}/></label>
        <label>비밀번호<input required name="password" type="password" autoComplete="current-password" maxLength={64}/></label>
        <button disabled={busy}>{busy ? '확인 중…' : '로그인'}</button>
      </form>}
      {session?.state === 'member' && <p>일반 회원으로 로그인 중이에요. 다른 브라우저 프로필을 사용하거나 로그아웃해 주세요.</p>}
      {session?.state === 'qa' && <>
        <p>{session.id} · 운영 데이터에 기록됩니다.</p>
        <nav aria-label="테스트 화면">
          {[[ '/' + locale + '/stamps', '수결첩'], ['/' + locale + '/map', '지도마루'],
            ['/' + locale + '/planner','여행 플래너'], ['/dev/icons','아이콘 모음'],
            ['/dev/journey-rail','여정 미리보기']].map(([url, title]) =>
            <a key={url} href={url}>{title}<span aria-hidden>→</span></a>)}
        </nav>
      </>}
      {session && session.state !== 'guest' && <button disabled={busy} onClick={signOut}>로그아웃</button>}
      {message && <p role="alert">{message}</p>}
      {!session && message && <button onClick={()=>window.location.reload()}>다시 시도</button>}
      <Link prefetch={false} className={styles.admin} href="/admin">관리자 페이지 ↗　·　별도 인증</Link>
    </div>
  </main>;
}
