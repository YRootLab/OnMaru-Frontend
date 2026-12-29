import { describe, it, expect } from 'vitest';
import { walkOptions, appendWalk, type Stop } from './walk';
const start = { id: 'p-tourapi-1', lat: 35.8, lng: 127, name: '한옥' };
const cafe: Stop = { ...start, id: 'c', name: '찻집', lat: 35.801, kind: 'CAFE' };
const day = { dayId: 'd', dayVersion: 3, stops: [], date: '2026-12-28' };
const plan = { days: [day], meta: { title: '전주', planRevision: 7, metaVersion: 1 }, nextCursor: null };
describe('지도 산책', () => {
  it('반경과 중복을 확인하고 해설을 먼저 연결한다', () => {
    const audio: Stop = { ...start, id: 'o', name: '이야기', lat: 35.802, kind: 'SIGHT' };
    expect(
      walkOptions(start, [
        cafe,
        { ...cafe, id: 'f', kind: 'FOOD' },
        audio,
        { ...cafe, id: 'x', lat: 35.81, kind: 'FOOD', name: '밖' },
      ]),
    ).toEqual([start, audio, cafe]);
  });
  it('기존 일정 뒤에 같은 명령으로 순서대로 추가한다', () => {
    let i = 0;
    const cmd = appendWalk(
      plan,
      { ...day, stops: [{ name: '기존', placeId: 'p', stopId: 'last', point: null }] },
      [start, cafe],
      () => String(++i),
    );
    expect(cmd.operations[0].anchor.afterStopId).toBe('last');
    expect(cmd.operations[1].anchor.afterClientId).toBe(cmd.operations[0].clientId);
    expect(cmd.operations[1].incomingLeg?.travelMin).toBeNull();
    expect(cmd.expectedDayVersions).toEqual({ d: 3 });
  });
  it('같은 날 같은 장소는 중복으로 추가하지 않는다', () => {
    expect(
      appendWalk(
        plan,
        { ...day, stops: [{ name: start.name, placeId: start.id, stopId: 's', point: start }] },
        [start],
        () => 'id',
      ).operations,
    ).toEqual([]);
  });
});
