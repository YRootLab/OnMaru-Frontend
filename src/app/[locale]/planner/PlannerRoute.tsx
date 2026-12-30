'use client';
import Planner from '@/features/travel-planner/presentation/Planner';
import { services } from '@/features/travel-planner/infrastructure/browser';
import type { Plan } from '@/features/travel-planner/domain/plan';
import { plannerApi } from '@/features/planner/infrastructure/plannerApi';
import { buildBackendKakaoLoginUrl } from '@/features/auth/api/kakaoAuth';
export default function PlannerRoute({
  locale,
  ...props
}: {
  initial: Plan;
  resume?: Plan;
  newTrip?: boolean;
  locale: string;
  planId?: string;
}) {
  const path =
    '/' +
    encodeURIComponent(locale) +
    '/planner' +
    (props.planId ? '?planId=' + encodeURIComponent(props.planId) : '');
  return (
    <Planner {...props} api={plannerApi} loginHref={buildBackendKakaoLoginUrl(path)} services={services} />
  );
}
