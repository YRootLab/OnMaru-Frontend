import type { ReadPlannerStatus } from '../application/adminPlannerStatus';
import { plannerCounters } from '../domain/adminPlannerStatus';
import { useAdminPlannerStatus } from './useAdminPlannerStatus';
import styles from './AdminPlannerPanel.module.css';

const states = {
  OK: { label: '정상', instruction: '' },
  WARNING: { label: '주의', instruction: '구독 연결과 최근 오류를 먼저 확인하세요.' },
  CRITICAL: { label: '발행 지연', instruction: '미발행 건수와 최장 대기 시간을 먼저 확인하세요.' },
  UNKNOWN: { label: '관측 불가', instruction: 'DB 연결과 수집 상태를 먼저 확인하세요.' },
};

const subscribers = {
  LOCAL_ONLY: '단일 서버',
  CONNECTING: '연결 중',
  SUBSCRIBED: '구독 중',
  DISCONNECTED: '연결 끊김',
};

const counters = {
  PUBLISH_RETRY: '발행 재시도',
  SUBSCRIBER_FAILURE: '구독 오류',
  DELIVERY_FAILURE: '전달 실패',
  CURSOR_DROP: '커서 버림',
  SERVER_ERROR: '처리 중 서버 오류',
  CONFLICT: '동시 수정 충돌',
};

const dateFormat = new Intl.DateTimeFormat('ko-KR', {
  dateStyle: 'medium', timeStyle: 'medium', timeZone: 'Asia/Seoul',
});

function metric(value: number | null, unit = '') {
  return value === null ? '확인 불가' : value.toLocaleString('ko-KR', { maximumFractionDigits: 20 }) + unit;
}

export function AdminPlannerPanel({ read, reauthenticate }: {
  read: ReadPlannerStatus;
  reauthenticate: () => void;
}) {
  const { data, lastSuccess, issue, loading, retry } = useAdminPlannerStatus(read, reauthenticate);
  const placeholder = loading && !data && !issue;
  const state = data && states[data.state];
  const terminal = issue === 'forbidden' || issue === 'unauthorized';
  const metrics = [
    ['구독 상태', data && subscribers[data.subscriber]],
    ['현재 서버 소켓', data && metric(data.localSockets, '개')],
    ['현재 서버 활성 방', data && metric(data.localPlans, '개')],
    ['공유 DB 미발행', data && metric(data.pending, '건')],
    ['최장 대기', data && metric(data.oldestSeconds, '초')],
  ];

  return (
    <section className={styles.panel} aria-labelledby="admin-planner-title">
      <h2 id="admin-planner-title">여행 플래너</h2>
      <div className={styles.status} aria-live="polite">
        {data && state && <strong data-state={data.state}>{state.label}</strong>}
        {data && <span>DB 표본 시각 {data.sampledAt ? dateFormat.format(new Date(data.sampledAt)) : '확인 불가'}</span>}
        {placeholder && <span>상태 조회 중…</span>}
        {state?.instruction && <span>{state.instruction}</span>}
        {issue === 'failed' && <span>상태 조회 실패 · 마지막 성공 {lastSuccess ? dateFormat.format(lastSuccess) : '없음'}</span>}
        {issue === 'forbidden' && <span>여행 플래너 상태를 조회할 권한이 없습니다.</span>}
        {issue === 'unauthorized' && <span>관리자 재인증이 필요합니다.</span>}
        {issue === 'failed' && <button type="button" onClick={retry} disabled={loading}>다시 시도</button>}
      </div>
      {!terminal && (
        <>
          <dl className={styles.metrics}>
            {metrics.map(([label, value]) => (
              <div key={label}><dt>{label}</dt><dd className={placeholder ? styles.skeleton : undefined}>{value ?? (placeholder ? '' : '확인 불가')}</dd></div>
            ))}
          </dl>
          <h3>응답 프로세스 기동 이후 누계</h3>
          <dl className={styles.metrics}>
            {plannerCounters.map((key) => (
              <div key={key}><dt>{counters[key]}</dt><dd className={placeholder ? styles.skeleton : undefined}>{data ? metric(data.sinceStart[key], '건') : placeholder ? '' : '확인 불가'}</dd></div>
            ))}
          </dl>
        </>
      )}
    </section>
  );
}
