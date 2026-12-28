"use client";

import { createLoadAdminPlannerStatus } from "@/features/admin-planner/application/loadAdminPlannerStatus";
import { adminPlannerStatusRepository } from "@/features/admin-planner/infrastructure/adminPlannerStatusRepository";
import { AdminPlannerStatusScreen } from "@/features/admin-planner/presentation/AdminPlannerStatusScreen";
import styles from "@/features/admin-planner/presentation/AdminPlannerStatusView.module.css";

const loadAdminPlannerStatus = createLoadAdminPlannerStatus(
  adminPlannerStatusRepository,
);

export default function AdminPlannerStatusPage() {
  return (
    <div className={styles.page}>
      <div className={styles.headingRow}>
        <div>
          <h1 className={styles.title}>여행 플래너 운영 상태</h1>
          <p className={styles.description}>
            현재 응답 서버의 연결과 공유 DB 발행 상태를 10초 간격으로
            확인합니다.
          </p>
        </div>
      </div>
      <AdminPlannerStatusScreen load={loadAdminPlannerStatus} />
    </div>
  );
}
