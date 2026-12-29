import type { HomeReview } from '../api/homeApi';

export function photoPostcards(reviews: HomeReview[], details: ReadonlyMap<string, string>) {
  const photos: HomeReview[] = [];
  const seen = new Set<string>();
  for (const review of reviews) {
    const url = (review.thumbnailUrl?.trim() || details.get(review.placeId)?.trim())?.replace(/^http:/i, 'https:');
    if (!url || seen.has(url)) continue;
    seen.add(url);
    photos.push({ ...review, thumbnailUrl: url });
  }
  // Keep both lanes moving even in a region with very few photos.
  if (photos.length >= 12 || photos.length === reviews.length) return photos;
  const included = new Set(photos.map(r => r.placeId));
  return [...photos, ...reviews.filter(r => !included.has(r.placeId) && !r.thumbnailUrl?.trim())
    .slice(0, 12 - photos.length)];
}
