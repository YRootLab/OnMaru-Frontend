'use client';

import { useState } from 'react';
import Link from 'next/link';
import { CRAFT_SCENES, type CraftSceneId } from '../domain/craftEthos';
import styles from './CraftMind.module.css';

function CraftDrawing({ scene }: { scene: CraftSceneId }) {
  return (
    <svg className={styles.drawing} viewBox="0 0 720 490" role="img" aria-label={scene === 'site' ? '산과 물 사이에 집의 자리를 살피는 개념도' : scene === 'timber' ? '나뭇결과 맞춤을 관찰하는 개념도' : '한옥을 짓고 고치며 이어가는 시간을 나타낸 개념도'}>
      <defs>
        <pattern id="craft-grid" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="currentColor" strokeOpacity=".11" /></pattern>
      </defs>
      <rect width="720" height="490" fill="url(#craft-grid)" />
      {scene === 'site' && <>
        <path className={styles.landLine} d="M-10 202Q80 92 155 139T315 123T502 133T730 108" />
        <path className={styles.landLineSoft} d="M-20 227Q82 121 159 163T310 151T510 153T740 133" />
        <path className={styles.river} d="M-30 410Q120 310 278 370T556 366T758 320" />
        <path className={styles.riverSoft} d="M-30 436Q120 336 278 396T556 392T758 346" />
        <path className={styles.house} d="M252 293Q352 243 458 293M275 292V367H435V292M322 368V309H388V368" />
        <circle className={styles.focusRing} cx="355" cy="316" r="126" />
        <circle className={styles.focusDot} cx="355" cy="316" r="6" />
        <text className={styles.drawingLabel} x="60" y="90">MOUNTAIN / 산</text>
        <text className={styles.drawingLabel} x="540" y="440">RIVER / 물</text>
        <text className={styles.drawingLabelAccent} x="453" y="267">PLACE / 터</text>
      </>}
      {scene === 'timber' && <>
        <path className={styles.woodA} d="M88 186H336V225H388V265H336V304H88Z" />
        <path className={styles.woodB} d="M632 186H440V225H493V265H440V304H632Z" />
        <path className={styles.woodGrain} d="M113 208Q193 224 299 203M113 245Q204 228 323 246M113 281Q209 266 305 288M479 203Q540 216 608 199M507 250Q556 238 611 252M473 285Q550 276 612 287" />
        <path className={styles.measureLine} d="M391 160V331M433 160V331M391 347H433" />
        <text className={styles.drawingLabel} x="88" y="357">GRAIN / 결</text>
        <text className={styles.drawingLabelAccent} x="365" y="396">JOINT / 맞춤</text>
      </>}
      {scene === 'care' && <>
        <path className={styles.timeLine} d="M82 367H644" />
        {[175, 360, 545].map((x) => <circle className={styles.timePoint} key={x} cx={x} cy="367" r="8" />)}
        <path className={styles.house} d="M93 256Q175 206 257 256M113 255V325H237V255M149 325V271H201V325" />
        <path className={styles.houseSoft} d="M277 256Q360 206 443 256M297 255V325H423V255M334 325V271H387V325" />
        <path className={styles.house} d="M462 256Q545 206 628 256M482 255V325H608V255M519 325V271H572V325" />
        <path className={styles.repairMark} d="M390 227L413 205M517 254L543 234" />
        <text className={styles.drawingLabel} x="138" y="420">BUILD / 짓다</text>
        <text className={styles.drawingLabelAccent} x="326" y="420">REPAIR / 고치다</text>
        <text className={styles.drawingLabel} x="512" y="420">PASS ON / 잇다</text>
      </>}
    </svg>
  );
}

export default function ArchitectureLab() {
  const [activeId, setActiveId] = useState<CraftSceneId>('site');
  const active = CRAFT_SCENES.find((item) => item.id === activeId)!;

  return (
    <section id="architecture" className={styles.section} aria-labelledby="craft-title">
      <header className={styles.intro}>
        <div>
          <h2 id="craft-title">한옥을 지은 사람은<br />무엇을 먼저 보았을까.</h2>
          <p className={styles.english}>The mind behind the house.</p>
        </div>
        <p>한옥의 구조를 이해하는 또 하나의 길은 그것을 지은 사람의 판단을 따라가는 것입니다. 대목장의 손은 땅과 재료를 살피고, 여러 사람의 기술을 모아 집을 세웠습니다.</p>
      </header>

      <div className={styles.workspace}>
        <div className={styles.tabs} role="tablist" aria-label="대목장의 세 가지 판단">
          {CRAFT_SCENES.map((item, index) => (
            <button type="button" role="tab" key={item.id} id={`craft-tab-${item.id}`} aria-selected={activeId === item.id} aria-controls="craft-panel" onClick={() => setActiveId(item.id)}>
              <span>{String(index + 1).padStart(2, '0')}</span><strong>{item.label}</strong><small>{item.english}</small>
            </button>
          ))}
        </div>
        <div id="craft-panel" className={styles.panel} role="tabpanel" aria-labelledby={`craft-tab-${activeId}`}>
          <div className={styles.visual} key={activeId}><CraftDrawing scene={activeId} /><span className={styles.visualCaption}>대목장의 판단을 이해하기 위한 편집 개념도</span></div>
          <div className={styles.copy}>
            <span className={styles.marker}>DAEMOKJANG / 대목장</span>
            <h3>{active.title}</h3>
            <p className={styles.lead}>{active.lead}</p>
            <p className={styles.detail}>{active.detail}</p>
            <blockquote>{active.observation}<cite>온마루의 해석</cite></blockquote>
            <a href={active.href} target="_blank" rel="noreferrer">근거 자료 · {active.source} ↗</a>
          </div>
        </div>
      </div>

      <div className={styles.afterword}>
        <p>이 세 장면은 유네스코가 기록한 대목장의 기획·목재 선택·전승과 수리의 일을 바탕으로 엮은 에디토리얼입니다. 모든 시대와 지역의 집이 같은 순서로 지어졌다는 뜻은 아닙니다.</p>
        <a href="https://whc.unesco.org/en/list/1324" target="_blank" rel="noreferrer">하회와 양동 마을의 배치 읽기 ↗</a>
      </div>

      <blockquote className={styles.reflection}>
        <p>나무가 가진 결을 살피고, 땅의 모양 앞에서 서두르지 않는 마음. 저는 그 섬세한 노동에서 선조의 지혜와 하나님이 주신 자연의 질서를 향한 경외를 함께 떠올립니다.</p>
        <cite>온마루의 신앙적 묵상 · 역사적 사실에 대한 주장과 구분합니다.</cite>
      </blockquote>

      <div className={styles.bridge}>
        <p>처마의 햇빛, 나무 결구, 일곱 켜의 구조는 기존 한옥마루에서 직접 체험할 수 있습니다.</p>
        <Link href="/hanok#hanok-structure">한옥마루 3D 구조 체험 열기 ↗</Link>
      </div>
    </section>
  );
}
