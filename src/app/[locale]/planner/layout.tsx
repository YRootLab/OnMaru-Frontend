import type { ReactNode } from 'react';
import { PlannerLocaleProvider } from '@/features/travel-planner/public/editor';

const dictionaries = {
  en: () => import('../../../../messages/planner/en.json'),
  ja: () => import('../../../../messages/planner/ja.json'),
  zh: () => import('../../../../messages/planner/zh.json'),
};

export default async function PlannerLayout({ children, params }: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const messages = Object.hasOwn(dictionaries, locale)
    ? (await dictionaries[locale as keyof typeof dictionaries]()).default : {};
  return <PlannerLocaleProvider locale={locale} messages={messages}>{children}</PlannerLocaleProvider>;
}
