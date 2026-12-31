import { RecordNotice } from '@/shared/components/RecordNotice';
import { useState } from 'react';
import { Link } from '@/i18n/navigation';
import { Artwork, useLatestDiary } from '@/features/travel-planner/public/journal';
import { KOREA_REGION_PATHS, KOREA_MAP_VIEWBOX } from '@/shared/data/koreaMapPaths';
import { compactStampName } from '@/features/stamp/public/artwork';
import { useProfileStamps } from './StampPreview';
import s from './TravelNotes.module.css';
import { footprintRegions, footprintTone, footprintTones } from './footprintModel';

const samplePages = [
  {
    title: '첫눈을 밟은 건 우리 둘',
    body: '밤새 눈이 왔다. 아무도 지나지 않은 줄 알았던 한옥 앞마당에 작은 발자국이 한 줄 나 있었다. 온이 발 옆에 내 발을 나란히 찍어 봤다.',
    art: '눈 내린 한옥 앞에 서 있는 온이',
  },
  {
    title: '한 입만 먹자고 했는데',
    body: '시장 어귀에서 갓 부친 전을 한 장 샀다. 반으로 나누니 김이 모락모락 올라왔다. 골목 끝에 닿기도 전에 우리는 한 장 더 사러 돌아갔다.',
    art: '불이 켜진 전통시장에서 전을 든 온이',
  },
];

function DiarySample() {
  const [index, turn] = useState(0);
  const page = samplePages[index];
  return (
    <section className={s.diary} aria-label="AI 그림일기">
      <div className={s.sampleArt}>
        <span role="img" aria-label={page.art} style={{ backgroundPosition: index ? '98.45% 0.92%' : '1.55% 0.92%' }} />
        <small className={s.badge}>AI 그림일기</small>
      </div>
      <div className={s.writing}>
        <div aria-live="polite">
          <h2>{page.title}</h2>
          <p>{page.body}</p>
        </div>
        <p className={s.hint}>내 여행도 이렇게 그림일기로 남길 수 있어요.</p>
        <footer>
          <Link className={s.start} href="/planner?newTrip=1">새 여행 계획하기</Link>
          <div className={s.pages} role="group" aria-label="그림일기 미리보기">
            {samplePages.map((sample, i) => (
              <button key={sample.title} type="button" aria-label={`미리보기 ${i + 1}장`}
                aria-pressed={i === index} onClick={() => turn(i)}>
                {String(i + 1).padStart(2, '0')}
              </button>
            ))}
          </div>
        </footer>
      </div>
    </section>
  );
}

export function DiaryStrip({
  failures = [],
}: {
  failures?: { label: string; retry: () => void }[];
  loading?: boolean;
}) {
  const { data, error, retry } = useLatestDiary();
  const missing = error ? [...failures, { label: '여행 일기', retry }] : failures;
  return (
    <>
      {data ? <SavedDiary key={data.jobId} data={data} /> : error || data === null ? (
        <DiarySample />
      ) : <DiarySkeleton />}
      {missing.length > 0 ? (
        <RecordNotice
          compact
          labels={missing.map(item => item.label)}
          retry={() => missing.forEach(item => { void item.retry(); })}
        />
      ) : null}
    </>
  );
}

function DiarySkeleton() {
  return <section className={`${s.diary} ${s.diarySkeleton}`} role="status" aria-label="여행 일기 불러오는 중" aria-busy="true">
    <div className={s.art} aria-hidden="true" />
    <div className={s.writing} aria-hidden="true"><i /><i /><i /><i /></div>
  </section>;
}

function SavedDiary({ data }: { data: NonNullable<ReturnType<typeof useLatestDiary>['data']> }) {
  const [index, turn] = useState(0);
  const [expanded, expand] = useState(false);
  const page = data.pages[index];
  return (
    <section className={s.diary} aria-label="여행 일기">
      <div className={s.art}>
        <Artwork key={data.jobId + index} jobId={data.jobId} page={index} art={page} />
      </div>
      <div className={s.writing}>
        <small>여행 일기　·　{data.trip.startDate.replaceAll('-', '. ')}</small>
        <div aria-live="polite">
          <h2>{page.title}</h2>
          <p className={expanded ? '' : s.excerpt}>{page.body}</p>
        </div>
        <footer>
          <button aria-expanded={expanded} onClick={() => expand(!expanded)}>
            {expanded ? '접기' : '일기 펼치기'}
          </button>
          {data.pages.length > 1 && (
            <span>
              <button aria-label="이전 장" disabled={!index} onClick={() => turn(index - 1)}>
                ←
              </button>
              {index + 1} / {data.pages.length}
              <button aria-label="다음 장" disabled={index === data.pages.length - 1} onClick={() => turn(index + 1)}>
                →
              </button>
            </span>
          )}
        </footer>
      </div>
    </section>
  );
}

const topics = [
  ['한옥 산책', /한옥|고택|한옥마을/],
  ['궁궐과 유산', /궁궐|경복궁|창덕궁|향교|서원|문화재|사찰/],
  ['자연 속 쉼', /정원|후원|숲|바다|수목원|호수/],
  ['동네의 맛', /시장|카페|찻집|맛집|반과|음식/],
] as const;
export function interests(places: string[], sounds: string[]) {
  return topics
    .map(([name, match]) => ({ name, count: [...places, ...sounds].filter((t) => match.test(t)).length }))
    .filter((t) => t.count)
    .sort((a, b) => b.count - a.count)
    .slice(0, 3);
}
export function TravelNotes({ places, sounds, ready }: { places: string[]; sounds: string[]; ready: boolean }) {
  const { book } = useProfileStamps();
  const { stamps, counts, regionOf } = book ? footprintRegions(book) : { stamps: [], counts: new Map<string, number>(), regionOf: () => '' };
  const visited = new Set(counts.keys());
  const [selected, set] = useState('');
  const active = visited.has(selected) ? selected : regionOf(stamps[0]?.code);
  const tags = interests(places, sounds);
  return (
    <div className={s.notes}>
      {book && (
        <section>
          <h2>나의 한옥 발자취</h2>
          <div className={s.atlas}>
            <svg viewBox={KOREA_MAP_VIEWBOX} aria-label="지역별 획득 인장 지도" role="img">
              {KOREA_REGION_PATHS.map((r) => (
                <g
                  key={r.id}
                  onClick={() => visited.has(r.id) && set(r.id)}
                  style={{ cursor: visited.has(r.id) ? 'pointer' : 'default' }}
                >
                  <path
                    d={r.d}
                    fill={footprintTone(counts.get(r.id) ?? 0)}
                    stroke="white"
                    strokeWidth="5"
                  />
                  {active === r.id && (
                    <circle cx={r.centroid.x} cy={r.centroid.y} r="13" stroke="white" strokeWidth="7" fill="#303936" />
                  )}
                  <title>{r.label} · 획득 인장 {counts.get(r.id) ?? 0}개</title>
                </g>
              ))}
            </svg>
            <div className={s.regionChoices} role="group" aria-label="방문 지역 선택">
              {visited.size ? (
                Array.from(visited).map((id) => (
                  <button key={id} aria-pressed={id === active} onClick={() => set(id)}>
                    {KOREA_REGION_PATHS.find((r) => r.id === id)?.shortLabel}<span>{counts.get(id)}</span>
                  </button>
                ))
              ) : (
                <Link href="/stamps">첫 방문 도장 찍기 →</Link>
              )}
            </div>
          </div>
          <div className={s.legend} aria-label="획득 인장 수에 따른 색 농도">
            <span>획득 인장</span>{footprintTones.map((tone, i) => <span key={tone}><i style={{ background: tone }} />{i === 3 ? '3+' : i}</span>)}
          </div>
          <div aria-live="polite">
            {stamps
              .filter((t) => regionOf(t.code) === active)
              .map((t) => (
                <Link
                  className={s.visit}
                  key={t.code}
                  href={'/map?mode=info&id=' + encodeURIComponent(t.triggerPlaceId!)}
                >
                  {compactStampName(t.code, t.name)}
                  <small>
                    {t.collectedAt && new Date(t.collectedAt).toLocaleDateString('ko-KR', { timeZone: 'Asia/Seoul' })}{' '}
                    ↗
                  </small>
                </Link>
              ))}
          </div>
        </section>
      )}
      {ready && (
        <section className={s.taste}>
          <h2>나의 여행 취향</h2>
          <small>
            북마크 {places.length}곳 · 담은 소리 {sounds.length}편 기준
          </small>
          {tags.length ? (
            <>
              <h3>
                {tags[0].name}에<br />
                마음이 가는 요즘
              </h3>
              {tags.map((t) => (
                <div className={s.bar} key={t.name}>
                  {t.name}
                  <i style={{ width: (100 * t.count) / tags[0].count + '%' }} />
                  <small>{t.count}건</small>
                </div>
              ))}
              <Link
                href={
                  '/journey?query=' +
                  encodeURIComponent(tags.map((t) => t.name).join(', ') + '을 즐길 수 있는 여행지를 추천해 줘')
                }
              >
                이 취향으로 여정 찾기 →
              </Link>
            </>
          ) : (
            <p>마음에 드는 장소와 소리를 담으면 자주 고른 주제를 보여드려요.</p>
          )}
        </section>
      )}
    </div>
  );
}
