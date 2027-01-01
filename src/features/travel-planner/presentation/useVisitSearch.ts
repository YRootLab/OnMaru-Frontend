import { usePlannerLocale } from './locale';
import { useState } from 'react';
import { validPosition } from '../application/map';
import type { Cell } from '../application/visitSearch';
import { visits, type Place, type Plan } from '../domain/plan';
import type { Area } from '../application/visitQueries';
export const labels = ['전체', '한옥', '음식점', '카페', '숙소'];

export function useVisitSearch(plan: Plan, day: number, choose: (place: Place) => void) {
  const ui = usePlannerLocale();
  const [page, go] = useState<
    'home' | 'national' | 'near' | 'landmark' | 'coverage' | 'external' | 'live' | 'regions'
  >('home');
  const [query, change] = useState('');
  const [category, setType] = useState(2);
  const [index, turn] = useState(1);
  const [landmark, focus] = useState('');
  const landmarks = plan.stops.filter((p) => !p.manual && p.category === '한옥');
  const current = visits(plan, day)
    .filter((p) => !p.manual || validPosition(p))
    .at(-1);
  const [area, locate] = useState<Area>(current ?? { name: '' });
  const [region, regionOnly] = useState(false);
  const [cell, zoom] = useState<Cell>();
  const home = () => {
    go('home');
    search('');
  };
  const search = (q: string) => {
    change(q);
    turn(1);
  };
  const national = () => {
    go('national');
    search('');
  };
  const near = (i: number) => {
    setType(i);
    search('');
    regionOnly(false);
    go('near');
  };
  const manual = (empty = false) =>
    choose({
      manual: true,
      name: empty ? '' : query.trim(),
      category: !empty && page === 'near' && category ? labels[category] : '기타',
    });
  const title = ui.addToDay(day + 1);
  const searchKey = [area.name, area.lat, area.lng, query, category, index, region].join(':');
  const nearbyTitle = (day ? ui.day(day + 1) + ' · ' : '') + ui.t(labels[category]) + ui.t(' 찾기');
  return {
    page, go, query, search, category, index, turn, landmark, focus, landmarks, current,
    area, locate, region, regionOnly, cell, zoom, home, national, near, manual, title,
    searchKey, nearbyTitle, day, choose,
  };
}

export type SearchState = ReturnType<typeof useVisitSearch>;
