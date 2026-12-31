import { useLocale } from 'next-intl';
import { useAuth } from '@/features/auth';
import styled from '@emotion/styled';
import { useState } from 'react';
import { HugeiconsIcon } from '@hugeicons/react';
import { HeadphonesIcon, ArrowDown01Icon } from '@hugeicons/core-free-icons';
import { useSorimaruAudioStore } from '@/features/sorimaru-audio/public/player';
import { useStampStore } from '@/features/stamp/public/activity';
import { walkOptions, type Stop } from '../domain/walk';
import { useWalk } from '../hooks/useWalk';
import { fitStops, useAppendWalk, usePlanPicker, usePlanMap } from '../hooks/usePlanMap';
import { useMapStore } from '../hooks/useMapStore';
import { distanceInMeters } from '../utils/geo';

const Panel = styled.section`
  margin: 10px 18px 16px;
  border-block: 1px solid #8884;
  color: #242424;
  [data-theme='dark'] & {
    color: #fafafa;
  }
  button {
    color: inherit;
    background: none;
    cursor: pointer;
    border: 0;
    padding: 0;
    min-height: 44px;
    font: inherit;
  }
  button:disabled {
    opacity: 0.5;
    cursor: default;
  }
  > button {
    display: flex;
    width: 100%;
    align-items: center;
    gap: 8px;
    font-weight: 700;
    font-size: 16px;
    min-height: 56px;
  }
  small,
  p {
    font-size: 13px;
    line-height: 1.55;
    font-weight: 400;
    color: inherit;
    opacity: 0.76;
    margin: 0;
  }
  small {
    margin-left: auto;
  }
  ol {
    list-style: none;
    margin: 0;
    padding: 0 0 10px;
  }
  li {
    display: flex;
    align-items: center;
    gap: 10px;
    position: relative;
    min-height: 51px;
    font-size: 14px;
  }
  li:not(:last-of-type)::after {
    content: '';
    position: absolute;
    left: 11px;
    top: calc(50% + 14px);
    height: calc(100% - 28px);
    border-left: 1px dashed #8889;
  }
  b {
    display: grid;
    place-items: center;
    border-radius: 50%;
    background: #8882;
    font-size: 12px;
    width: 24px;
    height: 24px;
    flex-shrink: 0;
  }
  li:first-child b {
    background: #b53f00;
    color: white;
  }
  span {
    flex: 1;
    min-width: 0;
    overflow-wrap: anywhere;
    font-weight: 600;
  }
  li button {
    font-weight: 600;
    font-size: 13px;
    display: flex;
    align-items: center;
    gap: 4px;
  }
  select {
    display: block;
    width: 100%;
    padding: 10px 6px;
    border-radius: 8px;
    min-height: 44px;
    font: inherit;
    font-size: 14px;
    background: transparent;
    color: inherit;
    border: 1px solid #8886;
    margin-top: 8px;
  }
  option {
    background: Canvas;
    color: CanvasText;
  }
  footer {
    display: flex;
    gap: 8px;
    padding: 10px 0 14px;
  }
  footer button {
    font-size: 14px;
    font-weight: 600;
    flex: 1;
    background: #8882;
    border-radius: 10px;
  }
  footer button:last-child {
    background: #b53f00;
    color: white;
  }
`;
function Walk({ start }: { start: Stop }) {
  const { places, pending, errors } = useWalk(start.lat, start.lng);
  const [skip, setSkip] = useState<string[]>([]);
  const stops = walkOptions(
    start,
    places.filter((p) => !skip.includes(p.id)),
  );
  const visited = useStampStore((s) => s.visitedPlaceIds);
  const play = useSorimaruAudioStore((s) => s.selectAndLoadStory);
  const picker = usePlanPicker();
  const [day, chooseDay] = useState('');
  const { isLoggedIn, loginWithKakao, isLoading } = useAuth();
  const save = useAppendWalk(stops, picker.id, picker.page, day);
  const planId = usePlanMap((s) => s.id);
  const ready = !pending && stops.length > 1;
  function show() {
    useMapStore.setState({ walkPreview: stops, detailId: null, selectedId: null, sheetSnap: 'peek' });
    requestAnimationFrame(() => fitStops(stops));
  }
  return (
    <>
      <ol>
        {stops.map((p, i) => (
          <li key={p.id}>
            <b>{i + 1}</b>
            <span>
              {p.name}
              {visited[p.id] ? ' · 방문 완료' : ''}
              <p>
                {i === 0
                  ? '출발'
                  : (p.story ? '소리 해설' : p.kind === 'CAFE' ? '카페' : '음식점') +
                    ' · 앞 장소에서 직선 ' +
                    Math.round(distanceInMeters(stops[i - 1], p)) +
                    'm'}
              </p>
            </span>
            {p.story && (
              <button type="button" onClick={() => void play(p.story!, 'play')}>
                <HugeiconsIcon icon={HeadphonesIcon} size={16} />
                듣기
              </button>
            )}
            {i > 0 && (
              <button
                type="button"
                disabled={save.busy}
                aria-label={p.name + ' 제외'}
                onClick={() => setSkip([...skip, p.id])}
              >
                빼기
              </button>
            )}
          </li>
        ))}
      </ol>
      <p role="status">
        {pending
          ? '주변 장소와 해설을 찾고 있어요…'
          : save.message ||
            (errors === 3
              ? '주변 검색에 실패했어요. 닫았다가 다시 열어 주세요.'
              : !ready
                ? '추가할 수 있는 주변 장소가 없어요.'
                : errors
                  ? '일부 정보를 불러오지 못했어요.'
                  : '표시한 거리는 실제 걷는 길과 달라요.')}
      </p>
      {!planId && isLoggedIn && picker.items.length > 0 && (
        <>
          <select
            aria-label="공동 여행 선택"
            value={picker.id}
            disabled={save.busy || picker.loading}
            onChange={(e) => {
              chooseDay('');
              void picker.load(e.target.value);
            }}
          >
            <option disabled value="">
              여행을 선택하세요
            </option>
            {picker.items.map((p) => (
              <option key={p.planId} value={p.planId}>
                {p.title} · {p.startDate}
              </option>
            ))}
          </select>
          {picker.more && (
            <button
              type="button"
              disabled={picker.loading || save.busy}
              onClick={() => picker.load('', picker.more!)}
            >
              여행 더 보기
            </button>
          )}
          {picker.page && (
            <select
              aria-label="날짜 선택"
              value={day}
              disabled={save.busy || picker.loading}
              onChange={(e) => {
                const v = e.target.value;
                if (v === 'next' || v === 'first') {
                  chooseDay('');
                  void picker.load(
                    picker.id,
                    v === 'next' ? (picker.page?.nextCursor ?? undefined) : undefined,
                  );
                } else chooseDay(v);
              }}
            >
              <option disabled value="">
                날짜를 선택하세요
              </option>
              {picker.page.days.map((d) => (
                <option key={d.dayId} value={d.dayId}>
                  {d.date} · {d.stops.length}곳
                </option>
              ))}
              {picker.page.nextCursor && <option value="next">다음 날짜 보기</option>}
              {picker.page.days[0]?.date !==
                picker.items.find((p) => p.planId === picker.id)?.startDate && (
                <option value="first">첫날로 돌아가기</option>
              )}
            </select>
          )}
        </>
      )}
      {picker.error && <p role="status">{picker.error}</p>}
      <footer>
        {skip.length > 0 && (
          <button type="button" disabled={save.busy} onClick={() => setSkip([])}>
            초기화
          </button>
        )}
        {
          <button type="button" disabled={!ready || save.busy} onClick={show}>
            지도에서 코스 보기
          </button>
        }
        {!planId && !picker.items.length && (
          <button
            type="button"
            disabled={picker.loading || isLoading || !!pending}
            onClick={() => (isLoggedIn ? picker.load() : loginWithKakao())}
          >
            {picker.loading ? '일정 찾는 중' : isLoggedIn ? '내 일정에 추가' : '로그인 후 일정에 추가'}
          </button>
        )}
        {save.day && (
          <button type="button" disabled={!!pending || save.busy} onClick={save.submit}>
            {save.pending ? '일정에 추가 확정' : save.day.date + ' 일정 미리보기'}
          </button>
        )}
      </footer>
    </>
  );
}
export default function WalkPanel({ start }: { start: Stop }) {
  const english = useLocale() === 'en';
  const [open, setOpen] = useState(false);
  return (
    <Panel>
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
        {(english ? 'Walk from here' : '여기서 산책하기')}<small>{(english ? 'Within 500 m' : '반경 500m')}</small>
        <HugeiconsIcon
          icon={ArrowDown01Icon}
          size={16}
          style={{ transform: open ? 'rotate(180deg)' : '' }}
        />
      </button>
      {open && <Walk start={start} />}
    </Panel>
  );
}
