import { usePlannerLocale } from './locale';
import Image from 'next/image';
import { useState } from 'react';
import { Link } from '@/i18n/navigation';
import { useRecentExplorations } from '@/features/journey-curator/public/history';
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
  const ui = usePlannerLocale();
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
        {month.slice(0, 4)}{ui.t("년")} {+month.slice(-2)}{ui.t("월")}
        {month > plan.start.slice(0, 7) && (
          <button onClick={() => set(dateAt(start, -1).slice(0, 7))}>{ui.t("이전 달")}</button>
        )}
        {month < end.slice(0, 7) && <button onClick={() => set(next)}>{ui.t("다음 달")}</button>}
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
              {selected === undefined && active && <small>{ui.day(index + 1)}</small>}
            </button>
          );
        })}
      </div>
    </div>
  );
}
type View = 'oni' | 'history' | 'thread' | 'place' | 'today';
type Props = {
  plan: Plan;
  day: number;
  screen: 'oni' | 'history';
  services: PlannerServices;
  close: () => void;
  search: () => void;
  apply: (plan: Plan, day: number, message: string) => void;
};
function useExplorations(services: PlannerServices) {
  const ui = usePlannerLocale();
  const recent = useRecentExplorations();
  const [notice, set] = useState('');
  async function load(id: string) {
    set('장소를 찾고 있어요.');
    try {
      const results = await services.places(id);
      set(results.length ? '' : ui.t('추천 장소가 없어요.'));
      return results;
    } catch {
      set('대화를 열지 못했어요. 다시 시도해 주세요.');
      return [];
    }
  }
  return { recent, notice, load };
}
export function Oni({ screen, plan, day, services, apply, search, close }: Props) {
  const ui = usePlannerLocale();
  const [view, show] = useState<View>(screen);

  const [text, type] = useState('');
  const [title, name] = useState('');
  const [places, setPlaces] = useState<Place[]>([]);
  const [place, pick] = useState<Place>();
  const [target, select] = useState(day);
  const [start, arrive] = useState(600),
    [stay, duration] = useState(50);
  const [expand, toggle] = useState('');
  const [alert, notify] = useState('');
  const history = useExplorations(services);

  const span =
    ui.label(plan.start, 0) +
    ' – ' +
    (plan.start.slice(0, 7) === dateAt(plan.start, plan.days - 1).slice(0, 7)
      ? +dateAt(plan.start, plan.days - 1).slice(-2) + ui.t('일')
      : ui.label(plan.start, plan.days - 1));
  function insert(item: Place) {
    const stop = { ...blank(item, target, [], crypto.randomUUID()), start, duration: stay };
    const stops = [...plan.stops, stop].sort((a, b) => a.day - b.day || a.start - b.start);
    apply({ ...plan, stops }, target, item.name + ui.t(' 추가했어요'));
  }
  if (view === 'oni') {
    return (
      <Sheet variant="drawer" title={ui.t("온이와 대화하기")} close={close}>
        <div className={s.chatTop}>
          <button onClick={close}>{ui.t("닫기")}</button>
          <button onClick={() => show('history')}>
            {ui.t("이전 대화")} <Icon name="right" />
          </button>
        </div>
        <div className={s.hero}>
          <Image src="/planner/oni_map.png" alt={ui.t("온이")} width={86} height={86} />
          <strong>{plan.title}</strong>
          <h2>{ui.t("어떤 여행을 만들까요?")}</h2>
          <small>
            {span}　·　{plan.days}{ui.t("일간의 여행")}
          </small>
        </div>

        <div className={s.prompts}>
          <Link href="/journey">
            {ui.t("온이와 여행 계획하기")}
            <Icon name="right" />
          </Link>

          <button onClick={() => show('today')}>
            {ui.t("선택한 날의 일정과 출발 알림 보기")}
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
            placeholder={ui.t("온이에게 물어보세요")}
            maxLength={500}
          />
          <Link
            aria-label={ui.t("온이에게 보내기")}
            href={{ pathname: '/journey', query: { query: text.trim() } }}
            target="_blank"
            rel="noopener"
          >
            <Icon name="send-oni" />
          </Link>
        </form>
      </Sheet>
    );
  }

  if (view === 'today') {
    const [first, next] = visits(plan, day);
    return (
      <Sheet variant="compact" title={ui.t('선택한 날의 여정　·　') + ui.label(plan.start, day)} close={close}>
        {first ? (
          <>
            <div className={s.soft}>
              {time(first.start)}　{first.name} {ui.t("방문")}
            </div>
            {next && (
              <p>
                {time(first.start + first.duration)} {ui.t("출발 ·")}　{ui.t(first.mode)} {ui.minutes(first.travel)}　→　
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
                  notify(ui.t('이 기기에서 해당 날짜의 알림을 설정할 수 없어요.'));
                  return;
                }
                void Notification.requestPermission()
                  .then((p) => {
                    if (p !== 'granted') {
                      notify(ui.t('알림 권한을 확인해 주세요.'));
                      return;
                    }
                    window.setTimeout(() => new Notification(first.name + ui.t(' 출발 10분 전이에요.')), wait);
                    notify(ui.t('이 탭을 열어 두면 출발 10분 전에 알려 드려요.'));
                  })
                  .catch(() => notify(ui.t('알림 권한을 확인해 주세요.')));
              }}
            >
              {ui.t("출발 10분 전 알림 받기")}
            </button>
            {alert && <small role="status">{alert}</small>}
          </>
        ) : (
          <p>{ui.t("아직 일정이 없어요.")}</p>
        )}
        <button className={s.primary} onClick={() => show('history')}>
          {ui.t("온이와 나눈 대화 보기")}
        </button>
      </Sheet>
    );
  }
  if (view === 'history') {
    const has = history.recent.length > 0;
    return (
      <Sheet title={ui.t("내 탐색 기록")} close={close}>
        <div className={s.records}>
          <Image
            src={has ? '/planner/profile.png' : '/planner/empty-oni.png'}
            width={94}
            height={94}
            alt={ui.t("온이")}
          />
          <h2>{has ? ui.t('온이와 나눈 대화') : ui.t('아직 나눈 대화가 없어요')}</h2>
          {!has ? (
            <>
              <small>{ui.t("온이와 찾은 장소를 일정에 담을 수 있어요.")}</small>
              <Link className={s.soft} href="/journey">
                {ui.t("첫 대화를 시작해 볼까요?")}
              </Link>
              <button className={s.soft} onClick={search}>
                {ui.t("관광지 검색")}
              </button>
            </>
          ) : (
            <>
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
                    <small>{ui.t("추천 장소")} {item.candidateCount}{ui.t("곳")}</small>
                  </span>
                  <Icon name="right" />
                </button>
              ))}
              <small>{history.notice || ui.t('대화 내용은 나만 볼 수 있어요.')}</small>
            </>
          )}
        </div>
      </Sheet>
    );
  }
  if (view === 'thread')
    return (
      <Sheet title={ui.t("대화 속 장소")} close={() => show('history')}>
        <h2 className={s.thread}>{title}</h2>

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
        <small style={{ textAlign: 'center' }}>{ui.t("선택한 장소를 이 브라우저의 일정에 담을 수 있어요.")}</small>
      </Sheet>
    );
  if (!place) return null;
  return (
    <Sheet title={ui.t("일정에 담기")} close={() => (expand ? toggle('') : show('thread'))}>
      <div className={s.when}>
        <h2>{place.name}</h2>
        <small>{ui.t(place.category)}</small>
        <button onClick={() => toggle(expand === 'date' ? '' : 'date')}>
          {ui.t("방문 날짜")}
          <b>
            {ui.day(target + 1)}　{ui.label(plan.start, target)} {ui.label(plan.start, target, true).split(' ')[1]}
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
            <small>{ui.t("날짜를 누르면 방문 일정에 반영돼요.")}</small>
          </>
        ) : (
          <>
            <button onClick={() => toggle(expand === 'time' ? '' : 'time')}>
              {ui.t("시작 시각")}<b>{time(start)}</b>
              <Icon name="down" />
            </button>
            <button onClick={() => toggle(expand === 'stay' ? '' : 'stay')}>
              {ui.t("머무는 시간")}<b>{ui.minutes(stay)}</b>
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
                    {expand === 'time' ? time(n) : ui.minutes(n)}
                  </button>
                ))}
              </div>
            )}
            <p>
              {ui.t("방문 종료")}<strong>{time(start + stay)}</strong>
            </p>
          </>
        )}
      </div>
      {expand !== 'date' && (
        <button className={s.primary} style={{ marginTop: 'auto' }} onClick={() => insert(place)}>
          {ui.addToDay(target + 1)}
        </button>
      )}
    </Sheet>
  );
}
