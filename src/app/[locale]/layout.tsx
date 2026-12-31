import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ApolloLocaleProvider } from '@/lib/graphql/ApolloLocaleProvider'
import { NextIntlClientProvider } from 'next-intl'
import { getMessages, getTranslations, setRequestLocale } from 'next-intl/server'
import { routing } from '@/i18n/routing'
import Header from '@/app/_shell/Header'
import Footer from '@/shared/components/Footer'
import PageContainer from '@/shared/components/Layout/PageContainer'
import { buildLocalizedUrl, OG_IMAGE } from '@/shared/utils/seo'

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
    openGraph: {
      title: t('siteTitle'),
      description: t('siteDescription'),
      url: buildLocalizedUrl('', locale),
      siteName: '온마루',
      images: [OG_IMAGE],
      locale,
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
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
  const messages = await getMessages({ locale });

  return (
    <NextIntlClientProvider locale={locale} messages={messages}>
      <ApolloLocaleProvider>
      <link rel="preconnect" href="https://cdn.jsdelivr.net" crossOrigin="anonymous" />
      <link rel="preconnect" href="https://spoqa.github.io" />
      <Header />
      <PageContainer>
        {children}
      </PageContainer>
      <Footer />
      </ApolloLocaleProvider>
    </NextIntlClientProvider>
  );
}
