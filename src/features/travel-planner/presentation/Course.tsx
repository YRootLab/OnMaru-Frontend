import { colors, label, visits, type Plan, type Stop } from '../domain/plan';
import { Sheet, Photo, Icon } from './Parts';
import s from './Planner.module.css';
export function Course({
  plan,
  day,
  stop,
  screen,
  close,
  paint,
  route,
  move,
  drop,
  error,
}: {
  plan: Plan;
  day: number;
  stop?: Stop;
  screen: 'routes' | 'colors' | 'move';
  close: () => void;
  paint: (colors: string[]) => void;
  route: (day: number, both: boolean) => void;
  move: (stop: Stop, day: number, index: number) => void;
  drop: (stop: Stop) => void;
  error: string;
}) {
  const days = Array.from({ length: plan.days }, (_, i) => i);
  if (screen === 'colors') {
    const group = days.filter((i) => i % 7 === day % 7);
    return (
      <Sheet variant="compact" title="날짜별 경로 색상" close={close}>
        <h3>{group.map((i) => i + 1 + '일차').join(' · ')}</h3>
        <div className={s.palette}>
          {colors.map((color, i) => (
            <button
              key={color}
              onClick={() => {
                const next = plan.colors.slice();
                group.forEach((d) => (next[d] = color));
                paint(next);
              }}
            >
              <b style={{ background: color }}>{i + 1}</b>
              {['새잎', '쪽빛', '바위', '자두', '황토', '장미', '바다'][i]}
            </button>
          ))}
          <button onClick={() => paint([])}>전체 초기화</button>
        </div>
        <small>7일 간격으로 같은 색을 사용해요.</small>
        <button className={s.primary} onClick={close}>
          기존 색상 유지
        </button>
      </Sheet>
    );
  }
  if (screen === 'routes') {
    return (
      <Sheet variant="compact" title="이 구간을 지나는 일정" close={close}>
        <small>직선은 실제 길 대신 방문 순서를 보여줘요.</small>
        {days.slice(day, day + 2).map((i) => {
          const rows = visits(plan, i);
          return (
            <button
              key={i}
              className={s.course}
              data-path={i === day ? 'first' : 'next'}
              onClick={() => route(i, false)}
            >
              {rows[0] && (
                <Photo place={plan.id === 'jeonju' ? { ...rows[0], photo: i === day ? 0 : 2 } : rows[0]} />
              )}
              <span>
                {i + 1}일차　{i === day ? '━　실선' : '┄　점선'}
                <small>{rows.map((v) => v.name).join(' → ') || '방문 장소 없음'}</small>
              </span>
              <Icon name="right" />
            </button>
          );
        })}
        <button className={s.primary} onClick={() => route(day, true)}>
          두 경로 함께 보기
        </button>
      </Sheet>
    );
  }
  if (!stop) return null;
  const rows = visits(plan, stop.day);
  const excluded = rows[1] ?? stop;
  return (
    <Sheet
      variant="compact"
      title={(stop.day === 0 ? '첫날' : stop.day + 1 + '일차') + ' 방문 순서'}
      close={close}
    >
      <small>처음과 끝을 바꾸면 방문 메모도 함께 이동해요.</small>
      {rows
        .slice(1)
        .reverse()
        .map((v) => (
          <button className={s.course} key={v.id} onClick={() => move(v, stop.day, 0)}>
            <Photo place={v} />
            <span>
              {v.name.replace('전주한옥마을', '한옥마을')}에서 출발
              <small>{[v, ...rows.filter((r) => r !== v)].map((r) => r.name).join(' → ')}</small>
            </span>
            <Icon name="right" />
          </button>
        ))}
      {days.length > 1 && (
        <label className={s.row}>
          {stop.name} 이동
          <select
            value={stop.day}
            onChange={(e) => move(stop, +e.target.value, visits(plan, +e.target.value).length)}
          >
            {days.map((i) => (
              <option key={i} value={i}>
                {label(plan.start, i)} · {i + 1}일차
              </option>
            ))}
          </select>
        </label>
      )}
      {error && <p role="alert">{error}</p>}
      <button className={s.primary} onClick={close}>
        현재 순서 유지
      </button>
      <button className={s.soft} onClick={() => drop(excluded)}>
        {excluded.name} 제외하기
      </button>
    </Sheet>
  );
}
