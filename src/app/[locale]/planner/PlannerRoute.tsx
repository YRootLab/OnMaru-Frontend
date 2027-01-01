'use client';
import Planner from '@/features/travel-planner/public/editor';
import { services, type Plan } from '@/features/travel-planner';
import { plannerApi } from '@/features/planner';
import { buildLoginUrl } from '@/features/auth';
import { MapNavRail } from '@/features/map/public/navigation';
export default function PlannerRoute({
  locale,
  ...props
}: {
  initial: Plan;
  resume?: Plan;
  newTrip?: boolean;
  askStart?: boolean;
  locale: string;
  planId?: string;
}) {
  const path =
    '/' +
    encodeURIComponent(locale) +
    '/planner' +
    (props.planId ? '?planId=' + encodeURIComponent(props.planId) : '');
  return (
    <>
      <MapNavRail page="planner" />
      <Planner {...props} api={plannerApi} loginHref={buildLoginUrl(path)} services={services} />
    </>
  );
}
