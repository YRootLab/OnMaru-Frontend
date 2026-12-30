import { useState } from 'react';
import { CheckIcon, PenLineIcon, Cancel01Icon } from '@hugeicons/core-free-icons';
import { toast } from 'sonner';
import type { OnmaruTheme } from '@/design-system/tokens';
import { HugeiconsIcon } from '@hugeicons/react';
import { RecordGrid, CardListRow } from './MyPage.styles';
import { EmptyState } from './EmptyState';

interface Exploration {
  id: string;
  title: string;
  board: { candidates: readonly unknown[] };
}

interface Journey {
  id: string;
  plan: {
    title: string;
    region: string;
    routeCard: { days?: readonly unknown[]; duration: string };
  };
}

export function SavedExplorations<T extends Exploration>({
  theme,
  savedExplorations,
  openExploration,
  removeSavedExploration,
  renameSavedExploration,
}: {
  theme: OnmaruTheme;
  savedExplorations: T[];
  openExploration: (item: T) => void;
  removeSavedExploration: (id: string) => void;
  renameSavedExploration: (id: string, title: string) => void;
}) {
  return (
    <div>
      {savedExplorations.length === 0 ? (
        <EmptyState text="아직 저장한 여정이 없어요." linkHref="/" linkText="홈에서 여정 탐색하기" theme={theme} />
      ) : (
        <RecordGrid>
          {savedExplorations.map((item) => (
            <SavedExplorationRow
              key={item.id}
              item={item}
              theme={theme}
              onOpen={() => openExploration(item)}
              onRemove={() => {
                removeSavedExploration(item.id);
                toast.success(`'${item.title}' 저장을 취소했어요.`);
              }}
              onRename={(title) => renameSavedExploration(item.id, title)}
            />
          ))}
        </RecordGrid>
      )}
    </div>
  );
}

export function SavedJourneys<T extends Journey>({
  theme,
  savedJourneys,
  openJourney,
  removeJourney,
}: {
  theme: OnmaruTheme;
  savedJourneys: T[];
  openJourney: (item: T) => void;
  removeJourney: (id: string) => void;
}) {
  const c = theme.colors;
  return (
    <div>
      {savedJourneys.length === 0 ? (
        <EmptyState text="아직 보관한 맞춤 여정이 없어요." linkHref="/" linkText="홈에서 AI 여정 짓기" theme={theme} />
      ) : (
        <RecordGrid>
          {savedJourneys.map((item) => (
            <CardListRow key={item.id} $hoverBg={`${c.action.primary}0D`}>
              <button
                type="button"
                onClick={() => openJourney(item)}
                style={{
                  flex: 1,
                  minWidth: 0,
                  background: 'transparent',
                  border: 0,
                  padding: 0,
                  textAlign: 'left',
                  cursor: 'pointer',
                }}
              >
                <span style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
                  <span style={{ display: 'block', fontSize: '11.5px', fontWeight: 700, color: c.action.primary }}>
                    {item.plan.region}
                  </span>
                  {item.plan.routeCard.days && item.plan.routeCard.days.length > 1 && (
                    <span
                      style={{
                        display: 'block',
                        fontSize: '10.5px',
                        fontWeight: 600,
                        color: '#3b82f6',
                        backgroundColor: 'rgba(59, 130, 246, 0.12)',
                        padding: '1px 8px',
                        borderRadius: '9999px',
                      }}
                    >
                      {item.plan.routeCard.duration}
                    </span>
                  )}
                </span>
                <span
                  style={{
                    display: 'block',
                    fontSize: '14px',
                    fontWeight: 700,
                    color: c.text.primary,
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {item.plan.title}
                </span>
              </button>

              <button
                type="button"
                aria-label={`${item.plan.title} 보관 취소`}
                onClick={() => {
                  removeJourney(item.id);
                  toast.success(`'${item.plan.title}' 보관을 취소했어요.`);
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: '28px',
                  height: '28px',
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

function SavedExplorationRow({
  item,
  theme,
  onOpen,
  onRemove,
  onRename,
}: {
  item: Exploration;
  theme: OnmaruTheme;
  onOpen: () => void;
  onRemove: () => void;
  onRename: (title: string) => void;
}) {
  const c = theme.colors;
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(item.title);

  function commitRename() {
    const trimmed = draft.trim();
    if (trimmed && trimmed !== item.title) onRename(trimmed);
    setIsEditing(false);
  }

  return (
    <CardListRow $hoverBg={`${c.action.primary}0D`}>
      {isEditing ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            commitRename();
          }}
          style={{ flex: 1, minWidth: 0, display: 'flex', alignItems: 'center', gap: '8px' }}
        >
          <input
            autoFocus
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={commitRename}
            style={{
              flex: 1,
              minWidth: 0,
              fontSize: '14px',
              fontWeight: 700,
              color: c.text.primary,
              border: 'none',
              borderRadius: '8px',
              padding: '6px 10px',
              background: c.bg.app,
              outline: 'none',
              boxShadow: `0 0 0 2px ${c.action.primary}`,
            }}
          />
          <button
            type="submit"
            aria-label="이름 저장"
            style={{
              display: 'flex',
              border: 'none',
              background: 'transparent',
              color: c.success.primary,
              cursor: 'pointer',
              flexShrink: 0,
            }}
          >
            <HugeiconsIcon icon={CheckIcon} size={18} />
          </button>
        </form>
      ) : (
        <button
          type="button"
          onClick={onOpen}
          style={{
            flex: 1,
            minWidth: 0,
            background: 'transparent',
            border: 0,
            padding: 0,
            textAlign: 'left',
            cursor: 'pointer',
          }}
        >
          <span
            style={{
              display: 'block',
              fontSize: '11.5px',
              fontWeight: 700,
              color: c.action.primary,
              marginBottom: '3px',
            }}
          >
            후보 {item.board.candidates.length}곳 탐색 완료
          </span>
          <span
            style={{
              display: 'block',
              fontSize: '14px',
              fontWeight: 700,
              color: c.text.primary,
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {item.title}
          </span>
        </button>
      )}

      {!isEditing && (
        <button
          type="button"
          aria-label={`${item.title} 이름 수정`}
          onClick={() => {
            setDraft(item.title);
            setIsEditing(true);
          }}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '28px',
            height: '28px',
            borderRadius: '50%',
            border: 'none',
            background: 'transparent',
            color: c.text.muted,
            cursor: 'pointer',
            flexShrink: 0,
          }}
        >
          <HugeiconsIcon icon={PenLineIcon} size={14} />
        </button>
      )}

      <button
        type="button"
        aria-label={`${item.title} 저장 취소`}
        onClick={onRemove}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: '28px',
          height: '28px',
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
  );
}
