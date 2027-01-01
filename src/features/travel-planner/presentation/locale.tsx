'use client';

import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { label, minutes } from '../domain/plan';

type Dictionary = Record<string, string>;

function createPlannerLocale(locale: string, messages: Dictionary) {
  const en = locale === 'en';
  const ko = locale === 'ko';
  const format = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(locale, { timeZone: 'UTC', ...options });
  const weekday = format({ weekday: 'short' });
  const monthDay = format({ month: 'short', day: 'numeric' });
  const month = format({ month: 'long', year: 'numeric' });
  function t(text: string) {
    const key = text.trim().replace(/\s+/g, ' ');
    if (ko || !Object.hasOwn(messages, key)) return text;
    return text.replace(text.trim(), () => messages[key]);
  }
  return {
    locale, t,
    addToDay: (n: number) => en ? 'Add to day ' + n : locale === 'ja' ? n + '日目に追加' : locale === 'zh' ? '添加到第' + n + '天' : n + '일차에 추가',
    day: (n: number) => en ? 'Day ' + n : ko ? n + '일차' : locale === 'ja' ? n + '日目' : '第' + n + '天',
    days: (n: number) => en ? n + (n === 1 ? ' day' : ' days') : n + t('일'),
    weekday: (index: number) => ko ? '일월화수목금토'[index] : weekday.format(Date.UTC(2023, 0, 1 + index)),
    month: (iso: string) => month.format(new Date(iso.slice(0, 7) + '-01')),
    label(start: string, i: number, short = false) {
      if (ko) return label(start, i, short);
      const d = new Date(Date.parse(start) + i * 86400000);
      return short ? (d.getUTCMonth() + 1) + '/' + d.getUTCDate() + ' ' + weekday.format(d) : monthDay.format(d);
    },
    minutes(n: number) {
      if (ko) return minutes(n);
      const h = Math.floor(n / 60);
      const hour = en ? ' hr' : locale === 'ja' ? '時間' : '小时';
      return [h ? h + hour : '', n % 60 || !h ? n % 60 + (en ? ' min' : '分') : ''].filter(Boolean).join(' ');
    },
  };
}

const PlannerLocale = createContext(createPlannerLocale('ko', {}));

export function PlannerLocaleProvider({ locale, messages, children }: {
  locale: string; messages: Dictionary; children: ReactNode;
}) {
  const value = useMemo(() => createPlannerLocale(locale, messages), [locale, messages]);
  return <PlannerLocale.Provider value={value}>{children}</PlannerLocale.Provider>;
}

export const usePlannerLocale = () => useContext(PlannerLocale);
