import snapshot from '@/data/hanokVillages.fallback.json';

// Public TourAPI IDs are shared by the archive and the map projection.
export const archiveThumbnails = new Map<string, string>();
for (const { id, image } of snapshot.villages) {
  if (image) archiveThumbnails.set('p-tourapi-' + id, image.replace(/^http:/, 'https:'));
}
