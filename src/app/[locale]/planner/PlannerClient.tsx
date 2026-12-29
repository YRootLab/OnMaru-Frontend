'use client';

import { plannerApi } from '@/features/planner/infrastructure/plannerApi';
import { PlannerScreen } from '@/features/planner/presentation/PlannerScreen';

import { buildBackendKakaoLoginUrl } from '@/features/auth/api/kakaoAuth';

export default function PlannerClient({ returnTo }: { returnTo: string }) {
  return <PlannerScreen api={plannerApi} loginHref={buildBackendKakaoLoginUrl(returnTo)} />;
}
