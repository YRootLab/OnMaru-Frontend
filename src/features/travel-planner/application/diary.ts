import { chapters, monthlyLimit, type Chapter } from '../domain/diary';
import type { Plan } from '../domain/plan';

export type DiaryShelf = { month: string; used: number; entries: { id: string; chapters: Chapter[] }[] };
export type DiaryStore = { read(): DiaryShelf; write(value: DiaryShelf): void };

export function diaryService(store: DiaryStore, today: () => Date) {
  function read() {
    const date = today();
    const month = date.getFullYear() + '-' + (date.getMonth() + 1);
    const shelf = store.read();
    return shelf.month === month ? shelf : { ...shelf, month, used: 0 };
  }
  return {
    open(id: string) {
      const shelf = read();
      return {
        pages: shelf.entries.find((entry) => entry.id === id)?.chapters ?? [],
        remaining: monthlyLimit - shelf.used,
      };
    },
    generate(plan: Plan) {
      const shelf = read();
      if (shelf.used >= monthlyLimit) return null;
      const pages = chapters(plan);
      if (!pages.length) throw Error('Empty itinerary');
      store.write({
        ...shelf,
        used: shelf.used + 1,
        entries: [...shelf.entries.filter((entry) => entry.id !== plan.id), { id: plan.id, chapters: pages }],
      });
      return { pages, remaining: monthlyLimit - shelf.used - 1 };
    },
  };
}
