'use client';

import { usePlannerLocale } from '@/features/travel-planner/public/editor';

export default function PlannerError({ reset }: { reset: () => void }) {
  const ui = usePlannerLocale();
  return (
    <main>
      <h1>{ui.t('일정을 열 수 없어요')}</h1>
      <button onClick={reset}>{ui.t('다시 시도')}</button>
    </main>
  );
}
