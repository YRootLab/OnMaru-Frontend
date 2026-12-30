import type { DiaryShelf, DiaryStore } from '../application/diary';
import { monthlyLimit } from '../domain/diary';

const key = 'onmaru.planner.diaries.v1';
export const browserDiaries: DiaryStore = {
  read() {
    const raw = localStorage.getItem(key);
    if (raw === null) return { month: '', used: 0, entries: [] };
    const data: DiaryShelf = JSON.parse(raw);
    if (
      typeof data?.month !== 'string' ||
      !Number.isInteger(data.used) ||
      data.used < 0 ||
      data.used > monthlyLimit ||
      !Array.isArray(data.entries) ||
      !data.entries.every(
        (entry) =>
          typeof entry?.id === 'string' &&
          Array.isArray(entry.chapters) &&
          entry.chapters.length > 0 &&
          entry.chapters.length <= 4 &&
          entry.chapters.every(
            (page) =>
              typeof page?.title === 'string' &&
              typeof page.date === 'string' &&
              Array.isArray(page.paragraphs) &&
              page.paragraphs.every((text) => typeof text === 'string'),
          ),
      )
    )
      throw Error('Invalid diary');
    return data;
  },
  write(value) {
    localStorage.setItem(key, JSON.stringify(value));
  },
};
