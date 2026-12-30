import SavePlaceButton from '@/features/saved-resources/components/SavePlaceButton';
import { useBookmarkStore } from '../hooks/useBookmarkStore';

type Props = { placeId: string; placeName: string; initialSaved?: boolean; compact?: boolean };

export default function MapSaveButton(props: Props) {
  const saved = useBookmarkStore(s => s.isBookmarked(props.placeId));
  const status = useBookmarkStore(s => s.placeStatus);
  const toggle = useBookmarkStore(s => s.toggleBookmark);
  const remove = useBookmarkStore(s => s.removeBookmark);
  const active = saved || (status !== 'ready' && !!props.initialSaved);
  return <SavePlaceButton {...props} controlled={{
    saved: active,
    toggle: () => active ? remove(props.placeId) : toggle({ id: props.placeId, name: props.placeName }),
  }} />;
}
