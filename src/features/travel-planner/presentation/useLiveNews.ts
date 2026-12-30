import { useState } from 'react';
import type { Roster } from '@/features/planner';
import type { Page } from '@/features/planner/application/planner';

const onlineIds = (roster?: Roster) =>
  roster?.members.filter((m) => m.online && m.memberId !== roster.self).map((m) => m.memberId) ?? [];

// Compare with the previous roster during render. The first roster after (re)connecting is not news.
export function useRosterNews(roster?: Roster) {
  const [seen, see] = useState(roster);
  const [news, tell] = useState<{ id: number; text: string }>();
  if (roster !== seen) {
    see(roster);
    if (roster && seen) {
      const before = onlineIds(seen);
      const after = onlineIds(roster);
      const name = (id?: string) =>
        [...roster.members, ...seen.members].find((m) => m.memberId === id)?.displayName;
      const joined = name(after.find((id) => !before.includes(id)));
      const left = name(before.find((id) => !after.includes(id)));
      const text = joined ? joined + '님이 들어왔어요' : left ? left + '님이 나갔어요' : '';
      if (text) tell({ id: (news?.id ?? 0) + 1, text });
    }
  }
  return news;
}

// Stops added or changed by the latest revision, so the schedule can point them out.
export function useChangedStops(page?: Page) {
  const [seen, see] = useState(page);
  const [changed, mark] = useState<ReadonlySet<string>>(new Set());
  if (page !== seen) {
    see(page);
    if (page && seen && page.meta.planId === seen.meta.planId) {
      if (page.meta.planRevision !== seen.meta.planRevision) {
        const before = new Map(seen.days.flatMap((d) => d.stops.map((v) => [v.stopId, v.stopVersion])));
        mark(new Set(page.days.flatMap((d) => d.stops)
          .filter((v) => !before.has(v.stopId) || before.get(v.stopId) !== v.stopVersion)
          .map((v) => v.stopId)));
      }
    } else mark(new Set());
  }
  return changed;
}
