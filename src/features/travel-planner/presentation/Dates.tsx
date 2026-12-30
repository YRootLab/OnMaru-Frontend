import { useState } from 'react';
import { dateAt, dayColor, label, visits, type Plan } from '../domain/plan';
import { Icon } from './Parts';
import { ReviewDialog } from './ReviewDialog';
import s from './Dates.module.css';

const weekdays = '일월화수목금토';
function full(date: string) {
  return label(date, 0) + ' ' + weekdays[new Date(date).getUTCDay()];
}
function monthName(month: string) {
  return month.slice(0, 4) + '년 ' + Number(month.slice(5, 7)) + '월';
}
function period(start: string, end: string) {
  return (
    label(start, 0) +
    (end
      ? ' – ' + (start.slice(0, 7) === end.slice(0, 7) ? Number(end.slice(-2)) + '일' : label(end, 0))
      : '')
  );
}
type Props = {
  plan: Plan;
  close: () => void;
  apply: (start: string, days: number) => void;
  newTrip?: boolean;
};
export function Dates({ plan, close, apply, newTrip }: Props) {
  const [month, show] = useState(plan.start.slice(0, 7));
  const [start, setStart] = useState(plan.start);
  const [end, setEnd] = useState('');
  const [choosing, choose] = useState(false);
  const [year, setYear] = useState(Number(month.slice(0, 4)));
  const [depart, editDepart] = useState(false);
  const first = month + '-01',
    base = new Date(first);
  const shift = (n: number) =>
    new Date(Date.UTC(base.getUTCFullYear(), base.getUTCMonth() + n, 1)).toISOString().slice(0, 7);
  const days = end ? (Date.parse(end) - Date.parse(start)) / 86400000 + 1 : 0;
  const count = new Date(Date.parse(shift(1) + '-01') - 86400000).getUTCDate();
  const shorten = days > 0 && plan.stops.some((v) => v.day >= days);
  const other = month !== start.slice(0, 7) && month !== end.slice(0, 7);
  const back = () => {
    choose(false);
    show(start.slice(0, 7));
  };
  function pick(date: string) {
    if (depart || end || date < start) {
      setStart(date);
      setEnd('');
      editDepart(false);
    } else setEnd(date);
  }
  const problem = shorten
    ? '기간 밖에 있는 장소를 먼저 옮겨 주세요.'
    : days > 60
      ? '여행 기간은 최대 60일이에요.'
      : '';
  return (
    <ReviewDialog
      title="여행 날짜"
      className={choosing || other ? s.compact : newTrip ? s.newTrip : s.calendar}
      close={choosing || other ? back : close}
      heading={!choosing && !other && !newTrip}
    >
      {choosing ? (
        <div className={s.chooser}>
          <button onClick={back}>
            <Icon name="back" />
            여행 날짜
          </button>
          <h2>연도와 월 선택</h2>
          <div className={s.years}>
            {[year - 1, year, year + 1].map((y) => (
              <button
                key={y}
                disabled={y < 1000 || y > 9998}
                aria-pressed={year === y}
                onClick={() => setYear(y)}
              >
                {y}년
              </button>
            ))}
          </div>
          <div className={s.months}>
            {Array.from({ length: 12 }, (_, i) => (
              <button
                key={i}
                aria-pressed={base.getUTCMonth() === i}
                onClick={() => {
                  show(year + '-' + String(i + 1).padStart(2, '0'));
                  choose(false);
                }}
              >
                {i + 1}월
              </button>
            ))}
          </div>
          <button className={s.return} onClick={back}>
            선택한 기간으로 돌아가기
          </button>
        </div>
      ) : (
        <div className={s.content}>
          {!other &&
            (newTrip ? (
              <>
                <h2>여행 날짜</h2>
                <b className={s.intro}>
                  {end
                    ? full(start) +
                      '요일부터 ' +
                      (start.slice(0, 7) === end.slice(0, 7) ? full(end).split('월 ')[1] : full(end)) +
                      '요일까지'
                    : label(start, 0) + ' 출발　·　언제 돌아오세요?'}
                </b>
              </>
            ) : (
              <div className={s.fields}>
                <button
                  onClick={() => {
                    editDepart(true);
                    show(start.slice(0, 7));
                  }}
                  aria-pressed={depart}
                >
                  출발일<b>{full(start)}</b>
                </button>
                <button
                  onClick={() => {
                    editDepart(false);
                    show((end || start).slice(0, 7));
                    setEnd('');
                  }}
                >
                  도착일<b>{end ? full(end) : '날짜 선택'}</b>
                </button>
              </div>
            ))}
          <div className={s.nav}>
            <button disabled={month === '1000-01'} aria-label="이전 달" onClick={() => show(shift(-1))}>
              <Icon name="back" />
            </button>
            <button
              aria-label="연도와 월"
              onClick={() => {
                setYear(base.getUTCFullYear());
                choose(true);
              }}
            >
              {monthName(month)} <Icon name="down" />
            </button>
            <button disabled={month === '9998-12'} aria-label="다음 달" onClick={() => show(shift(1))}>
              <Icon name="right" />
            </button>
          </div>
          <div className={s.days}>
            {Array.from(weekdays, (d) => (
              <small key={d}>{d}</small>
            ))}
            {Array.from({ length: count }, (_, i) => {
              const date = dateAt(first, i);
              return (
                <button
                  key={date}
                  style={!i ? { gridColumnStart: base.getUTCDay() + 1 } : undefined}
                  aria-pressed={date === start || date === end}
                  data-to={date === end && date !== start}
                  data-range={!!end && date >= start && date <= end}
                  onClick={() => pick(date)}
                >
                  <b>{i + 1}</b>
                </button>
              );
            })}
          </div>
          {problem ? (
            <small role="alert">{problem}</small>
          ) : (
            newTrip &&
            !other && (
              <small className={s.explain}>
                {days
                  ? (days === 1 ? '당일' : days - 1 + '박 ' + days + '일') +
                    '　·　로그인 후에도 날짜를 바꿀 수 있어요.'
                  : '도착일을 선택해 주세요.'}
              </small>
            )
          )}
          {other ? (
            <button className={s.apply} onClick={back}>
              {period(start, end)}로 돌아가기
            </button>
          ) : (
            <button
              className={s.apply}
              disabled={!!problem || (!!newTrip && !days)}
              onClick={() => {
                if (days) apply(start, days);
                else {
                  setEnd(start);
                  editDepart(false);
                }
              }}
            >
              {newTrip
                ? days
                  ? '이 날짜로 시작하기'
                  : '다음'
                : !days
                  ? '도착일 선택'
                  : days + '일 일정 적용'}
            </button>
          )}
        </div>
      )}
    </ReviewDialog>
  );
}

export function DayJump({
  plan,
  day,
  close,
  open,
}: {
  plan: Plan;
  day: number;
  close: () => void;
  open: (i: number) => void;
}) {
  return (
    <ReviewDialog title="날짜로 이동" className={s.jump} heading close={close}>
      <div className={s.jumpTitle}>
        <h2>{monthName(dateAt(plan.start, day))}</h2>
        <span>{plan.days}일간</span>
      </div>
      <div className={s.week}>
        {Array.from({ length: 7 }, (_, i) => {
          const d = weekdays[new Date(dateAt(plan.start, i)).getUTCDay()];
          return (
            <small key={i} data-sunday={d === '일'}>
              {d}
            </small>
          );
        })}
      </div>
      <div className={s.scroller}>
        {Array.from({ length: Math.ceil(plan.days / 7) }, (_, w) => (
          <section key={w}>
            <div>
              <b>{['첫째', '둘째', '셋째', '넷째'][w] ?? w + 1 + '번째'} 주</b>
              <span>
                {7 * w + 1} – {Math.min(plan.days, 7 * w + 7)}일차
              </span>
            </div>
            <div className={s.week}>
              {Array.from({ length: Math.min(7, plan.days - 7 * w) }, (_, i) => {
                const j = w * 7 + i;
                return (
                  <button key={j} aria-current={j === day ? 'date' : undefined} onClick={() => open(j)}>
                    {Number(dateAt(plan.start, j).slice(-2))}
                    <small>{j + 1}일차</small>
                    {!!visits(plan, j).length && <i style={{ background: dayColor(plan, j) }} />}
                  </button>
                );
              })}
            </div>
          </section>
        ))}
      </div>
      <p>●　점이 있는 날은 일정이 있어요.</p>
    </ReviewDialog>
  );
}
