import Image from 'next/image';
import { useState } from 'react';
import { Link } from '@/i18n/navigation';
import { useRecentExplorations } from '@/features/journey-curator/presentation/hooks/useRecentExplorations';
import type { PlannerServices } from '../application/planner';
import { blank, dateAt, label, minutes, time, visits, type Plan, type Place } from '../domain/plan';
import { Sheet, Photo, Icon } from './Parts';
import s from './Planner.module.css';

function Calendar({
  plan,
  selected,
  choose,
}: {
  plan: Plan;
  selected?: number;
  choose: (index: number) => void;
}) {
  const [month, set] = useState(dateAt(plan.start, selected ?? 0).slice(0, 7));
  const start = month + '-01',
    date = new Date(start);
  const end = dateAt(plan.start, plan.days - 1);
  const next = dateAt(start, 31).slice(0, 7);
  const count = new Date(dateAt(next + '-01', -1)).getUTCDate();
  const offset = date.getUTCDay();
  return (
    <div className={s.month}>
      <h3>
        {month.slice(0, 4)}년 {+month.slice(-2)}월
        {month > plan.start.slice(0, 7) && (
          <button onClick={() => set(dateAt(start, -1).slice(0, 7))}>이전 달</button>
        )}
        {month < end.slice(0, 7) && <button onClick={() => set(next)}>다음 달</button>}
      </h3>
      <div>
        {[...'일월화수목금토'].map((d) => (
          <small key={d}>{d}</small>
        ))}
        {Array.from({ length: count }, (_, i) => {
          const index = (Date.parse(start) - Date.parse(plan.start)) / 86400000 + i;
          const active = index >= 0 && index < plan.days;
          if (selected !== undefined && (index < -6 || index >= plan.days + 6)) return null;
          return (
            <button
              key={i}
              style={{ gridColumn: ((i + offset) % 7) + 1 }}
              disabled={!active}
              aria-pressed={selected === index}
              onClick={() => choose(index)}
            >
              {i + 1}
              {selected === undefined && active && <small>{index + 1}일차</small>}
            </button>
          );
        })}
      </div>
    </div>
  );
}
type View = 'oni' | 'history' | 'thread' | 'place' | 'today' | 'answer' | 'calendar';
type Props = {
  plan: Plan;
  day: number;
  screen: 'oni' | 'history' | 'place';
  catalog: Place[];
  services: PlannerServices;
  close: () => void;
  search: () => void;
  apply: (plan: Plan, day: number, message: string) => void;
};
function useExplorations(services: PlannerServices) {
  const recent = useRecentExplorations();
  const [notice, set] = useState('');
  async function load(id: string) {
    set('장소를 찾고 있어요.');
    try {
      const results = await services.places(id);
      set(results.length ? '' : '추천 장소가 없어요.');
      return results;
    } catch {
      set('대화를 열지 못했어요. 다시 시도해 주세요.');
      return [];
    }
  }
  return { recent, notice, load };
}
export function Oni({ screen, plan, day, catalog, services, apply, search, close }: Props) {
  const [view, show] = useState<View>(screen);
  const sample = plan.id === 'jeonju';
  const [text, type] = useState('');
  const [checked, check] = useState([true, true]);
  const [title, name] = useState('한옥마을 동쪽으로 걷기');
  const [places, setPlaces] = useState([catalog[6], catalog[5], catalog[7]]);
  const [place, pick] = useState(catalog[5]);
  const [target, select] = useState(sample ? Math.min(2, plan.days - 1) : day);
  const [start, arrive] = useState(600),
    [stay, duration] = useState(50);
  const [expand, toggle] = useState('');
  const [alert, notify] = useState('');
  const history = useExplorations(services);
  const pair: Place[] = [
    { ...catalog[5], category: '골목 산책', point: [29.7, 27.5] },
    { ...catalog[7], photo: 3, category: '강변 정자', point: [63.1, 62.5] },
  ];
  const chosen = pair.filter((_, i) => checked[i]);
  const span =
    label(plan.start, 0) +
    ' – ' +
    (plan.start.slice(0, 7) === dateAt(plan.start, plan.days - 1).slice(0, 7)
      ? +dateAt(plan.start, plan.days - 1).slice(-2) + '일'
      : label(plan.start, plan.days - 1));
  function insert(items: Place[], i: number, batch: boolean) {
    const stops = items.map((p, n) => ({
      ...blank(p, i, [], crypto.randomUUID()),
      start: batch ? 600 + n * 60 : start,
      duration: batch ? (p === pair[0] ? 50 : 30) : stay,
    }));
    const keep = plan.stops.filter(
      (v) => !(v.id === 'sample-5' && v.day === i && items.some((p) => p.name === v.name)),
    );
    const updated = [...keep, ...stops].sort((a, b) => a.day - b.day || a.start - b.start);
    apply(
      { ...plan, stops: updated },
      i,
      items.length === 2 ? '두 곳을 추가했어요' : items[0].name + ' 추가했어요',
    );
  }
  function thread(second = false) {
    name(second ? '전주에서 쉬어 갈 곳' : '한옥마을 동쪽으로 걷기');
    setPlaces(second ? [catalog[10], catalog[11]] : [catalog[6], catalog[5], catalog[7]]);
    show('thread');
  }
  const question = '가볍게 걷는 코스 추천해 줘';
  if (view === 'oni' || view === 'answer') {
    const answer = view === 'answer';
    return (
      <Sheet variant="drawer" title="온이와 대화하기" close={close}>
        <div className={s.chatTop}>
          <button onClick={() => (answer ? show('oni') : close())}>
            {answer ? '〈  처음으로' : '닫기'}
          </button>
          <button onClick={() => show('history')}>
            이전 대화 <Icon name="right" />
          </button>
        </div>
        <div className={s.hero}>
          <Image src="/planner/oni.png" alt="온이" width={86} height={86} />
          <strong>{plan.title}</strong>
          <h2>{answer ? '골목에서 강가까지' : '어떤 여행을 만들까요?'}</h2>
          <small>
            {span}　·　{plan.days}일간의 여행
          </small>
        </div>
        {answer ? (
          <>
            <b className={s.bubble}>{question}</b>
            <p>
              벽화 골목을 걷고 강가에서 쉬어 가요.
              <br />
              가고 싶은 곳만 골라도 좋아요.
            </p>
            <div>
              {pair.map((p, i) => (
                <button
                  className={s.suggestion}
                  key={p.name}
                  aria-pressed={checked[i]}
                  onClick={() => check(checked.map((v, n) => (n === i ? !v : v)))}
                >
                  <span>
                    {p.name}
                    <small>
                      {p.category}　·　{i ? 30 : 50}분
                    </small>
                  </span>
                  <b>{checked[i] ? '✓' : '＋'}</b>
                </button>
              ))}
            </div>
            <small>
              {chosen.length === 2
                ? '두 곳　·　도보 10분 포함 1시간 30분'
                : chosen.length
                  ? '한 곳　·　' + (checked[0] ? 50 : 30) + '분'
                  : '장소를 선택해 주세요.'}
            </small>
            <button className={s.primary} disabled={!chosen.length} onClick={() => show('calendar')}>
              {chosen.length === 2 ? '두 곳' : '한 곳'} 추가할 날짜 선택
            </button>
            <small>선택한 장소와 시간만 일행에게 공유돼요.</small>
            <button className={s.again} onClick={() => show('oni')}>
              다시 물어보기
            </button>
          </>
        ) : (
          <>
            <div className={s.prompts}>
              {sample ? (
                <>
                  <button onClick={() => show('answer')}>
                    {question}
                    <Icon name="right" />
                  </button>
                  <button onClick={() => thread()}>
                    한옥마을 동쪽으로 걷기
                    <Icon name="right" />
                  </button>
                </>
              ) : (
                <Link href="/journey">
                  온이와 여행 계획하기
                  <Icon name="right" />
                </Link>
              )}
              <button onClick={() => show('today')}>
                오늘 일정과 출발 알림 보기
                <Icon name="right" />
              </button>
            </div>
            <form
              className={s.ask}
              onSubmit={(e) => {
                e.preventDefault();
                e.currentTarget.querySelector('a')?.click();
              }}
            >
              <input
                value={text}
                onChange={(e) => type(e.target.value)}
                placeholder="온이에게 물어보세요"
                maxLength={500}
              />
              <Link
                aria-label="온이에게 보내기"
                href={{ pathname: '/journey', query: { query: text.trim() } }}
                target="_blank"
                rel="noopener"
              >
                <Icon name="send-oni" />
              </Link>
            </form>
          </>
        )}
      </Sheet>
    );
  }
  if (view === 'calendar')
    return (
      <Sheet variant="calendar" title="어느 날에 담을까요?" close={close}>
        <button className={s.recommend} onClick={() => show('answer')}>
          〈　추천
        </button>
        <h2>어느 날에 담을까요?</h2>
        <small>
          {plan.title}　·　{span}
        </small>
        <Calendar plan={plan} choose={(i) => insert(chosen, i, true)} />
        <small>여행 기간 안에서 날짜를 선택하면 일정에 담겨요.</small>
      </Sheet>
    );
  if (view === 'today') {
    const [first, next] = visits(plan, day);
    return (
      <Sheet variant="compact" title={'오늘의 여정　·　' + label(plan.start, day)} close={close}>
        {first ? (
          <>
            <div className={s.soft}>
              {time(first.start + Math.min(first.duration, 15))}　{first.name}에서 머물 시간이에요
            </div>
            {next && (
              <p>
                {time(first.start + first.duration)} 출발　·　{first.mode} {minutes(first.travel)}　→　
                {next.name}
              </p>
            )}
            <button
              className={s.soft}
              onClick={() => {
                const alarm =
                  Date.parse(dateAt(plan.start, day) + 'T00:00:00+09:00') +
                  (first.start + first.duration - 10) * 60000;
                const wait = alarm - Date.now();
                if (wait < 0 || wait > 2147483647 || !('Notification' in window)) {
                  notify('이 기기에서 해당 날짜의 알림을 설정할 수 없어요.');
                  return;
                }
                void Notification.requestPermission()
                  .then((p) => {
                    if (p !== 'granted') {
                      notify('알림 권한을 확인해 주세요.');
                      return;
                    }
                    window.setTimeout(() => new Notification(first.name + ' 출발 10분 전이에요.'), wait);
                    notify('이 탭을 열어 두면 출발 10분 전에 알려 드려요.');
                  })
                  .catch(() => notify('알림 권한을 확인해 주세요.'));
              }}
            >
              출발 10분 전 알림 받기
            </button>
            {alert && <small role="status">{alert}</small>}
          </>
        ) : (
          <p>아직 일정이 없어요.</p>
        )}
        <button className={s.primary} onClick={() => show('history')}>
          온이와 나눈 대화 보기
        </button>
      </Sheet>
    );
  }
  if (view === 'history') {
    const has = sample || history.recent.length > 0;
    return (
      <Sheet title="내 탐색 기록" close={close}>
        <div className={s.records}>
          <Image
            src={has ? '/planner/profile.png' : '/planner/empty-oni.png'}
            width={94}
            height={94}
            alt="온이"
          />
          <h2>{has ? '온이와 나눈 대화' : '아직 나눈 대화가 없어요'}</h2>
          {!has ? (
            <>
              <small>온이와 찾은 장소를 일정에 담을 수 있어요.</small>
              <Link className={s.soft} href="/journey">
                첫 대화를 시작해 볼까요?
              </Link>
              <button className={s.soft} onClick={search}>
                관광지 검색
              </button>
            </>
          ) : (
            <>
              {sample &&
                ['한옥마을 동쪽으로 걷기', '전주에서 쉬어 갈 곳'].map((t, i) => (
                  <button className={s.row} key={t} onClick={() => thread(!!i)}>
                    <span>
                      {t}
                      <small>추천 장소 {3 - i}곳</small>
                    </span>
                    <Icon name="next-green" />
                  </button>
                ))}
              {history.recent.map((item) => (
                <button
                  className={s.row}
                  key={item.explorationId}
                  onClick={async () => {
                    const rows = await history.load(item.explorationId);
                    if (rows.length) {
                      name(item.title);
                      setPlaces(rows);
                      show('thread');
                    }
                  }}
                >
                  <span>
                    {item.title}
                    <small>추천 장소 {item.candidateCount}곳</small>
                  </span>
                  <Icon name="right" />
                </button>
              ))}
              <small>{history.notice || '대화 내용은 나만 볼 수 있어요.'}</small>
            </>
          )}
        </div>
      </Sheet>
    );
  }
  if (view === 'thread')
    return (
      <Sheet title="대화 속 장소" close={() => show('history')}>
        <h2 className={s.thread}>{title}</h2>
        {sample && title === '한옥마을 동쪽으로 걷기' && (
          <>
            <p>“산책하면서 사진도 찍고 싶어.”</p>
            <strong>향교에서 벽화마을을 거쳐 한벽당까지 어때요?</strong>
          </>
        )}
        <div className={s.threadPlaces}>
          {places.map((p, i) => (
            <button
              key={i}
              onClick={() => {
                pick(p);
                show('place');
              }}
            >
              <Photo place={p} />
              {p.name}
              <Icon name="next-green" />
            </button>
          ))}
        </div>
        <small style={{ textAlign: 'center' }}>장소만 동행에게 공유돼요.</small>
      </Sheet>
    );
  return (
    <Sheet
      title="일정에 담기"
      close={() => (expand ? toggle('') : screen === 'place' ? close() : show('thread'))}
    >
      <div className={s.when}>
        <h2>{place.name}</h2>
        <small>산책　·　온이의 추천</small>
        <button onClick={() => toggle(expand === 'date' ? '' : 'date')}>
          방문 날짜
          <b>
            {target + 1}일차　{label(plan.start, target)} {label(plan.start, target, true).split(' ')[1]}
          </b>
          <Icon name="down" />
        </button>
        {expand === 'date' ? (
          <>
            <Calendar
              plan={plan}
              selected={target}
              choose={(i) => {
                select(i);
                toggle('');
              }}
            />
            <small>날짜를 누르면 방문 일정에 반영돼요.</small>
          </>
        ) : (
          <>
            <button onClick={() => toggle(expand === 'time' ? '' : 'time')}>
              시작 시각<b>{time(start)}</b>
              <Icon name="down" />
            </button>
            <button onClick={() => toggle(expand === 'stay' ? '' : 'stay')}>
              머무는 시간<b>{minutes(stay)}</b>
              <Icon name="down" />
            </button>
            {expand && (
              <div className={s.times}>
                {(expand === 'time' ? [600, 660, 690] : [30, 50, 60, 90]).map((n) => (
                  <button
                    key={n}
                    onClick={() => {
                      if (expand === 'time') arrive(n);
                      else duration(n);
                      toggle('');
                    }}
                  >
                    {expand === 'time' ? time(n) : minutes(n)}
                  </button>
                ))}
              </div>
            )}
            <p>
              방문 종료<strong>{time(start + stay)}</strong>
            </p>
          </>
        )}
      </div>
      {expand !== 'date' && (
        <button
          className={s.primary}
          style={{ marginTop: 'auto' }}
          onClick={() => insert([place], target, false)}
        >
          {target + 1}일차에 추가
        </button>
      )}
    </Sheet>
  );
}
