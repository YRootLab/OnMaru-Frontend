import type { JournalCategory, JournalItem, JournalReport } from '../domain/journal';

const categories: JournalCategory[] = ['culture', 'region', 'people', 'report'];
const datePattern = /^\d{4}-\d{2}-\d{2}$/;

function isValidDate(value: string, asOf: string) {
  if (!datePattern.test(value) || value > asOf) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function isValidItem(item: JournalItem, asOf: string) {
  let sourceUrl: URL;
  try {
    sourceUrl = new URL(item.sourceUrl);
  } catch {
    return false;
  }
  return sourceUrl.protocol === 'https:'
    && Boolean(item.id && item.title && item.summary && item.source && item.locality)
    && item.relatedHref.startsWith('/') && !item.relatedHref.startsWith('//')
    && categories.includes(item.category)
    && isValidDate(item.publishedAt, asOf)
    && isValidDate(item.verifiedAt, asOf)
    && item.verifiedAt >= item.publishedAt;
}

export function buildJournal(items: JournalItem[], asOf: string): JournalReport {
  const sorted = items.filter((item) => isValidItem(item, asOf))
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  const groups = Object.fromEntries(categories.map((category) => [
    category, sorted.filter((item) => item.category === category),
  ])) as JournalReport['groups'];
  return { asOf, items: sorted, groups };
}
