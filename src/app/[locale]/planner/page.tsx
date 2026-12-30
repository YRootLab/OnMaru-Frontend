import PlannerRoute from './PlannerRoute';
export const metadata = { title: '여행 플래너 — 온마루' };
export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ planId?: string | string[]; start?: string; days?: string; newTrip?: string }>;
}) {
  const [{ locale }, { planId, start, days, newTrip }] = await Promise.all([params, searchParams]);
  const resume =
    !planId &&
    typeof start === 'string' &&
    /^\d{4}-\d\d-\d\d$/.test(start) &&
    Number.isFinite(Date.parse(start)) &&
    typeof days === 'string' &&
    Number.isInteger(+days) &&
    +days > 0 &&
    +days <= 60
      ? { id: crypto.randomUUID(), title: '새 여행', start, days: +days, colors: [], stops: [] }
      : undefined;
  const selected = typeof planId === 'string' && /^[a-zA-Z0-9-]{1,128}$/.test(planId) ? planId : undefined;
  return (
    <PlannerRoute
      key={selected ?? (newTrip === '1' ? 'new' : resume?.id)}
      newTrip={!selected && newTrip === '1'}
      resume={resume}
      initial={
        resume ?? {
          id: crypto.randomUUID(),
          title: '새 여행',
          start: new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul' }).format(new Date()),
          days: 1,
          colors: [],
          stops: [],
        }
      }
      planId={selected}
      locale={locale}
    />
  );
}
