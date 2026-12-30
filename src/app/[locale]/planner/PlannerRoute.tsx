'use client';
import Planner from '@/features/travel-planner/public/editor';
import { services, type Plan } from '@/features/travel-planner';
import { plannerApi } from '@/features/planner';
import { buildBackendKakaoLoginUrl } from '@/features/auth';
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
