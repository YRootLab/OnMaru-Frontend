import Link from 'next/link';
import { useState } from 'react';
import { conflicts, dayColor, label, minutes, summary, time, visits, type Plan } from '../domain/plan';
import { Icon, Sheet } from './Parts';
import s from './Planner.module.css';
import { type ReactNode } from 'react';
import Image from 'next/image';
import type { Page, Trip } from '@/features/planner/application/planner';
import { fromAccount } from '../application/account';
import { savedPlan } from '../exports/application/port';
import { findEditableTrip, exportApi, type Journey, type ExportRef, type ReviewSnapshot } from '../exports';
import { useCommand, useExportDetail, useResource } from '../exports/presentation/useExports';
import { ReviewDialog } from './ReviewDialog';
import { SavedMap } from './PlannerMap';
import { WalkLeg } from './WalkLeg';
import { Photo } from './Parts';
import r from './Review.module.css';
import { AccountDiary } from './Diary';

type ReviewProps = {
  plan: Plan;
  day: number;
  review: boolean;
  close: () => void;
  open: (day: number) => void;
  next: () => void;
  error: string;
  readonly?: boolean;
  pending?: boolean;
  snapshot?: ReviewSnapshot;
};
const range = (plan: Plan, start: number, end: number) => {
  const a = label(plan.start, start),
    b = label(plan.start, end);
  return a + (start === end ? '' : ' – ' + (a.split('월')[0] === b.split('월')[0] ? b.split(' ')[1] : b));
};
function weekData(plan: Plan, w: number, snapshot?: ReviewSnapshot) {
  const start = w * 7,
    end = Math.min(plan.days, start + 7) - 1;
  const rows = Array.from({ length: end - start + 1 }, (_, i) => {
    const day = start + i,
      items = visits(plan, day),
      stats = summary(items);
    const missing = snapshot?.days[day]?.stops.some((stop) => stop.arrivalMin === null);
    const unknown = snapshot?.days[day]?.legs?.some((leg) => leg.travelMin === null);
    return {
      day,
      items,
      ...stats,
      missing,
      unknown,
      total: stats.stay + stats.travel,
      names: items.map((v) => v.name).join(' · '),
      hours: missing ? '시간 미정' : items.length ? time(items[0].start) + ' – ' + time(stats.end) : '',
    };
  });
  const stay = rows.reduce((sum, row) => sum + row.stay, 0),
    travel = rows.reduce((sum, row) => sum + row.travel, 0);
  return {
    rows,
    stay,
    travel,
    total: stay + travel,
    count: rows.reduce((sum, row) => sum + row.items.length, 0),
    period: range(plan, start, end),
    unknown: rows.some((row) => row.unknown),
  };
}
type Week = ReturnType<typeof weekData>;
function Bar({ stay, travel, max }: { stay: number; travel: number; max: number }) {
  return (
    <span className={r.bar}>
      <i style={{ width: (100 * stay) / Math.max(1, max) + '%' }} />
      <i style={{ width: (100 * travel) / Math.max(1, max) + '%' }} />
    </span>
  );
}
export function Review({
  plan,
  day,
  review,
  close,
  open,
  next,
  error,
  readonly,
  pending,
  snapshot,
}: ReviewProps) {
  const [week, set] = useState(Math.floor(day / 7));
  const [view, show] = useState<'table' | 'pdf' | 'analysis'>('table');
  const weeks = Array.from({ length: Math.ceil(plan.days / 7) }, (_, i) => i);
  const data = weekData(plan, week, snapshot);
  const { rows, total, travel, stay, count, period } = data;
  const stops = rows.flatMap((row) => row.items);
  const start = Math.floor(Math.min(540, ...stops.map((v) => v.start)) / 60) * 60;
  const step = Math.max(60, Math.ceil((summary(stops).end - start) / 360) * 60);
  const span = step * 6.27;
  const conflict =
    !readonly && !snapshot
      ? Array.from({ length: plan.days }, (_, i) => i).find((i) => conflicts(visits(plan, i)).size)
      : undefined;
  const title = readonly ? '여행 시간표' : review ? '저장 전 검토' : '여행 계획표';
  const back = () => show('table');
  const tabs = weeks.length > 1 && (
    <div className={r.weeks}>
      {weeks.map((i) => (
        <button key={i} aria-pressed={week === i} onClick={() => set(i)}>
          {view === 'analysis'
            ? label(plan.start, i * 7, true).split(' ')[0] +
              ' – ' +
              label(plan.start, Math.min(i * 7 + 6, plan.days - 1), true).split(' ')[0]
            : i * 7 + 1 + ' – ' + Math.min(plan.days, i * 7 + 7) + '일차'}
        </button>
      ))}
    </div>
  );
  if (view === 'pdf')
    return (
      <ReviewDialog className={r.pdf} title="PDF 미리보기" close={back}>
        <header>
          <h2>PDF 미리보기</h2>
          <button onClick={back}>닫기</button>
        </header>
        <div>
          <h3>{plan.title}</h3>
          <small>
            {plan.start.slice(0, 4)}년 {period}
          </small>
          {rows.map((row) => (
            <p key={row.day}>
              <b>{label(plan.start, row.day, true).split(' ')[0]}</b>
              {row.names || '자유 일정'}
              <small>{row.hours}</small>
            </p>
          ))}
        </div>
        <small>장소와 시간만 담아요. 개인 메모는 제외해요.</small>
        <button onClick={() => window.print()}>이번 주 PDF 저장</button>
      </ReviewDialog>
    );
  if (view === 'analysis')
    return (
      <ReviewDialog className={r.analysis} title="여행 시간 분석" close={back}>
        <header>
          <h2>여행 시간 분석</h2>
          <button className={r.soft} onClick={back}>
            계획표로
          </button>
        </header>
        {tabs}
        <div className={r.columns}>
          {weeks
            .filter((i) => Math.floor(i / 2) === Math.floor(week / 2))
            .map((i) => (
              <Breakdown key={i} active={i === week} data={weekData(plan, i, snapshot)} plan={plan} />
            ))}
        </div>
      </ReviewDialog>
    );
  return (
    <ReviewDialog className={r.schedule} title={title} close={close}>
      <header>
        <button onClick={close} aria-label="뒤로">
          <Icon name="back" />
        </button>
        <h2>{title}</h2>
        {!review && (
          <button className={r.soft} onClick={() => show('pdf')}>
            PDF 저장
          </button>
        )}
      </header>
      <div className={r.summary} data-grid={!review && !readonly}>
        <div>
          <p>
            {range(plan, 0, plan.days - 1)}　·　{plan.days}일
            {review && (
              <strong>
                지출 {(snapshot?.totals.costKrw ?? summary(plan.stops).cost).toLocaleString('ko-KR')}원
              </strong>
            )}
          </p>
          {tabs}
        </div>
        {!review && !readonly && (
          <button
            className={r.total}
            aria-label="시간 분석"
            title="시간 분석"
            onClick={() => show('analysis')}
          >
            <span>
              <small>{period}</small>
              <b>{minutes(total)}</b>
              <small>{count}곳 방문</small>
            </span>
            <span>
              <Bar stay={stay} travel={travel} max={total} />
              <small>
                체류　{minutes(stay)}
                <em>이동　{data.unknown ? '미정' : minutes(travel)}</em>
              </small>
            </span>
          </button>
        )}
      </div>
      <div className={r.scale}>
        {!review && (
          <>
            <small>{!readonly && '소요 시간'}</small>
            <div>
              {Array.from({ length: 7 }, (_, i) => (
                <small key={i} style={{ left: ((i * step) / span) * 100 + '%' }}>
                  {time(start + step * i).replace(/^0/, '')}
                </small>
              ))}
            </div>
          </>
        )}
      </div>
      <div className={r.rows}>
        {rows.map((row) => {
          const { items, day, names, hours, total, travel, cost, missing } = row;
          const color = dayColor(plan, day);
          return (
            <button key={day} className={r.row} onClick={() => open(day)}>
              <span style={{ color }}>
                {day + 1}일차<small>{label(plan.start, day)}</small>
              </span>
              <span className={r.duration}>
                {!review && !readonly && !!items.length && (
                  <>
                    {minutes(total)}
                    <small>{row.unknown ? '이동 미정' : travel ? '이동 ' + minutes(travel) : ''}</small>
                  </>
                )}
              </span>
              {!items.length ? (
                <>
                  <small className={r.free}>자유 일정</small>
                  {!readonly && (
                    <b className={r.add} style={{ background: color + '20' }}>
                      추가
                    </b>
                  )}
                </>
              ) : (
                <>
                  {!review && (
                    <span className={r.timeline}>
                      {missing
                        ? '시간 미정'
                        : items.map((v) => (
                            <b
                              key={v.id}
                              style={{
                                left: ((v.start - start) / span) * 100 + '%',
                                width: (v.duration / span) * 100 + '%',
                                background: color + '24',
                              }}
                            >
                              {v.name}
                            </b>
                          ))}
                    </span>
                  )}
                  <span className={review ? r.names : r.mobile} title={names}>
                    {names}
                    <small>{hours}</small>
                    {!review &&
                      (readonly ? (
                        <span
                          className={r.mini}
                          style={{
                            background: color,
                            marginLeft: ((items[0].start - start) / span) * 100 + '%',
                            width: (Math.max(0, row.end - items[0].start) / span) * 100 + '%',
                          }}
                        />
                      ) : (
                        <Bar stay={row.stay} travel={travel} max={Math.max(180, total)} />
                      ))}
                  </span>
                  <small className={review ? r.cost : r.mobile}>
                    {review
                      ? cost
                        ? cost.toLocaleString('ko-KR') + '원'
                        : row.unknown
                          ? '이동 미정'
                          : travel
                            ? '이동 ' + minutes(travel)
                            : ''
                      : !readonly && minutes(total)}
                  </small>
                  <span className={review ? r.arrow : r.mobile}>
                    <Icon name="right" />
                  </span>
                </>
              )}
            </button>
          );
        })}
      </div>
      <footer>
        {!review && !readonly && (
          <>
            <small>이동 시간을 포함한 일정이에요.</small>
            <button className={r.mobile} onClick={() => show('analysis')}>
              ● 체류　 <em>● 이동</em>
              <small>하루 3시간 기준</small>
            </button>
          </>
        )}
        {error && <p role="alert">{error}</p>}
        {conflict !== undefined ? (
          <button className={r.soft} onClick={() => open(conflict)}>
            {conflict + 1}일차 시간 겹침 수정
          </button>
        ) : (
          <button disabled={pending} className={r.primary} onClick={next}>
            {pending ? '저장 중…' : readonly ? '플랜 편집' : review ? '내 플랜에 저장' : '저장 전 검토'}
          </button>
        )}
      </footer>
    </ReviewDialog>
  );
}
function Breakdown({ data, plan, active }: { data: Week; plan: Plan; active: boolean }) {
  const max = Math.max(180, ...data.rows.map((row) => row.total));
  return (
    <section data-active={active}>
      <div>
        <span>
          <span className={r.desktop}>{data.period}</span>
          <span className={r.mobileLabel}>총 활동 시간</span>
          <b>{minutes(data.total)}</b>
        </span>
        <span>
          방문　{data.count}곳<br />
          이동　{data.unknown ? '미정' : minutes(data.travel)}
        </span>
      </div>
      <small>
        ● 방문　　 ● 이동 <span>막대 최대 {minutes(max)}</span>
      </small>
      {data.rows.map((row) => (
        <div key={row.day}>
          <b>
            {row.day + 1}일차<small>{label(plan.start, row.day, true)}</small>
          </b>
          <div>
            {row.items.length ? (
              <>
                <b>{minutes(row.total)}</b>
                {row.items[0].name}
                {row.items.length > 1 ? ' 외 ' + (row.items.length - 1) + '곳' : ''}
                <Bar stay={row.stay} travel={row.travel} max={max} />
              </>
            ) : (
              '자유 일정'
            )}
          </div>
        </div>
      ))}
    </section>
  );
}
export { Diary } from './Diary';

type SavedProps = { plan: Plan; close: () => void; library: () => void; diary: () => void };
export function Saved({ plan, close, library, diary }: SavedProps) {
  return (
    <ReviewDialog className={r.success} close={close} title="내 플랜에 저장했어요">
      <Image src="/planner/oni.png" width={118} height={118} alt="온이" />
      <h2>내 플랜에 저장했어요</h2>
      <p>
        {plan.title}　·　{plan.days}일
      </p>
      <button onClick={library}>내 플랜에서 보기</button>
      <button onClick={diary}>여행 일기 만들기</button>
      <button onClick={close}>일정으로 돌아가기</button>
    </ReviewDialog>
  );
}

type AccountProps = {
  page: Page;
  day: number;
  open: (i: number) => void;
  library: () => void;
  refresh: () => void;
};
export function AccountReview(props: AccountProps) {
  const [screen, set] = useState<'week' | 'review'>();
  return (
    <>
      <button onClick={() => set('week')}>계획표</button>
      <button onClick={() => set('review')}>저장</button>
      {screen && (
        <AccountFlow
          {...props}
          review={screen === 'review'}
          close={() => set(undefined)}
          next={() => set('review')}
        />
      )}
    </>
  );
}
function AccountFlow({
  page,
  day,
  open,
  library,
  refresh,
  review,
  close,
  next,
}: AccountProps & { review: boolean; close: () => void; next: () => void }) {
  const [source] = useState(page);
  const { planId, planRevision } = source.meta;
  const query = useResource(planId, (signal) => exportApi.reviewPlan(planId, planRevision, signal));
  const save = useCommand((opId) => exportApi.saveExport(source.roomId, planId, planRevision, opId));
  const [journal, read] = useState(false);
  const stale = page.meta.planRevision !== planRevision;
  if (!query.data) return <Loading close={close} error={query.error} retry={query.retry} />;
  const plan = fromAccount({ ...query.data, roomId: source.roomId });
  if (save.data)
    return journal ? (
      <RemoteDiary entry={save.data} close={library} />
    ) : (
      <Saved plan={plan} close={close} library={library} diary={() => read(true)} />
    );
  if (stale)
    return (
      <Loading
        close={close}
        error="여행이 변경됐어요. 최신 일정을 다시 확인해 주세요."
        retry={() => {
          refresh();
          close();
        }}
      />
    );
  return (
    <Review
      pending={save.pending}
      snapshot={query.data}
      plan={plan}
      day={day}
      review={review}
      close={close}
      open={(i) => {
        close();
        open(i);
      }}
      error={save.error ?? ''}
      next={() => (review ? void save.run() : next())}
    />
  );
}

function Loading({ error, close, retry }: { error?: string; close: () => void; retry: () => void }) {
  return (
    <Sheet title="내 여행" close={close}>
      {error ? (
        <>
          <p role="alert">{error}</p>
          <button className={s.soft} onClick={retry}>
            다시 시도
          </button>
        </>
      ) : (
        <p role="status">여행을 불러오고 있어요.</p>
      )}
    </Sheet>
  );
}
type LibraryProps = {
  plans: Plan[];
  error: string;
  close: () => void;
  create: () => void;
  select: (p: Plan) => void;
  diary: (p: Plan) => void;
  children: ReactNode;
  loginHref?: string;
  account?: (trip: Trip) => void;
};
export function Library({
  plans,
  error,
  close,
  create,
  select,
  diary,
  children,
  loginHref,
  account,
}: LibraryProps) {
  const [cursor, setCursor] = useState<string>();
  const shelf = useResource(cursor ?? 'first', (signal) => exportApi.listExports(cursor, signal));
  const [local, setLocal] = useState<Plan>();
  const [entry, choose] = useState<Journey>();
  const [journal, setJournal] = useState(false);
  // RemoteDiary owns the detail request when reading a journal.
  const detail = useExportDetail(exportApi, journal ? undefined : entry);
  function back() {
    choose(undefined);
    setJournal(false);
    setLocal(undefined);
    shelf.retry();
  }
  if (local) return <SavedJourney plan={local} close={back} edit={() => select(local)} />;
  if (entry) {
    if (journal) return <RemoteDiary entry={entry} remaining={shelf.data?.diaryRemaining} close={back} />;
    if (!detail.data) return <Loading error={detail.error} retry={detail.retry} close={back} />;
    return <RemoteJourney snapshot={detail.data} close={back} account={account} />;
  }
  const rows = [
    ...(shelf.data?.items ?? []).map((item) => ({
      title: item.title,
      start: item.startDate,
      days: (Date.parse(item.endDate) - Date.parse(item.startDate)) / 86400000 + 1,
      id: item.exportId,
      local: false,
      view: () => choose(item),
      read: () => {
        choose(item);
        setJournal(true);
      },
      created: !!item.diary,
      cover: item.coverUrl,
    })),
    ...plans.map((p) => ({
      ...p,
      local: true,
      view: () => setLocal(p),
      read: () => diary(p),
      created: false,
      cover: null,
    })),
  ];
  const months = [...new Set(rows.map((p) => p.start.slice(0, 7)))].sort().reverse();
  return (
    <ReviewDialog title="내 플랜" close={close} className={r.library}>
      <JourneyHeader close={close} />
      <div className={r.shelf}>
        <div className={r.user}>
          <Image src="/planner/oni_mytrip.png" width={78} height={78} alt="" unoptimized />
          <div>
            <h2>나의 여행</h2>
            <small>저장한 일정과 여행 일기를 다시 볼 수 있어요.</small>
          </div>
          <button className={r.create} onClick={create}>
            새 플랜
          </button>
        </div>
        {error && <p role="alert">{error}</p>}
        {months.map((month) => (
          <section key={month}>
            <div className={r.month}>
              <h3>
                {month.slice(0, 4)}년 {Number(month.slice(5))}월
              </h3>
              <small>여행 {rows.filter((row) => row.start.startsWith(month)).length}개</small>
            </div>
            {rows
              .filter((row) => row.start.startsWith(month))
              .map((p) => (
                <div key={p.id} className={r.card}>
                  <div>
                    <div
                      className={p.cover?.startsWith('https://') ? r.cover : s.cover + ' ' + r.artwork}
                      style={
                        p.cover?.startsWith('https://')
                          ? { backgroundImage: 'url(' + JSON.stringify(p.cover) + ')' }
                          : undefined
                      }
                    />
                    <h3>{p.title}</h3>
                    <p>
                      {label(p.start, 0)} – {label(p.start, p.days - 1)}　·　{p.days}일
                      {p.local && ' · 이 브라우저'}
                    </p>
                    <button onClick={p.view}>저장한 일정 보기　›</button>
                  </div>
                  <div>
                    <div className={s.art + ' ' + r.art} />
                    <h3>온이의 여행 일기</h3>
                    <p>저장한 일정으로 그려 보는 여행</p>
                    <button onClick={p.read}>{p.created ? '여행 일기 읽기' : '여행 일기 만들기'}　›</button>
                  </div>
                </div>
              ))}
          </section>
        ))}
        {shelf.error ? (
          <p role="alert">
            {shelf.error} {loginHref && <Link href={loginHref}>로그인</Link>}{' '}
            <button className={r.soft} onClick={shelf.retry}>
              다시 시도
            </button>
          </p>
        ) : !shelf.data ? (
          <p role="status">저장된 여행을 불러오고 있어요.</p>
        ) : (
          !rows.length && <p>아직 저장한 여행이 없어요.</p>
        )}
        {cursor && (
          <button className={r.soft} onClick={() => setCursor(undefined)}>
            처음으로
          </button>
        )}
        {shelf.data?.nextCursor && (
          <button className={r.soft} onClick={() => setCursor(shelf.data?.nextCursor ?? undefined)}>
            다음 목록
          </button>
        )}
        {children}
      </div>
    </ReviewDialog>
  );
}
function JourneyHeader({ close }: { close: () => void }) {
  return (
    <header className={r.shelfHeader}>
      <Link href="/" aria-label="온마루 홈">
        <Image src="/planner/logo.png" width={40} height={40} alt="" />
      </Link>
      <Link href="/map">지도마루</Link>
      <button onClick={close}>여행 플래너</button>
      <Link href="/mypage">여행과 활동</Link>
    </header>
  );
}
function RemoteJourney({
  snapshot,
  close,
  account,
}: {
  snapshot: ReviewSnapshot;
  close: () => void;
  account?: LibraryProps['account'];
}) {
  const plan = savedPlan(snapshot);
  const [editing, setEditing] = useState(false);
  const source = useResource(editing ? plan.id : '', (signal) => findEditableTrip(plan.id, signal));
  if (editing)
    return (
      <Sheet title="플랜 편집" close={() => setEditing(false)}>
        {source.error ? (
          <>
            <p role="alert">{source.error}</p>
            <button className={s.soft} onClick={source.retry}>
              다시 시도
            </button>
          </>
        ) : source.data === null ? (
          <p>편집 가능한 원본이 없어요. 저장한 일정은 계속 볼 수 있어요.</p>
        ) : source.data ? (
          <>
            <p>저장한 여행은 그대로 두고 공동 편집 중인 최신 일정을 열어요.</p>
            <button className={s.primary} onClick={() => account?.(source.data!)}>
              원본 열기
            </button>
          </>
        ) : (
          <p role="status">편집 가능한 원본을 찾고 있어요.</p>
        )}
      </Sheet>
    );
  return <SavedJourney plan={plan} close={close} edit={() => setEditing(true)} snapshot={snapshot} />;
}
function SavedJourney({
  plan,
  close,
  edit,
  snapshot,
}: {
  snapshot?: ReviewSnapshot;
  plan: Plan;
  close: () => void;
  edit: () => void;
}) {
  const [day, setDay] = useState(0),
    [table, show] = useState(false);
  const days = Array.from({ length: plan.days }, (_, i) => i);
  if (table)
    return (
      <Review
        readonly
        snapshot={snapshot}
        plan={plan}
        day={day}
        review={false}
        error=""
        close={() => show(false)}
        open={(i) => {
          setDay(i);
          show(false);
        }}
        next={edit}
      />
    );
  return (
    <ReviewDialog className={r.detail} close={close} title="저장한 여정">
      <header>
        <button onClick={close}>‹　내 여행</button>
        <button className={r.primary} onClick={edit}>
          플랜 편집
        </button>
      </header>
      <div className={r.detailBody}>
        <div className={r.trip}>
          <header>
            <h2>{plan.title}</h2>
            <button className={r.soft} onClick={() => show(true)}>
              시간표
            </button>
          </header>
          <small>
            {label(plan.start, 0)} – {label(plan.start, plan.days - 1)}　·　{plan.days}일
          </small>
          <div className={r.tabs}>
            {days.map((i) => (
              <button key={i} aria-pressed={i === day} onClick={() => setDay(i)}>
                <small>{label(plan.start, i, true).split(' ')[1]}</small>
                {label(plan.start, i, true).split(' ')[0].split('.')[1]}
              </button>
            ))}
          </div>
          {days.slice(day).map((i) => {
            const items = visits(plan, i),
              stats = summary(items);
            return (
              <section key={i}>
                {i !== day && (
                  <b>
                    {i + 1}일차　{label(plan.start, i)}
                  </b>
                )}
                {items.map((stop, index) => (
                  <div key={stop.id}>
                    <div className={r.visit} id={'saved-visit-' + stop.id}>
                      <Photo place={stop} />
                      <span>
                        <b>{stop.name}</b>
                        <small>
                          {stop.category}　·　{minutes(stop.duration)}
                        </small>
                      </span>
                      <b>
                        {snapshot?.days[i].stops[index]?.arrivalMin === null ? (
                          '시간 미정'
                        ) : (
                          <>
                            {time(stop.start)}
                            <small>{time(stop.start + stop.duration)}</small>
                          </>
                        )}
                      </b>
                    </div>
                    {index < items.length - 1 && (
                      <span className={r.leg}>
                        {snapshot?.days[i].legs?.find((leg) => leg.fromStopId === stop.id)?.travelMin === null ? (
                          <WalkLeg from={stop} to={items[index + 1]} />
                        ) : (
                          stop.mode + ' ' + minutes(stop.travel)
                        )}
                      </span>
                    )}
                  </div>
                ))}
                {items.length ? (
                  <p>
                    {snapshot?.days[i].stops.some((stop) => stop.arrivalMin === null)
                      ? '시간 미정'
                      : time(items[0].start) + ' 출발　―　' + time(stats.end) + ' 종료'}
                    <small>
                      {items.length}곳 방문　·　이동{' '}
                      {snapshot?.days[i].legs?.some((leg) => leg.travelMin === null)
                        ? '미정'
                        : minutes(stats.travel)}
                    </small>
                  </p>
                ) : (
                  <p>자유 일정</p>
                )}
              </section>
            );
          })}
        </div>
        <div className={r.route}>
          <SavedMap
            plan={plan}
            day={day}
            showNext
            onSelect={(stop) => {
              setDay(stop.day);
              document.getElementById('saved-visit-' + stop.id)?.scrollIntoView({ block: 'nearest' });
            }}
          />
        </div>
      </div>
    </ReviewDialog>
  );
}
function RemoteDiary({
  entry,
  remaining,
  close,
}: {
  entry: ExportRef & Partial<Journey>;
  remaining?: number | null;
  close: () => void;
}) {
  const detail = useExportDetail(exportApi, entry);
  const shelf = useResource(remaining === undefined ? 'quota' : '', (signal) =>
    exportApi.listExports(undefined, signal),
  );
  if (!detail.data) return <Loading close={close} error={detail.error} retry={detail.retry} />;
  if (remaining === undefined && !shelf.data)
    return <Loading close={close} error={shelf.error} retry={shelf.retry} />;
  return (
    <AccountDiary
      plan={savedPlan(detail.data)}
      entry={entry}
      close={close}
      remaining={remaining ?? shelf.data?.diaryRemaining ?? null}
    />
  );
}
