import Link from "next/link";
import type { AdminPlannerStatus } from "../domain/adminPlannerStatus";
import { ADMIN_PLANNER_COUNTERS } from "../domain/adminPlannerStatus";
import type { AdminPlannerStatusError } from "./useAdminPlannerStatus";
import styles from "./AdminPlannerStatusView.module.css";

interface Props {
  data: AdminPlannerStatus | null;
  loading: boolean;
  refreshing: boolean;
  error: AdminPlannerStatusError | null;
  lastSuccessAt: string | null;
  onRetry: () => void;
}

const statePresentation = {
  OK: { label: "정상", className: styles.stateOk, guidance: null },
  WARNING: {
    label: "주의",
    className: styles.stateWarning,
    guidance: "구독 상태와 최근 오류를 먼저 확인하세요.",
  },
  CRITICAL: {
    label: "발행 지연",
    className: styles.stateCritical,
    guidance: "공유 DB의 미발행 대기 건과 최장 대기 시간을 먼저 확인하세요.",
  },
  UNKNOWN: {
    label: "관측 불가",
    className: styles.stateUnknown,
    guidance: "DB 연결과 상태 수집을 먼저 확인하세요.",
  },
} as const;

const subscriberLabels: Record<AdminPlannerStatus["subscriber"], string> = {
  LOCAL_ONLY: "단일 서버 (LOCAL_ONLY)",
  CONNECTING: "연결 중 (CONNECTING)",
  SUBSCRIBED: "구독 중 (SUBSCRIBED)",
  DISCONNECTED: "연결 끊김 (DISCONNECTED)",
};

const counterLabels = {
  PUBLISH_RETRY: "발행 재시도",
  SUBSCRIBER_FAILURE: "구독 오류",
  DELIVERY_FAILURE: "전달 실패",
  CURSOR_DROP: "커서 폐기",
  SERVER_ERROR: "처리된 서버 오류",
  CONFLICT: "동시 수정 충돌",
} as const;

function formatDateTime(value: string | null): string {
  if (value === null) return "확인 불가";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("ko-KR", {
    dateStyle: "medium",
    timeStyle: "medium",
    timeZone: "Asia/Seoul",
  }).format(date);
}

function Metric({
  name,
  label,
  value,
  description,
}: {
  name: string;
  label: string;
  value?: string | number;
  description?: string;
}) {
  return (
    <div
      className={`${styles.card} ${styles.metric}`}
      data-testid="planner-metric"
      data-metric={name}
    >
      <div className={styles.metricLabel}>{label}</div>
      <div className={styles.metricValue}>
        {value ?? <span className={styles.skeletonValue} />}
      </div>
      {description && <p className={styles.metricDescription}>{description}</p>}
    </div>
  );
}

function ErrorEmptyState({
  error,
  onRetry,
}: {
  error: AdminPlannerStatusError;
  onRetry: () => void;
}) {
  const copy =
    error.kind === "auth-required"
      ? {
          title: "관리자 재인증이 필요합니다",
          description: "기존 관리자 로그인 화면에서 다시 인증해 주세요.",
        }
      : error.kind === "forbidden"
        ? {
            title: "접근 권한이 없습니다",
            description: "프록시와 관리자 역할 권한을 확인해 주세요.",
          }
        : {
            title: "상태 조회에 실패했습니다.",
            description:
              "네트워크 또는 서버 상태를 확인한 뒤 다시 시도해 주세요.",
          };
  return (
    <section className={`${styles.card} ${styles.empty}`} role="alert">
      <h2>{copy.title}</h2>
      <p>{copy.description}</p>
      {error.kind === "auth-required" && (
        <Link href="/admin/login" className={styles.loginLink}>
          관리자 로그인
        </Link>
      )}
      {error.kind === "failure" && (
        <button
          type="button"
          className={styles.refreshButton}
          style={{ marginTop: 18 }}
          onClick={onRetry}
        >
          다시 시도
        </button>
      )}
    </section>
  );
}

export function AdminPlannerStatusView({
  data,
  loading,
  refreshing,
  error,
  lastSuccessAt,
  onRetry,
}: Props) {
  if (data === null && error)
    return <ErrorEmptyState error={error} onRetry={onRetry} />;
  if (data === null && !loading) return null;

  const state = data ? statePresentation[data.state] : null;
  return (
    <div
      className={styles.page}
      aria-busy={loading}
      aria-label={loading ? "여행 플래너 운영 상태 로딩 중" : undefined}
    >
      {error && (
        <div className={styles.errorBanner} role="alert">
          <span>
            <strong>상태 조회에 실패했습니다.</strong> 마지막 성공{" "}
            {formatDateTime(lastSuccessAt)}
          </span>
          <button
            type="button"
            className={styles.refreshButton}
            onClick={onRetry}
          >
            다시 시도
          </button>
        </div>
      )}
      <section
        className={`${styles.card} ${styles.summary}`}
        data-testid="planner-status-summary"
      >
        <div className={styles.summaryTop}>
          <div>
            {state ? (
              <span className={`${styles.stateBadge} ${state.className}`}>
                {state.label}
              </span>
            ) : (
              <span
                className={`${styles.stateBadge} ${styles.skeletonBadge}`}
              />
            )}
            <p className={styles.sampledAt}>
              DB 표본 시각 ·{" "}
              {data ? (
                <span>{formatDateTime(data.sampledAt)}</span>
              ) : (
                <span className={styles.skeletonLine} />
              )}
            </p>
          </div>
          <button
            type="button"
            className={styles.refreshButton}
            onClick={onRetry}
            disabled={loading || refreshing}
            aria-busy={refreshing}
          >
            상태 새로고침
          </button>
        </div>
        <p className={styles.guidance}>
          {state?.guidance ??
            (loading ? <span className={styles.skeletonLine} /> : null)}
        </p>
      </section>

      <section aria-labelledby="planner-current-heading">
        <h2 id="planner-current-heading" className={styles.sectionTitle}>
          현재 서버와 발행 대기
        </h2>
        <div className={styles.metricGrid}>
          <Metric
            name="localSockets"
            label="현재 서버 소켓"
            value={data?.localSockets}
            description="전체 인원이 아닌 응답 서버 기준"
          />
          <Metric
            name="localPlans"
            label="현재 서버 활성 방"
            value={data?.localPlans}
            description="응답 서버에 활성화된 방"
          />
          <Metric
            name="subscriber"
            label="구독 상태"
            value={data ? subscriberLabels[data.subscriber] : undefined}
          />
          <Metric
            name="pending"
            label="공유 DB 미발행"
            value={data ? (data.pending ?? "확인 불가") : undefined}
          />
          <Metric
            name="oldestSeconds"
            label="최장 대기 시간"
            value={
              data
                ? data.oldestSeconds === null
                  ? "확인 불가"
                  : `${data.oldestSeconds}초`
                : undefined
            }
          />
        </div>
      </section>

      <section aria-labelledby="planner-cumulative-heading">
        <h2 id="planner-cumulative-heading" className={styles.sectionTitle}>
          프로세스 기동 후 누계
        </h2>
        <div className={styles.metricGrid}>
          {ADMIN_PLANNER_COUNTERS.map((counter) => (
            <Metric
              key={counter}
              name={counter}
              label={counterLabels[counter]}
              value={data?.sinceStart[counter]}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
