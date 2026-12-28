export function mapLink(place: {
  id?: string;
  name: string;
  lat: number;
  lng: number;
  category?: string;
  addr?: string;
  hanok?: boolean;
}) {
  const query = new URLSearchParams({
    lat: String(place.lat),
    lng: String(place.lng),
    title: place.name,
    category: place.category || 'spot',
  });
  if (place.id) query.set('id', place.id);
  if (place.addr) query.set('addr', place.addr);
  if (place.hanok) query.set('hanok', '1');
  return '/map?' + query;
}
