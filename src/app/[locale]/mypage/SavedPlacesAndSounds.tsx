import { Link } from '@/i18n/navigation';
import { Music01Icon, MapPinIcon, HeartIcon, Bookmark01Icon, Cancel01Icon } from '@hugeicons/core-free-icons';
import type { OnmaruTheme } from '@/design-system/tokens';
import { HugeiconsIcon } from '@hugeicons/react';
import { SectionTitle, SurfaceCard, CardListRow, RecordGrid } from './MyPage.styles';
import { EmptyState } from './EmptyState';

interface Sound {
  durationSeconds?: number | null;
  storyId: string;
  title: string;
  imageUrl?: string | null;
  region: { name: string };
}

export function SavedSounds({
  theme,
  savedSounds,
  removeSavedSound,
}: {
  theme: OnmaruTheme;
  savedSounds: Sound[];
  removeSavedSound: (id: string) => void;
}) {
  const c = theme.colors;
  return (
    <div>
      <SectionTitle $color={c.text.primary}>
        <HugeiconsIcon icon={Music01Icon} size={18} color={c.action.primary} />
        마음에 담은 소리 {savedSounds.length > 0 && `(${savedSounds.length})`}
      </SectionTitle>
      {savedSounds.length === 0 ? (
        <SurfaceCard $bg={c.bg.surface}>
          <EmptyState
            text="해설 옆 하트를 누르면 여기서 다시 들을 수 있어요."
            linkHref="/sorimaru"
            linkText="소리마루 둘러보기"
            theme={theme}
          />
        </SurfaceCard>
      ) : (
        <RecordGrid>
          {savedSounds.map((sound) => (
            <CardListRow key={sound.storyId} $hoverBg={`${c.action.primary}0D`}>
              {sound.imageUrl ? (
                <img
                  src={sound.imageUrl}
                  alt=""
                  style={{ width: '44px', height: '44px', borderRadius: '10px', objectFit: 'cover', flexShrink: 0 }}
                />
              ) : (
                <div
                  style={{
                    width: '44px',
                    height: '44px',
                    borderRadius: '10px',
                    backgroundColor: c.bg.card,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <HugeiconsIcon icon={Music01Icon} size={18} color={c.text.muted} />
                </div>
              )}
              <Link
                style={{ flex: 1, minWidth: 0, textDecoration: 'none' }}
                href={`/sorimaru?stid=${encodeURIComponent(sound.storyId)}`}
              >
                <div
                  style={{
                    fontSize: '14px',
                    fontWeight: 700,
                    color: c.text.primary,
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {sound.title}
                </div>
                {(sound.region.name || !!sound.durationSeconds) && (
                  <div
                    style={{
                      fontSize: '12px',
                      color: c.text.muted,
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                      marginTop: '2px',
                    }}
                  >
                    {sound.region.name && <HugeiconsIcon icon={MapPinIcon} size={11} />}
                    {sound.region.name}
                    {sound.durationSeconds ? (
                      <span>
                        {sound.region.name && ' · '}
                        {Math.floor(sound.durationSeconds / 60)}:{String(sound.durationSeconds % 60).padStart(2, '0')}
                      </span>
                    ) : null}
                  </div>
                )}
              </Link>
              <button
                type="button"
                aria-pressed="true"
                aria-label={`${sound.title} 마음 담기 취소`}
                onClick={() => {
                  removeSavedSound(sound.storyId);
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: '44px',
                  height: '44px',
                  borderRadius: '50%',
                  border: 'none',
                  background: 'transparent',
                  color: c.text.muted,
                  cursor: 'pointer',
                  flexShrink: 0,
                }}
              >
                <HugeiconsIcon icon={HeartIcon} size={18} color={c.action.primary} fill={c.action.primary} />
              </button>
            </CardListRow>
          ))}
        </RecordGrid>
      )}
    </div>
  );
}

export function SavedPlaces({
  theme,
  bookmarks,
  removeBookmark,
}: {
  theme: OnmaruTheme;
  bookmarks: { id: string; name: string; addr?: string; image?: string | null }[];
  removeBookmark: (id: string) => void;
}) {
  const c = theme.colors;
  return (
    <div>
      <SectionTitle $color={c.text.primary}>
        <HugeiconsIcon icon={Bookmark01Icon} size={18} color={c.action.primary} />
        북마크한 장소 {bookmarks.length > 0 && `(${bookmarks.length})`}
      </SectionTitle>
      {bookmarks.length === 0 ? (
        <SurfaceCard $bg={c.bg.surface}>
          <EmptyState
            text="다시 가고 싶은 장소에서 저장을 눌러 보세요."
            linkHref="/map"
            linkText="지도에서 장소 둘러보기"
            theme={theme}
          />
        </SurfaceCard>
      ) : (
        <RecordGrid>
          {bookmarks.map((place) => (
            <CardListRow key={place.id} $hoverBg={`${c.action.primary}0D`}>
              {place.image ? (
                <img src={place.image} alt="" width={54} height={54} style={{ borderRadius: 9, objectFit: 'cover' }} />
              ) : (
                <span
                  style={{
                    display: 'grid',
                    placeItems: 'center',
                    width: 54,
                    height: 54,
                    borderRadius: 9,
                    background: '#ff893c12',
                  }}
                >
                  <HugeiconsIcon icon={Bookmark01Icon} size={18} color="#ff893c" fill="#ff893c" />
                </span>
              )}
              <Link
                href={`/map?mode=info&id=${encodeURIComponent(place.id)}`}
                style={{ flex: 1, minWidth: 0, textDecoration: 'none' }}
              >
                <div
                  style={{
                    fontSize: '14px',
                    fontWeight: 700,
                    color: c.text.primary,
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {place.name}
                </div>
                {place.addr && (
                  <div
                    style={{
                      fontSize: '12px',
                      color: c.text.muted,
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                      marginTop: '2px',
                    }}
                  >
                    <HugeiconsIcon icon={MapPinIcon} size={11} />
                    {place.addr}
                  </div>
                )}
              </Link>

              <button
                type="button"
                aria-label={`${place.name} 북마크 삭제`}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  removeBookmark(place.id);
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: '44px',
                  height: '44px',
                  borderRadius: '50%',
                  border: 'none',
                  background: 'transparent',
                  color: c.text.muted,
                  cursor: 'pointer',
                  flexShrink: 0,
                }}
              >
                <HugeiconsIcon icon={Cancel01Icon} size={15} />
              </button>
            </CardListRow>
          ))}
        </RecordGrid>
      )}
    </div>
  );
}
