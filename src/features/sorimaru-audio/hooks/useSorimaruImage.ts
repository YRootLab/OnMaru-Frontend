import { useState, useEffect } from 'react';
import type { SorimaruStorySummary } from '@/features/sorimaru-audio/domain/sorimaruStory';

const FALLBACK_IMAGES = [
  '/images/hanok/hanok-main.png',
  '/images/hanok/hanok-exterior.png',
  '/images/hanok/hanok-interior.png',
  '/images/hanok/hanok-porch.png',
  '/images/hanok/giwa-detail.png',
];

export function getSorimaruFallbackImage(story: Pick<SorimaruStorySummary, 'storyId' | 'title'> | null, index: number = 0): string {
  const seed = Array.from(`${story?.storyId ?? ''}${story?.title ?? ''}`).reduce((sum, char) => sum + char.charCodeAt(0), index);
  return FALLBACK_IMAGES[seed % FALLBACK_IMAGES.length];
}

export function useSorimaruImage(story: SorimaruStorySummary | null, index: number = 0): string {
  const fallback = getSorimaruFallbackImage(story, index);
  const imageUrl = story?.imageUrl;
  const keyword = story?.title;
  const [result, setResult] = useState<{ keyword: string; url: string } | null>(null);

  useEffect(() => {
    if (imageUrl || !keyword) return;
    const controller = new AbortController();
    const { signal } = controller;
    void fetch(`/api/sorimaru/image?keyword=${encodeURIComponent(keyword)}`, { signal })
      .then(response => response.ok ? response.json() : null)
      .then(data => {
        if (!signal.aborted && typeof data?.imageUrl === 'string' && data.imageUrl) {
          setResult({ keyword, url: data.imageUrl });
        }
      })
      .catch(() => {
        // Failed and cancelled searches keep the deterministic local image.
      });
    return () => controller.abort();
  }, [imageUrl, keyword]);

  return imageUrl || (result && result.keyword === keyword ? result.url : fallback);
}
