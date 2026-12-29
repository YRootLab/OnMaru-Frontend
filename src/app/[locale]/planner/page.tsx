import PlannerClient from './PlannerClient';

export default async function PlannerPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const base = '/' + encodeURIComponent(locale);
  return <PlannerClient returnTo={base + '/planner'} />;
}
