'use client';

import { useLocale } from 'next-intl';
import { useState } from 'react';

type TranslatorAPI = {
  create(options: {sourceLanguage: string; targetLanguage: string}): Promise<{
    translate(text: string): Promise<string>;
    destroy(): void;
  }>;
};

const copy = {
  en: ['Translate', 'Show original', 'Translating…', 'Translation unavailable'],
  ko: ['번역하기', '원문 보기', '번역 중…', '번역을 사용할 수 없어요'],
  ja: ['翻訳する', '原文を表示', '翻訳中…', '翻訳できません'],
  zh: ['翻译', '查看原文', '翻译中…', '无法翻译'],
};

export default function ReviewTranslation({text}: {text: string}) {
  const target = useLocale() as keyof typeof copy;
  const source = /[가-힣]/.test(text) ? 'ko' : /[ぁ-ヿ]/.test(text) ? 'ja' : /[一-龥]/.test(text) ? 'zh' : 'en';
  const [result, setResult] = useState('');
  const [status, setStatus] = useState(0);
  if (!text.trim() || source === target || !copy[target]) return null;

  async function toggle() {
    if (result) return setStatus(status === 1 ? 0 : 1);
    const api = (window as Window & {Translator?: TranslatorAPI}).Translator;
    if (!api) return setStatus(3);
    setStatus(2);
    try {
      const translator = await api.create({sourceLanguage: source, targetLanguage: target});
      try {
        setResult(await translator.translate(text));
        setStatus(1);
      } finally {
        translator.destroy();
      }
    } catch {
      setStatus(3);
    }
  }
  return <div aria-live="polite">
    {status === 1 && <p lang={target} style={{whiteSpace:'pre-line'}}>{result}</p>}
    <button type="button" disabled={status === 2} style={{textDecoration:'underline',fontSize:13}}
      onClick={event => {event.stopPropagation(); void toggle();}}>
      {copy[target][status]}
    </button>
  </div>;
}
