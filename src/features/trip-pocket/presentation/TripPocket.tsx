'use client';

import { useRef, useState, useSyncExternalStore } from 'react';
import { Link } from '@/i18n/navigation';
import { useLocale } from 'next-intl';
import { guideHtml, keyOf, readItems, shareText, type PickItem } from '../domain/pocket';
import styles from './TripPocket.module.css';

const labels: Record<string, string[]> = {
  ko: ['여행 후보에 담기', '담은 여행 후보', '이 브라우저에만 저장돼요. 순서를 정하고 동행에게 보내세요.', '목록 복사', '복사했어요', '닫기', '빼기', '위로', '아직 담은 곳이 없어요.', '최대 12개까지 담을 수 있어요.', '이 기기에 저장할 수 없어요.', '동행에게 보내기'],
  en: ['Add to shortlist', 'Trip shortlist', 'Saved in this browser only. Reorder and send to a friend.', 'Copy list', 'Copied', 'Close', 'Remove', 'Move up', 'Your list is empty.', 'Choose up to 12.', 'Storage unavailable.', 'Share'],
  ja: ['旅の候補に追加', '旅の候補', 'このブラウザだけに保存されます。並べ替えて共有しましょう。', 'リストをコピー', 'コピーしました', '閉じる', '削除', '上へ', '候補はまだありません。', '最大12件です。', '保存できません。', '共有'],
  zh: ['加入旅行清单', '旅行清单', '仅保存在此浏览器。调整顺序后分享给旅伴。', '复制清单', '已复制', '关闭', '移除', '上移', '清单为空。', '最多12项。', '无法保存。', '分享'],
};
const guides: Record<string, string[]> = {
  ko: ['우리 동네 산책길', '안내서 제목', '안내서 저장', '장소와 소리 링크가 담긴 HTML 파일입니다.'],
  en: ['A local walk', 'Guide title', 'Save guide', 'HTML file with links to maps and audio.'],
  ja: ['街の散歩道', 'タイトル', 'ガイドを保存', '地図と音声のリンクを含むHTMLファイルです。'],
  zh: ['街区漫步', '指南标题', '保存指南', '包含地图和音频链接的 HTML 文件。'],
};
const storageKey = 'onmaru.shortlist.v1';
const changed = 'onmaru-shortlist';
function subscribe(fn: () => void) {
  window.addEventListener(changed, fn);
  window.addEventListener('storage', fn);
  return () => {
    window.removeEventListener(changed, fn);
    window.removeEventListener('storage', fn);
  };
}
function snapshot() {
  try { return localStorage.getItem(storageKey) || '[]'; } catch { return '[]'; }
}

export function useGuide() {
  const locale = useLocale();
  const t = labels[locale] || labels.en;
  const guide = guides[locale] || guides.en;
  const title = useSyncExternalStore(subscribe, () => {
    try { return localStorage.getItem(storageKey + '.title') || ''; } catch { return ''; }
  }, () => '');
  function setTitle(value: string) {
    try {
      localStorage.setItem(storageKey + '.title', value);
      window.dispatchEvent(new Event(changed));
    } catch { setStatus(t[10]); }
  }
  const items = readItems(useSyncExternalStore(subscribe, snapshot, () => '[]'));
  const [status, setStatus] = useState('');
  const [manual, setManual] = useState(false);
  const text = shareText(items, locale);

  function write(next: PickItem[]) {
    setManual(false);
    setStatus('');
    if (next.length > 12) return setStatus(t[9]);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
      window.dispatchEvent(new Event(changed));
    } catch { setStatus(t[10]); }
  }
  function download() {
    const html = guideHtml(items, locale, title.trim() || guide[0]);
    const anchor = document.createElement('a');
    anchor.href = URL.createObjectURL(new Blob([html], { type: 'text/html;charset=utf-8' }));
    anchor.download = 'onmaru-walk.html';
    anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(anchor.href), 30000);
  }

  async function send(native: boolean) {
    try {
      if (native && navigator.share) await navigator.share({ text });
      else {
        await navigator.clipboard.writeText(text);
        setStatus(t[4]);
      }
    } catch (error) {
      if (!(error instanceof Error && error.name === 'AbortError')) setManual(true);
    }
  }

  return { locale, t, guide, title, setTitle, items, status, setStatus, manual, setManual, text, write, send, download };
}

export default function TripPocket({ item }: { item?: PickItem }) {
  const { t, guide, title, setTitle, items, status, setStatus, manual, setManual, text, write, send, download } = useGuide();
  const saved = item && items.some(x => keyOf(x) === keyOf(item));
  const dialog = useRef<HTMLDialogElement>(null);
  return <div className={styles.tools}>
    {item && !saved && <button type="button" onClick={() => write([...items, item])}>＋ {t[0]}</button>}
    {(!item || items.length > 0) && <button type="button" onClick={() => {
      setStatus(''); setManual(false); dialog.current?.showModal();
    }}>{saved && '✓ '}{t[1]} · {items.length}</button>}
    <span role="status">{status !== t[4] && status}</span>
    <dialog ref={dialog} aria-label={t[1]} className={styles.sheet}>
      <header><h2>{t[1]}</h2><button type="button" onClick={() => dialog.current?.close()}>{t[5]}</button></header>
      <p>{items.length ? t[2] : t[8]}</p>
      <ol>{items.map((x, i) => <li key={keyOf(x)}>
        <div><strong>{i+1}. {x.name}</strong><small>{x.address}</small></div>
        {i > 0 && <button type="button" aria-label={t[7] + ' ' + x.name} onClick={() => {
          const next = [...items];
          [next[i-1], next[i]] = [next[i], next[i-1]];
          write(next);
        }}>↑</button>}
        <button type="button" aria-label={t[6] + ' ' + x.name} onClick={() => write(items.filter((_, n) => n !== i))}>{t[6]}</button>
      </li>)}</ol>
      {items.length > 0 && <footer>
        <button type="button" onClick={() => send(false)}>{t[3]}</button>
        {typeof navigator !== 'undefined' && typeof navigator.share === 'function' && <button type="button" onClick={() => send(true)}>{t[11]}</button>}
      </footer>}
      <Link className={styles.open} href="/guide" onClick={() => dialog.current?.close()}>{guide[0]} ↗</Link>
      {items.length > 0 && <details>
        <summary>{guide[2]}</summary>
        <p>{guide[3]}</p>
        <input aria-label={guide[1]} maxLength={60} value={title} placeholder={guide[0]} onChange={e => setTitle(e.target.value)} />
        <button type="button" onClick={download}>{guide[2]} ↓</button>
      </details>}
      {manual && <textarea aria-label={t[3]} readOnly value={text} onFocus={e => e.target.select()} />}
      <span role="status">{status}</span>
    </dialog>
  </div>;
}
