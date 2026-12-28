"use client";

import type { LoadAdminPlannerStatus } from "../application/loadAdminPlannerStatus";
import { useAdminAuth } from "@/features/admin/hooks/useAdminAuth";
import { AdminPlannerStatusView } from "./AdminPlannerStatusView";
import { useAdminPlannerStatus } from "./useAdminPlannerStatus";
import styles from "./AdminPlannerStatusView.module.css";

export function AdminPlannerStatusScreen({
  load,
}: {
  load: LoadAdminPlannerStatus;
}) {
  const { isAdmin } = useAdminAuth();
  const status = useAdminPlannerStatus({ enabled: isAdmin, load });

  if (!isAdmin) {
    return (
      <section className={`${styles.card} ${styles.empty}`}>
        <h2>접근 권한이 없습니다</h2>
        <p>여행 플래너 운영 상태는 최고 관리자(ADMIN) 전용 메뉴입니다.</p>
      </section>
    );
  }

  return <AdminPlannerStatusView {...status} onRetry={status.retry} />;
}
