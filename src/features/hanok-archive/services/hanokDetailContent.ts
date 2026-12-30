const HTML_ENTITY_MAP: Record<string, string> = {
  '&nbsp;': ' ',
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&#39;': "'",
};

export function cleanTourApiHtml(str?: string | null): string {
  if (!str) return '';
  let text = str.replace(/<br\s*\/?>/gi, '\n');
  let previous: string;
  do {
    previous = text;
    text = text.replace(/<[^>]*>/g, '');
  } while (text !== previous);

  return text
    .replace(/&(?:nbsp|amp|lt|gt|quot|#39);/g, (entity) => HTML_ENTITY_MAP[entity] ?? entity)
    .trim();
}

export function extractHomepageUrl(homepageHtml: string | null | undefined, fallbackLabel: string): { url: string | null; label: string } {
  if (!homepageHtml) return { url: null, label: '' };
  const hrefMatch = homepageHtml.match(/href=["']([^"']+)["']/i);
  if (hrefMatch && hrefMatch[1]) {
    const rawUrl = hrefMatch[1].trim();
    try {
      const parsed = new URL(rawUrl);
      return { url: rawUrl, label: parsed.hostname.replace(/^www\./, '') };
    } catch {
      return { url: rawUrl, label: fallbackLabel };
    }
  }
  return { url: null, label: '' };
}

export function galleryImages(cover: string | null, photos?: readonly unknown[] | null) {
  const images = new Set<string>();
  for (const value of [cover, ...(photos ?? [])]) {
    if (typeof value === 'string' && value.trim()) images.add(value.trim());
  }
  return Array.from(images);
}
