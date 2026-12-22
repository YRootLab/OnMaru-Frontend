import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { NextIntlClientProvider } from 'next-intl'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { routing } from '@/i18n/routing'
import Header from '@/shared/components/Header'
import Footer from '@/shared/components/Footer'
import PageContainer from '@/shared/components/Layout/PageContainer'
import { buildAlternates, OG_IMAGE } from '@/shared/utils/seo'

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'meta' });
  return {
    title: t('siteTitle'),
    description: t('siteDescription'),
    alternates: buildAlternates('', locale as 'ko' | 'en' | 'ja' | 'zh'),
    openGraph: {
      title: t('siteTitle'),
      description: t('siteDescription'),
      url: `https://onmaru.site/${locale}`,
      siteName: '온마루',
      images: [OG_IMAGE],
      locale,
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: t('siteTitle'),
      description: t('siteDescription'),
      images: [OG_IMAGE.url],
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params;

  if (!routing.locales.includes(locale as any)) {
    notFound();
  }

  setRequestLocale(locale);

  return (
    <NextIntlClientProvider locale={locale}>
      <Header />
      <PageContainer>
        {children}
      </PageContainer>
      <Footer />
    </NextIntlClientProvider>
  );
}
