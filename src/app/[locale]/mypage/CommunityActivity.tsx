import { Comment01Icon, FlameIcon, HeartIcon } from '@hugeicons/core-free-icons';
import type { Warmth } from '@/features/map/types';
import type { OnmaruTheme } from '@/design-system/tokens';
import { HugeiconsIcon } from '@hugeicons/react';
import { SectionTitle, SurfaceCard, CardListRow, RecordGrid } from './MyPage.styles';
import { EmptyState } from './EmptyState';

interface CommunityProps {
  theme: OnmaruTheme;
  journeyThreads: { threadId: string; title: string; turnCount: number; lastQuery: string; updatedAt: string }[];
  myVisitReviews: { id: string; placeName: string; text: string; likeCount: number; createdAt: string }[];
  myWarmths: Warmth[];
  formatRelativeTime: (date: string) => string;
}

export function CommunityActivity({
  theme,
  journeyThreads,
  myVisitReviews,
  myWarmths,
  formatRelativeTime,
}: CommunityProps) {
  const c = theme.colors;
  return (
    <>
      {/* 질문 기록 */}
      <div>
        <SectionTitle $color={c.text.primary}>
          <HugeiconsIcon icon={Comment01Icon} size={18} color={c.action.primary} />내 질문 기록{' '}
          {journeyThreads.length > 0 && `(${journeyThreads.length})`}
        </SectionTitle>
        {journeyThreads.length === 0 ? (
          <SurfaceCard $bg={c.bg.surface}>
            <EmptyState
              text="아직 생성한 질문 기록이 없어요."
              linkHref="/"
              linkText="홈에서 여정 만들기"
              theme={theme}
            />
          </SurfaceCard>
        ) : (
          <RecordGrid>
            {journeyThreads.map((thread) => (
              <CardListRow key={thread.threadId} $hoverBg={`${c.action.primary}0D`}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      marginBottom: '4px',
                    }}
                  >
                    <span
                      style={{
                        fontSize: '14px',
                        fontWeight: 700,
                        color: c.text.primary,
                        flex: 1,
                        minWidth: 0,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {thread.title}
                    </span>
                    <span
                      style={{
                        fontSize: '11px',
                        fontWeight: 600,
                        color: c.text.muted,
                        marginLeft: '8px',
                        flexShrink: 0,
                      }}
                    >
                      대화 {thread.turnCount}회
                    </span>
                  </div>
                  <div
                    style={{
                      fontSize: '12.5px',
                      color: c.text.secondary,
                      marginBottom: '4px',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {thread.lastQuery}
                  </div>
                  <div style={{ fontSize: '11.5px', color: c.text.muted }}>{formatRelativeTime(thread.updatedAt)}</div>
                </div>
              </CardListRow>
            ))}
          </RecordGrid>
        )}
      </div>

      {/* 내 방문후기 & 온기 한줄평 */}
      <div>
        <SectionTitle $color={c.text.primary}>
          <HugeiconsIcon icon={FlameIcon} size={18} color={c.action.primary} />
          내가 남긴 방문후기 & 온기
        </SectionTitle>
        {myVisitReviews.length === 0 && myWarmths.length === 0 ? (
          <SurfaceCard $bg={c.bg.surface}>
            <EmptyState
              text="아직 남긴 방문후기나 온기가 없어요."
              linkHref="/map"
              linkText="지도에서 후기 남기기"
              theme={theme}
            />
          </SurfaceCard>
        ) : (
          <RecordGrid>
            {myVisitReviews.map((review) => (
              <CardListRow key={review.id} $hoverBg={`${c.action.primary}0D`}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      marginBottom: '4px',
                    }}
                  >
                    <span style={{ fontSize: '14px', fontWeight: 700, color: c.text.primary }}>{review.placeName}</span>
                    <span
                      style={{
                        fontSize: '11.5px',
                        color: c.action.primary,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '3px',
                        fontWeight: 700,
                      }}
                    >
                      <HugeiconsIcon icon={HeartIcon} size={12} fill={c.action.primary} color={c.action.primary} />
                      {review.likeCount}
                    </span>
                  </div>
                  <p style={{ margin: 0, fontSize: '13.5px', color: c.text.secondary, lineHeight: 1.5 }}>
                    {review.text}
                  </p>
                  <div style={{ marginTop: '6px', fontSize: '11.5px', color: c.text.muted }}>
                    방문후기 · {formatRelativeTime(review.createdAt)}
                  </div>
                </div>
              </CardListRow>
            ))}

            {myWarmths.map((w) => {
              const moodColor = w.mood === '북적' ? c.action : c.success;
              return (
                <CardListRow key={w.id} $hoverBg={`${c.action.primary}0D`}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                      <span style={{ fontSize: '14px', fontWeight: 700, color: c.text.primary }}>{w.placeName}</span>
                      <span
                        style={{
                          fontSize: '11px',
                          fontWeight: 700,
                          padding: '2px 8px',
                          borderRadius: '9999px',
                          color: moodColor.primary,
                          backgroundColor: moodColor.primaryBg,
                        }}
                      >
                        <HugeiconsIcon
                          icon={FlameIcon}
                          size={11}
                          style={{ verticalAlign: '-1px', marginRight: '2px' }}
                        />
                        {w.mood}
                      </span>
                    </div>
                    <p style={{ margin: 0, fontSize: '13.5px', color: c.text.secondary, lineHeight: 1.5 }}>{w.text}</p>
                    <div style={{ marginTop: '6px', fontSize: '11.5px', color: c.text.muted }}>
                      온기 한줄평 · {formatRelativeTime(w.createdAt)}
                    </div>
                  </div>
                </CardListRow>
              );
            })}
          </RecordGrid>
        )}
      </div>
    </>
  );
}
