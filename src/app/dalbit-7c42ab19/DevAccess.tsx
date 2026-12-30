'use client';

import {mapCollabApi} from '@/features/map/collaboration/api';
import {api as collaboration} from '@/features/travel-planner/collaboration/infrastructure/api';
import {adminRefresh, adminLogout} from '@/features/admin/api/adminAuth.api';
import {createJourneyThreadsRepository, type JourneyThreadSummary} from '@/features/journey-curator/api/journeyThreadsApi';
const threads = createJourneyThreadsRepository();
import { useEffect, useState, type FormEvent } from 'react';

import { apiRequest, USE_MOCK } from '@/lib/api/client';
import styles from './access.module.css';

type Session = {state: 'guest' | 'member'} | {state: 'qa'; id: string};
const readSession = (signal?: AbortSignal) => apiRequest<Session>('/atelier/session', {
  auth: false, cache: 'no-store', retry: false, signal,
});

export default function DevAccess({login}: {login: boolean}) {
  const locale = 'ko';
  const root = '/dalbit-7c42ab19';
  const [rooms,setRooms] = useState<Awaited<ReturnType<typeof mapCollabApi.getMyRooms>>['rooms']>([]);
  const [history,setHistory] = useState<JourneyThreadSummary[]>([]);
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
      else {
        setSession(result);
        if (result.state === 'qa') mapCollabApi.getMyRooms().then(({rooms}) => {
          if (!controller.signal.aborted) setRooms(rooms.filter(room => room.role === 'OWNER' && room.status === 'ACTIVE'));
        }).catch(() => {if (!controller.signal.aborted) setMessage('편집방 목록을 불러올 수 없어요.');});
        if (result.state === 'qa') threads.listThreads({limit: 10}).then(page => {
          if (!controller.signal.aborted) setHistory(page.items);
        }).catch(() => {if (!controller.signal.aborted) setMessage('대화 목록을 불러올 수 없어요.');});
      }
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
      const active = await adminRefresh().catch((error: {status?:number}) => {
        if (error.status !== 401) throw error;
        return null;
      });
      if (active) await adminLogout();
      await apiRequest('/atelier/login', {method:'POST', csrf:true, auth:false, retry:false,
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

  async function signOut(destination = root + "/login") {
    setBusy(true);
    try {
      await apiRequest('/auth/logout', {method:'POST', csrf:true, auth:false, retry:false});
      window.location.replace(destination);
    } catch { setMessage('로그아웃하지 못했어요. 다시 시도해 주세요.'); setBusy(false); }
  }

  return <main className={styles.wrap}>
    <div className={styles.content}>
      <small>ONMARU　/　WORKSPACE</small>
      <h1>{session?.state === 'qa' ? '테스트 작업실' : '개발자 로그인'}</h1>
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
          {[['/ko','AI 홈마루'], [ '/' + locale + '/stamps', '수결첩'], ['/' + locale + '/map', '지도마루'],
            ['/' + locale + '/planner','여행 플래너'], [root + '/icons','아이콘 모음'],
            [root + '/journey-rail','여정 미리보기']].map(([url, title]) =>
            <a key={url} href={url}>{title}<span aria-hidden>→</span></a>)}
        </nav>
        {rooms.length > 0 && <section><h2>내가 만든 공동 편집방</h2>{rooms.map(room =>
          <div key={room.id} className={styles.row}>
            <span>{new Date(room.joinedAt).toLocaleDateString('ko-KR')} · {room.id.slice(0,8)}</span>
            <button disabled={busy} onClick={async () => {
              if (!window.confirm(room.id.slice(0,8) + ' 편집방을 종료할까요? 참여자 모두 접근할 수 없게 됩니다.')) return;
              setBusy(true);
              try {
                await collaboration.manage(room.id,{type:'close'});
                setRooms(old => old.filter(row => row.id !== room.id));
              } catch {setMessage('편집방을 종료하지 못했어요.');}
              finally {setBusy(false);}
            }}>방 종료</button>
          </div>)}</section>}
        {history.length > 0 && <section><h2>최근 AI 대화</h2>{history.map(item =>
          <div className={styles.row} key={item.threadId}>
            <span>{item.title || item.lastQuery}</span>
            <button disabled={busy} onClick={async () => {
              if (!window.confirm('이 대화를 삭제할까요? 삭제한 대화는 복구할 수 없어요.')) return;
              setBusy(true);
              try {
                await threads.deleteThread(item.threadId);
                setHistory(old => old.filter(row => row.threadId !== item.threadId));
              } catch {setMessage('삭제하지 못했어요. 다시 시도해 주세요.');}
              finally {setBusy(false);}
            }}>삭제</button>
          </div>)}</section>}
      </>}
      {session && session.state !== 'guest' && <button disabled={busy} onClick={() => signOut()}>로그아웃</button>}
      {message && <p role="alert">{message}</p>}
      {!session && message && <button onClick={()=>window.location.reload()}>다시 시도</button>}
      <button disabled={busy || (!session && !message)} className={styles.admin} onClick={() => {
        const url = root + '/manage/login';
        if (!session || session.state === 'guest') window.location.assign(url);
        else void signOut(url);
      }}>{session && session.state !== 'guest' ? '로그아웃 후 관리자 로그인' : '관리자 로그인'} ↗</button>
    </div>
  </main>;
}
