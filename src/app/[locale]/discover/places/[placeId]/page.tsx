import type { Metadata } from 'next';
import PlaceDetailView from '@/features/k-culture-discovery/presentation/components/PlaceDetailView';
import JsonLd from '@/shared/components/JsonLd';
import { buildAlternates, OG_IMAGE } from '@/shared/utils/seo';
import { fetchDiscoveryPlaceDetail } from '@/features/k-culture-discovery/infrastructure/discoverySource';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ placeId: string }>;
}): Promise<Metadata> {
  const { placeId } = await params;
  const place = await fetchDiscoveryPlaceDetail(decodeURIComponent(placeId));
  if (!place) return { title: '장소 상세 — 탐색마루 | 온마루' };

  const image = place.images[0] ?? OG_IMAGE.url;
  const pathname = `/discover/places/${placeId}`;
  return {
    title: `${place.name} — 탐색마루 | 온마루`,
    description: place.description || `${place.name} — ${place.address}`,
    alternates: buildAlternates(pathname),
    openGraph: {
      title: `${place.name} | 온마루`,
      description: place.description || `${place.name} — ${place.address}`,
      images: [{ url: image }],
      type: 'website',
    },
  };
}

export default async function PlaceDetailPage({
  params,
}: {
  params: Promise<{ placeId: string }>;
}) {
  const { placeId } = await params;
  const decoded = decodeURIComponent(placeId);
  const place = await fetchDiscoveryPlaceDetail(decoded);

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
        url: `https://onmaru.site/ko/discover/places/${encodeURIComponent(decoded)}`,
      }
    : null;

  return (
    <>
      {jsonLd && <JsonLd data={jsonLd} />}
      <PlaceDetailView placeId={decoded} backHref="/discover" />
    </>
  );
}
