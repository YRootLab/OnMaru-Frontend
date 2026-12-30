import { useEffect, useState } from 'react';
import { apiRequest } from '@/shared/api';

const providers = { KAKAO: '카카오', NAVER: '네이버', GOOGLE: '구글', APPLE: '애플' };
type Counts = { provider: string; today: number; lastSevenDays: number; previousSevenDays: number; total: number };

export function SignupCounts() {
  const [revision, refresh] = useState(0);
  const [items, setItems] = useState<Counts[] | null>();
  useEffect(() => {
    let active = true;
    setItems(undefined);
    apiRequest<{ items: Counts[] }>('/admin/users/signup-counts', { cache: 'no-store' })
      .then(({ items }) => {
        if (!Array.isArray(items) || !items.every(row => typeof row.provider === 'string' &&
          [row.today, row.lastSevenDays, row.previousSevenDays, row.total].every(Number.isSafeInteger))) {
          throw new Error('Invalid signup counts');
        }
        if (active) setItems(items);
      })
      .catch(() => { if (active) setItems(null); });
    return () => { active = false; };
  }, [revision]);

  return (
    <section style={{ background: 'white', border: '1px solid #e5e7eb', borderRadius: 14, padding: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 style={{ fontSize: 16, margin: 0 }}>소셜 가입 현황</h2>
        <button type="button" disabled={items === undefined} onClick={() => refresh(n => n + 1)}>가입 현황 새로고침</button>
      </div>
      <p style={{ fontSize: 13, color: '#526070' }}>한국 시간 기준 · 오늘을 포함한 7일과 직전 7일 비교 · 현재 회원 중 최초 가입 경로가 확인된 계정만 집계</p>
      {items === undefined ? <span role="status">가입 현황 조회 중…</span> : items === null ?
        <span role="alert">가입 현황을 불러오지 못했습니다.</span> :
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', textAlign: 'right', fontSize: 14, minWidth: 520, fontVariantNumeric: 'tabular-nums' }}>
            <thead><tr><th style={{ textAlign: 'left' }}>가입 경로</th><th>오늘 신규</th><th>최근 7일 신규</th><th>직전 7일 대비</th><th>누적 회원</th></tr></thead>
            <tbody>{Object.entries(providers).map(([key, label]) => {
              const row = items.find(item => item.provider === key);
              const recent = row?.lastSevenDays ?? 0;
              const change = recent - (row?.previousSevenDays ?? 0);
              return (
                <tr key={key} style={{ height: 38 }}>
                  <th scope="row" style={{ textAlign: 'left' }}>{label}</th>
                  <td>{row?.today ?? 0}명</td><td>{recent}명</td>
                  <td style={{ color: change > 0 ? '#08734f' : '#526070' }}>{change === 0 ? '변동 없음' : (change > 0 ? '+' : '') + change + '명'}</td>
                  <td>{(row?.total ?? 0).toLocaleString('ko-KR')}명</td>
                </tr>
              );
            })}</tbody>
          </table>
        </div>}
    </section>
  );
}
