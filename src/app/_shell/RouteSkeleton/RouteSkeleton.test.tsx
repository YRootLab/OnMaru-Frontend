import { renderToStaticMarkup } from 'react-dom/server';
import { NextIntlClientProvider } from 'next-intl';
import { expect, it } from 'vitest';
import { RouteSkeleton } from './RouteSkeleton';

it.each(['ko', 'en', 'ja', 'zh'])('uses the active %s layout locale on first render', async locale => {
  const { default: messages } = await import(`../../../../messages/${locale}.json`);
  for (const route of ['stamps', 'hanok', 'sorimaru', 'journey', 'discover', 'map']) {
    const html = renderToStaticMarkup(
      <NextIntlClientProvider locale={locale} messages={messages} timeZone="Asia/Seoul">
        <RouteSkeleton route={route} layout={route === 'map' ? 'map' : 'gallery'} />
      </NextIntlClientProvider>,
    );
    expect(html).toContain(messages.routeLoading.page);
    if (route !== 'map') {
      expect(html).toContain(route === 'stamps' ? messages.exploreCopy.MyStampBook : messages.routeLoading[route]);
    }
  }
});
