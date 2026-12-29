import { cache } from 'react';
import type { Metadata } from 'next';
import PlaceDetailView from '@/features/k-culture-discovery/presentation/components/PlaceDetailView';
import JsonLd from '@/shared/components/JsonLd';
import { buildLocalizedUrl, OG_IMAGE, withLocalizedMetadata } from '@/shared/utils/seo';
import { fetchDiscoveryPlaceDetail } from '@/features/k-culture-discovery/infrastructure/discoverySource';

const getPlaceDetailSafely = cache(async (placeId: string) => {
  try {
    return await fetchDiscoveryPlaceDetail(placeId);
  } catch {
    return null;
  }
});

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; placeId: string }>;
}): Promise<Metadata> {
  const { locale, placeId } = await params;
  const place = await getPlaceDetailSafely(decodeURIComponent(placeId));
  if (!place) return { title: '장소 상세 — 탐색마루 | 온마루' };

  const image = place.images[0] ?? OG_IMAGE.url;
  const pathname = `/discover/places/${placeId}`;
  return withLocalizedMetadata({
    title: `${place.name} — 탐색마루 | 온마루`,
    description: place.description || `${place.name} — ${place.address}`,
    openGraph: {
      title: `${place.name} | 온마루`,
      description: place.description || `${place.name} — ${place.address}`,
      images: [{ url: image }],
      type: 'website',
    },
  }, pathname, locale);
}

export default async function PlaceDetailPage({
  params,
}: {
  params: Promise<{ locale: string; placeId: string }>;
}) {
  const { locale, placeId } = await params;
  const decoded = decodeURIComponent(placeId);
  const place = await getPlaceDetailSafely(decoded);

  const jsonLd = place
    ? {
        '@context': 'https://schema.org',
        '@type': 'TouristAttraction',
        name: place.name,
        description: place.description,
        address: {
          '@type': 'PostalAddress',
          streetAddress: place.address,
          addressCountry: 'KR',
        },
        ...(place.coordinates && {
          geo: {
            '@type': 'GeoCoordinates',
            latitude: place.coordinates.latitude,
            longitude: place.coordinates.longitude,
          },
        }),
        ...(place.images[0] && { image: place.images[0] }),
        url: buildLocalizedUrl(`/discover/places/${encodeURIComponent(decoded)}`, locale),
      }
    : null;

  return (
    <>
      {jsonLd && <JsonLd data={jsonLd} />}
      <PlaceDetailView placeId={decoded} backHref="/discover" />
    </>
  );
}
