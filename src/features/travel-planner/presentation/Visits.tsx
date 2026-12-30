import { useState } from 'react';
import { label, minutes, time, visits, type Stop, type Plan } from '../domain/plan';
import { Icon, modes, transport } from './Parts';
import { Panel, Thumb, types } from './VisitPanel';
import { LocationPicker, LocationPreview } from './VisitLocation';
import s from './Visits.module.css';
export { Add } from './VisitSearch';

type Props = { plan: Plan; stop: Stop; save: (stop: Stop) => void; close: () => void };
type FormProps = Omit<Props, 'stop'> & { initial: Stop; editing: boolean };
const end = (stop: Stop) => time(stop.start + stop.duration);

function Timing({ stop, save, close }: Omit<Props, 'plan'>) {
  const [v, set] = useState(stop);
  const [clock, write] = useState(time(stop.start));
  const [custom, expand] = useState(![30, 60, 90].includes(stop.duration));
  const validClock = /^([01]\d|2[0-3]):[0-5]\d$/.test(clock);
  const invalid =
    !validClock || v.duration < 1 || !Number.isInteger(v.duration) || v.start + v.duration > 1440;
  return (
    <Panel custom title="방문 시각" height={435} close={close}>
      <div className={s.clock}>
        <h2>방문 시각</h2>
        <input
          aria-label="방문 시각"
          type="text"
          inputMode="numeric"
          maxLength={5}
          placeholder="13:00"
          value={clock}
          onChange={(e) => {
            const digits = e.target.value.replace(/\D/g, '').slice(0, 4);
            const next = digits.length > 2 ? digits.slice(0, 2) + ':' + digits.slice(2) : digits;
            write(next);
            if (digits.length === 4)
              set({ ...v, start: Number(digits.slice(0, 2)) * 60 + Number(digits.slice(2)) });
          }}
        />
        <div className={s.split}>
          <h3>
            <button aria-expanded={custom} title="분 단위로 직접 입력" onClick={() => expand(!custom)}>
              머무는 시간
            </button>
          </h3>
          {custom && (
            <label>
              <input
                aria-label="머무는 시간 (분)"
                type="number"
                value={v.duration || ''}
                min={1}
                max={1440 - v.start}
                onChange={(e) => set({ ...v, duration: +e.target.value })}
              />{' '}
              분
            </label>
          )}
        </div>
        <div className={s.times}>
          {[30, 60, 90].map((n) => (
            <button key={n} aria-pressed={n === v.duration} onClick={() => set({ ...v, duration: n })}>
              {n === 60 ? '1시간' : n + '분'}
            </button>
          ))}
        </div>
        <b role="status">
          {!validClock
            ? '24시간 형식으로 입력해 주세요.'
            : invalid
              ? '하루 안에 방문을 마칠 수 있도록 시간을 조정해 주세요.'
              : '방문 종료　' + end(v)}
        </b>
      </div>
      <button className={s.primary + ' ' + s.bottom} disabled={invalid} onClick={() => save(v)}>
        적용
      </button>
    </Panel>
  );
}
function NameEditor({
  stop,
  save,
  close,
  location,
}: {
  stop: Stop;
  save: (v: Stop) => void;
  close: () => void;
  location?: (v: Stop) => void;
}) {
  const [v, set] = useState(stop);
  return (
    <Panel
      cancel={!location}
      height={location ? 724 : 497}
      title={location ? '직접 입력' : '내 장소 수정'}
      close={close}
    >
      <label className={s.field}>
        장소 이름
        <input
          placeholder="장소 이름을 적어 주세요"
          maxLength={60}
          value={v.name}
          onChange={(e) => set({ ...v, name: e.target.value })}
        />
      </label>
      <b style={{ marginTop: 20 }}>장소 유형</b>
      <div className={s.types}>
        {types.map((category) => (
          <button
            key={category}
            aria-pressed={v.category === category}
            onClick={() => set({ ...v, category })}
          >
            <Thumb compact place={{ name: '', category }} />
            {category}
          </button>
        ))}
      </div>
      {location && (
        <>
          <b>위치</b>
          <button style={{ marginBlock: 20 }} className={s.soft} onClick={() => location(v)}>
            {v.address || (v.lat != null ? '선택한 위치 변경' : '지도에서 직접 선택')}
          </button>
        </>
      )}
      <small>
        {location
          ? '외부 검색 정보는 자동으로 옮기지 않아요.'
          : '위치는 이전 화면에서 따로 지정할 수 있어요.'}
      </small>
      <button
        style={{ minHeight: location ? 52 : 44, marginBottom: location ? 15 : 8 }}
        className={s.primary + ' ' + s.bottom}
        disabled={!v.name.trim()}
        onClick={() => save({ ...v, name: v.name.trim() })}
      >
        {!v.name.trim() ? '이름을 입력해 주세요' : location ? '날짜와 시간 확인' : '완료'}
      </button>
    </Panel>
  );
}
function Money({ cost, change }: { cost: number; change: (n: number) => void }) {
  return (
    <label style={{ marginTop: 22 }}>
      <b>예상 지출</b>
      <span className={s.money}>
        <input
          aria-label="예상 지출 (원)"
          inputMode="numeric"
          placeholder="0"
          value={cost ? cost.toLocaleString('ko-KR') : ''}
          onChange={(e) => change(Number(e.target.value.replace(/\D/g, '').slice(0, 9)))}
        />{' '}
        원
      </span>
      <small>일행 전체 금액</small>
    </label>
  );
}
export function VisitForm({ plan, initial, editing, close, save }: FormProps) {
  const [v, set] = useState(initial);
  const [step, go] = useState<'main' | 'name' | 'time' | 'map' | 'blank' | 'blankMap' | 'place' | 'review'>(
    initial.manual && !initial.name ? 'blank' : editing || initial.manual ? 'main' : 'place',
  );
  const [money, expand] = useState(false);
  const previous = visits(plan, v.day)
    .filter((p) => p.id !== v.id)
    .at(-1);
  const back = () => go('main');
  const date = (
    <select aria-label="방문 날짜" value={v.day} onChange={(e) => set({ ...v, day: +e.target.value })}>
      {Array.from({ length: plan.days }, (_, i) => (
        <option key={i} value={i}>
          {i + 1}일차　{label(plan.start, i, true)}
        </option>
      ))}
    </select>
  );
  const fields = (
    <>
      {(['방문 시각', '머무는 시간'] as const).map((name, i) => (
        <button key={name} className={s.row} onClick={() => go('time')}>
          {step === 'review' && !i ? '시작 시각' : name}
          <b>{i ? minutes(v.duration) : time(v.start)}</b>
          <Icon name="down" />
        </button>
      ))}
    </>
  );
  if (step === 'time')
    return (
      <Timing
        stop={v}
        close={() => go(!editing && !initial.manual ? 'review' : 'main')}
        save={(next) => {
          set(next);
          go(!editing && !initial.manual ? 'review' : 'main');
        }}
      />
    );
  if (step === 'blank' || step === 'name')
    return (
      <NameEditor
        stop={v}
        close={step === 'blank' ? close : back}
        save={(next) => {
          set(next);
          back();
        }}
        location={
          step === 'blank'
            ? (next) => {
                set(next);
                go('blankMap');
              }
            : undefined
        }
      />
    );
  if (step === 'map' || step === 'blankMap')
    return (
      <LocationPicker
        stop={v}
        plan={plan}
        close={() => go(step === 'blankMap' ? 'blank' : 'main')}
        save={(next) => {
          set(next);
          go(step === 'blankMap' ? 'blank' : 'main');
        }}
        without={() => {
          const next = { ...v, point: undefined, lat: undefined, lng: undefined, address: undefined };
          if (next.name.trim() && step === 'map') save(next);
          else {
            set(next);
            go('blank');
          }
        }}
      />
    );
  if (step === 'place')
    return (
      <Panel height={760} title={(v.day ? v.day + 1 + '일차 · ' : '') + '장소 확인'} close={close}>
        <LocationPreview stop={v} plan={plan} />
        <div className={s.info}>
          <h3>{v.name}</h3>
          <p>{v.address || '등록된 주소가 없어요.'}</p>
          <p style={{ marginTop: 16 }}>{v.category}</p>
        </div>
        <b style={{ marginTop: 60 }}>
          {v.day + 1}일차{previous ? '　·　' + previous.name + ' 다음' : ''}
        </b>
        <small style={{ marginTop: 18 }}>영업시간과 휴무는 방문 전에 확인해 주세요.</small>
        <button className={s.primary + ' ' + s.bottom} onClick={() => go('review')}>
          방문 시간 정하기
        </button>
      </Panel>
    );
  if (step === 'review')
    return (
      <Panel height={760} title="방문 시간 확인" close={() => go('place')}>
        <div className={s.info}>
          <h3>{v.name}</h3>
          <p>{[v.category, v.address].filter(Boolean).join('　·　')}</p>
        </div>
        <label className={s.row}>방문 날짜{date}</label>
        <div className={s.row}>
          이전 장소<b>{previous?.name ?? '첫 방문'}</b>
        </div>
        {fields}
        <div className={s.message}>
          <b>이동 시간 확인 필요</b>
          <small>시작 시각과 이동 시간을 확인해 주세요.</small>
        </div>
        <button className={s.primary + ' ' + s.bottom} onClick={() => save(v)}>
          {v.day + 1}일차에 담기
        </button>
      </Panel>
    );
  return (
    <Panel title={editing ? '내 장소 수정' : v.day + 1 + '일차 · 내 장소'} close={close}>
      <button className={s.entry} onClick={() => go('name')}>
        <Thumb place={v} />
        <span>
          <b>{v.name || '장소 이름'}</b>
          <small>{v.category}</small>
        </span>
        <Icon name="edit" />
      </button>
      <button className={s.row} onClick={() => go('map')}>
        위치<b>{v.address || (v.lat != null ? '선택한 위치' : '지도에서 선택')}</b>
        <Icon name="down" />
      </button>
      {fields}
      {money ? (
        <Money cost={v.cost} change={(cost) => set({ ...v, cost })} />
      ) : (
        <button className={s.row} onClick={() => expand(true)}>
          예상 지출<b>{v.cost ? v.cost.toLocaleString('ko-KR') + ' 원' : '선택 사항'}</b>
          <Icon name="down" />
        </button>
      )}
      <button className={s.primary + ' ' + s.bottom} disabled={!v.name.trim()} onClick={() => save(v)}>
        {editing ? '수정 완료' : v.day + 1 + '일차에 추가'}
      </button>
    </Panel>
  );
}

export function Travel({ plan, stop, close, save, add }: Props & { add: () => void }) {
  const items = visits(plan, stop.day);
  const next = items[items.findIndex((p) => p.id === stop.id) + 1];
  const [changing, toggle] = useState(false);
  const [travel, set] = useState(stop.travel);
  return (
    <Panel wide title="이동 구간" height={504} close={close}>
      <b>
        {stop.name} → {next?.name}
      </b>
      <button className={s.minor} style={{ minHeight: 48, marginBlock: 10 }} onClick={add}>
        이 사이에 장소 추가
      </button>
      <div className={s.split} style={{ marginBottom: 8 }}>
        <small>이동 수단</small>
        <strong>{stop.mode}</strong>
      </div>
      {modes.map((mode, i) => (
        <button
          key={mode}
          className={s.mode}
          aria-pressed={mode === stop.mode}
          onClick={() => save({ ...stop, mode, travel: changing ? travel : stop.travel })}
          disabled={changing && (!Number.isInteger(travel) || travel < 0 || travel > 1440)}
        >
          <Icon name={transport[i]} />
          {mode}
          {mode === stop.mode && <Icon name="check" />}
        </button>
      ))}
      <button
        className={s.bottom}
        style={{ textAlign: 'left' }}
        aria-expanded={changing}
        onClick={() => toggle(!changing)}
      >
        <small>수단을 바꿔도 예정한 이동 시간은 유지돼요.</small>
      </button>
      {changing && (
        <>
          <label className={s.row}>
            이동 시간 (분)
            <input type="number" min={0} max={1440} value={travel} onChange={(e) => set(+e.target.value)} />
          </label>
          <button
            className={s.primary}
            disabled={!Number.isInteger(travel) || travel < 0 || travel > 1440}
            onClick={() => save({ ...stop, travel })}
          >
            적용
          </button>
        </>
      )}
    </Panel>
  );
}

export function VisitRemoval({
  stop,
  close,
  confirm,
}: {
  stop: Stop;
  close: () => void;
  confirm: () => void;
}) {
  const code = stop.name.charCodeAt(stop.name.length - 1) - 44032;
  const title = stop.name + (code >= 0 && code < 11172 && code % 28 ? '을' : '를') + ' 뺄까요?';
  return (
    <Panel custom height={270} title={title} close={close}>
      <h2 style={{ marginTop: 30, fontSize: 22 }}>{title}</h2>
      <p className={s.info}>{stop.day + 1}일차 일정과 지도에서 함께 사라져요.</p>
      <div className={s.actions} style={{ gridTemplateColumns: '1fr 2.35fr' }}>
        <button className={s.soft} onClick={close}>
          취소
        </button>
        <button className={s.danger} onClick={confirm}>
          일정에서 빼기
        </button>
      </div>
    </Panel>
  );
}

export function VisitDetail({
  stop,
  plan,
  close,
  save,
  week,
  move,
  remove,
  add,
  hours,
}: Props & { week: () => void; move: () => void; remove: () => void; add: () => void; hours?: () => void }) {
  const [screen, go] = useState<'detail' | 'memo' | 'edit' | 'hours' | 'timing' | 'info'>('detail');
  const [timed, setTimed] = useState(stop);
  const [note, setNote] = useState(stop.note);
  const [cost, setCost] = useState(stop.cost);
  const [writing, setWriting] = useState(false);
  const back = () => go('detail');
  const number = visits(plan, stop.day).findIndex((p) => p.id === stop.id) + 1;
  if (screen === 'edit') return <VisitForm initial={stop} plan={plan} editing close={back} save={save} />;
  if (screen === 'timing') return <Timing stop={timed} close={() => go('hours')} save={save} />;
  if (screen === 'hours')
    return (
      <Panel wide title="일자별 활동 시간" height={435} close={back}>
        <p>
          {stop.day + 1}일차　{label(plan.start, stop.day, true)}
        </p>
        <small style={{ marginBlock: 14 }}>방문을 선택해 출발 시각과 머무는 시간을 조정하세요.</small>
        {visits(plan, stop.day).map((item) => (
          <button
            key={item.id}
            className={s.option}
            onClick={() => {
              setTimed(item);
              go('timing');
            }}
          >
            <Thumb place={item} />
            <span>
              {item.name}
              <small>
                {time(item.start)} – {end(item)}
              </small>
            </span>
            <Icon name="right" />
          </button>
        ))}
      </Panel>
    );
  if (screen === 'info')
    return (
      <Panel wide title="방문 정보" height={425} close={() => go('memo')}>
        <small>
          {stop.day + 1}일차　·　{number}번째 방문　{label(plan.start, stop.day, true)}
        </small>
        <h2 style={{ marginBlock: 16 }}>{stop.name}</h2>
        <p>
          {time(stop.start)} – {end(stop)}
        </p>
        <div className={s.message}>
          <small>함께 보는 메모</small>
          {note || '선택한 날짜와 방문 시각을 확인하세요.'}
        </div>
        <div className={s.actions}>
          <button className={s.soft} onClick={() => go('edit')}>
            일정 수정
          </button>
          <button className={s.primary} onClick={() => go('memo')}>
            검토 계속하기
          </button>
        </div>
      </Panel>
    );
  if (screen === 'memo')
    return (
      <Panel wide title="방문 메모" height={528} close={back}>
        <div className={s.split}>
          <span className={s.badge}>{number}</span>
          <div style={{ flex: 1 }}>
            <h3>{stop.name}</h3>
            <small>
              {stop.day + 1}일차　{label(plan.start, stop.day, true)}
            </small>
          </div>
          <button onClick={() => go('info')}>
            <strong>장소 상세</strong>
          </button>
        </div>
        <label className={s.memo}>
          <span>함께 보는 메모</span>
          <textarea
            maxLength={240}
            placeholder="이 장소에서 기억할 일을 적어 보세요."
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
        </label>
        <button className={s.sample} onClick={() => setNote(note ? '' : '입구에서 만나서 단체 사진 찍기')}>
          {note ? '메모 지우기' : <span>입구에서 만나서 단체 사진 찍기</span>}
        </button>
        {writing ? (
          <Money cost={cost} change={setCost} />
        ) : (
          <button className={s.line} onClick={() => setWriting(true)}>
            <span>
              예상 지출<small>일행 전체 금액</small>
            </span>
            <strong style={{ marginLeft: 'auto' }}>
              {cost ? cost.toLocaleString('ko-KR') + '원' : '금액 입력'}
            </strong>
            <Icon name="right" />
          </button>
        )}
        <div className={s.actions}>
          <button
            className={s.soft}
            onClick={() => {
              setNote(stop.note);
              setCost(stop.cost);
              back();
            }}
          >
            취소
          </button>
          <button className={s.primary} onClick={() => save({ ...stop, note: note.trim(), cost })}>
            메모 저장
          </button>
        </div>
      </Panel>
    );
  if (stop.manual)
    return (
      <Panel custom title="장소 선택" close={close} height={430}>
        <div className={s.line}>
          <h2 style={{ fontSize: 18 }}>{stop.day + 1}일차　·　장소 선택</h2>
          <button onClick={close}>
            <strong>완료</strong>
          </button>
        </div>
        <div className={s.entry} style={{ minHeight: 122 }}>
          <Thumb place={stop} />
          <span>
            <b>{stop.name}</b>
            <small>
              {time(stop.start)} – {end(stop)}　·　직접 추가
            </small>
          </span>
        </div>
        <button className={s.line} onClick={() => go('edit')}>
          장소 정보 수정
          <Icon name="right" />
        </button>
        <button className={s.line} onClick={() => go('memo')}>
          방문 메모
          <Icon name="right" />
        </button>
        <button className={s.line + ' ' + s.red} onClick={remove}>
          일정에서 빼기
          <Icon name="right" />
        </button>
      </Panel>
    );
  return (
    <Panel wide title="방문 상세" close={close} height={553}>
      <div className={s.summary}>
        <h3>{stop.name}</h3>
        <button className={s.minor} onClick={() => go('memo')}>
          방문 메모
        </button>
      </div>
      <button className={s.option} onClick={week}>
        <Icon name="table" />
        <span>
          방문 시간 확인<small>계획표에서 시간대 보기</small>
        </span>
        <Icon name="right" />
      </button>
      <button className={s.option} onClick={move}>
        <Icon name="edit" />
        <span>
          {stop.day ? stop.day + 1 + '일차' : '첫날'} 코스 편집
          <small>순서 변경, 체류 연장, 일정에서 빼기</small>
        </span>
        <Icon name="right" />
      </button>
      <button className={s.option} onClick={hours ?? (() => go('hours'))}>
        <Icon name="clock" />
        <span>
          일자별 활동 시간
          <small>출발과 종료 시각 조정</small>
        </span>
        <Icon name="right" />
      </button>
      <button
        className={s.option + ' ' + s.expense}
        onClick={() => {
          setWriting(true);
          go('memo');
        }}
      >
        예상 지출<small>{stop.cost ? stop.cost.toLocaleString('ko-KR') + '원' : '선택　·　금액 설정'}</small>
        <Icon name="right" />
      </button>
      <div className={s.actions}>
        <button className={s.soft} onClick={close}>
          닫기
        </button>
        <button className={s.primary} onClick={add}>
          장소 추가
        </button>
      </div>
    </Panel>
  );
}
