'use client';

import { useEffect } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { routing, type Locale } from '@/i18n/routing';
import { usePathname, useRouter } from '@/i18n/navigation';

const names: Record<Locale, string> = { ko: '한국어', en: 'English', ja: '日本語', zh: '简体中文' };

export default function LanguagePicker() {
  const locale = useLocale();
  useEffect(() => { document.documentElement.lang = locale; }, [locale]);
  const router = useRouter();
  const pathname = usePathname();
  const t = useTranslations('exploreCopy');
  return (
    <label style={{display:'inline-flex',alignItems:'center',gap:5,border:'1px solid #8894a44d',borderRadius:20,padding:'6px 10px',marginRight:8}}>
      <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
        <circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4.5" ry="10"/><path d="M2 12h20"/>
      </svg>
      <select aria-label={t('language')} value={locale}
        style={{background:'transparent',color:'inherit',border:0,cursor:'pointer',fontSize:13}}
        onChange={event => {
          const next = routing.locales.find(value => value === event.target.value);
          if (next && next !== locale) {
            // The Maps SDK fixes its language for the lifetime of the document.
            if (document.querySelector('script[src^="https://maps.googleapis.com/maps/api/js"]')) {
              const url = new URL(window.location.href);
              url.pathname = '/' + next + pathname;
              window.location.assign(url.href);
              return;
            }
            router.replace(pathname + window.location.search + window.location.hash, {locale:next, scroll:false});
          }
        }}>
        {routing.locales.map(code => <option key={code} lang={code} value={code}>{names[code]}</option>)}
      </select>
    </label>
  );
}
