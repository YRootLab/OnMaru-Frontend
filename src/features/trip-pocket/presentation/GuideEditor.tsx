'use client';

import Image from 'next/image';
import { useState, useSyncExternalStore } from 'react';
import { Link } from '@/i18n/navigation';
import { keyOf, shareText } from '../domain/pocket';
import { useGuide } from './TripPocket';
import css from './GuideEditor.module.css';

const words: Record<string, string[]> = {
  ko: ['여행 안내서','함께 걷고 싶은 곳을 골라 동행에게 보내세요.','서울 종로 산책 예시 담기','장소 이름 또는 주소','추가','홈에서 장소 찾기','이미 담은 장소예요.','이곳에 첫 장소를 담아보세요.','아래로','지도','소리'],
  en: ['Travel guide','Choose stops and send your walk to a friend.','Try a walk in Jongno, Seoul','Place or address','Add','Explore places','Already added.','Add your first stop.','Move down','Map','Audio'],
  ja: ['旅のガイド','行きたい場所を選び、旅の仲間に送りましょう。','ソウル鍾路の散歩コースを追加','場所または住所','追加','場所を探す','追加済みです。','最初の場所を追加しましょう。','下へ','地図','音声'],
  zh: ['旅行指南','选好地点后分享给旅伴。','添加首尔钟路散步示例','地点或地址','添加','探索地点','已添加。','添加第一个地点。','下移','地图','音频'],
};
const subscribeReady = () => () => {};
const example = ['경복궁','국립민속박물관','북촌문화센터'].map(name => ({name, address:'서울 종로구 ' + name}));

export default function GuideEditor() {
  const {locale, t, guide, items, write, status, setStatus, send, manual, text, download, title, setTitle} = useGuide();
  const ready = useSyncExternalStore(subscribeReady, () => true, () => false);
  const w = words[locale] || words.en;
  const [draft, setDraft] = useState('');
  function move(index: number, delta: number) {
    const next = [...items];
    const [item] = next.splice(index, 1);
    next.splice(index + delta, 0, item);
    write(next);
  }
  return <main className={css.page}>
    <section className={css.cover}>
      <h1>{title.trim() || guide[0]}</h1>
      <p>{w[1]}</p>
      <Image priority unoptimized src="/images/journey/oni-exploring-hanok-market.webp" alt="" width={820} height={550}/>
    </section>
    <section className={css.editor}>
      <h2>{w[0]} <span>{items.length} / 12</span></h2>
      <label>{guide[1]}<input disabled={!ready} maxLength={60} placeholder={guide[0]} value={title} onChange={e => setTitle(e.target.value)} /></label>
      <form onSubmit={e => {
        e.preventDefault();
        const name = draft.trim();
        if (!name) return;
        if (items.some(x => x.name === name)) return setStatus(w[6]);
        write([...items, {name}]);
        if (items.length < 12) setDraft('');
      }}>
        <input disabled={!ready} aria-label={w[3]} placeholder={w[3]} maxLength={100} value={draft} onChange={e => setDraft(e.target.value)}/>
        <button disabled={!draft.trim()}>{w[4]}</button>
      </form>
      {!items.length && <div className={css.empty}>
        <p>{w[7]}</p>
        <button disabled={!ready} onClick={() => write(example)}>＋ {w[2]}</button>
      </div>}
      <ol>{items.map((item,i) => <li key={keyOf(item)}>
        <span>{String(i+1).padStart(2,'0')}</span>
        <a href={shareText([item], locale).split('\n').pop()} target="_blank" rel="noreferrer">
          {item.name}<small>{item.story ? w[10] : item.address || w[9]} ↗</small>
        </a>
        <button disabled={i===0} aria-label={t[7]+' '+item.name} onClick={() => move(i,-1)}>↑</button>
        <button disabled={i===items.length-1} aria-label={w[8]+' '+item.name} onClick={() => move(i,1)}>↓</button>
        <button aria-label={t[6]+' '+item.name} onClick={() => write(items.filter((_,n) => n!==i))}>×</button>
      </li>)}</ol>
      <Link href="/#today-walk">{w[5]} →</Link>
      <p>{t[2]}</p>
      <div className={css.actions}>
        <button disabled={!items.length} onClick={download}>{guide[2]} ↓</button>
        <button disabled={!items.length} onClick={() => send(false)}>{t[3]}</button>
        <button disabled={!items.length} onClick={() => send(true)}>{t[11]}</button>
      </div>
      <p role="status">{status}</p>
      {manual && <textarea readOnly value={text} aria-label={t[3]} onFocus={e => e.target.select()} />}
    </section>
  </main>;
}
