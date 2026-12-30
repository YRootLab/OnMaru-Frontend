import React from 'react';
import styled from '@emotion/styled';
import { motion } from 'framer-motion';
import { HugeiconsIcon } from '@hugeicons/react';
import { Cancel01Icon, HeartIcon, Compass01Icon, BookOpen01Icon } from '@hugeicons/core-free-icons';
import { meok, palette } from '@/design-system/tokens';

export type ViewMode = 'roadview' | 'transcript';

const DrawerHeader = styled.header`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 0.65rem;
  border-bottom: 1px solid rgba(0, 0, 0, 0.04);
  flex-shrink: 0;

  [data-theme='dark'] & {
    border-bottom: 1px solid rgba(255, 255, 255, 0.06);
  }
`;

const HeaderLeftArea = styled.div`
  display: flex;
  align-items: center;
  min-width: 4rem;
`;

const SegmentedControl = styled.div`
  position: relative;
  display: inline-flex;
  align-items: center;
  padding: 0.28rem;
  border-radius: 9999px;
  background: #f4f4f3;
  border: 1px solid rgba(0, 0, 0, 0.04);

  [data-theme='dark'] & {
    background: rgba(255, 255, 255, 0.06);
    border: 1px solid rgba(255, 255, 255, 0.08);
  }
`;

const SegmentTab = styled.button<{ $active: boolean }>`
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.45rem;
  padding: 0.45rem 1rem;
  border-radius: 9999px;
  font-size: 0.825rem;
  font-weight: 600;
  color: ${({ $active }) => ($active ? '#171513' : meok[600])};
  background: transparent;
  border: none;
  cursor: pointer;
  z-index: 1;
  transition: color 0.2s ease;
  white-space: nowrap;

  [data-theme='dark'] & {
    color: ${({ $active }) => ($active ? '#ffffff' : meok[400])};
  }

  &:hover {
    color: ${({ $active }) => ($active ? '#171513' : meok[900])};
    [data-theme='dark'] & {
      color: ${({ $active }) => ($active ? '#ffffff' : meok[200])};
    }
  }

  .tab-icon {
    color: ${({ $active }) => ($active ? palette.juhong[500] : 'currentColor')};
    [data-theme='dark'] & {
      color: ${({ $active }) => ($active ? palette.juhong[400] : 'currentColor')};
    }
  }
`;

const ActiveTabPill = styled(motion.div)`
  position: absolute;
  inset: 0;
  border-radius: 9999px;
  background: #ffffff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  z-index: -1;

  [data-theme='dark'] & {
    background: #282521;
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.4);
  }
`;

const PlayerHeaderActions = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  min-width: 4rem;
  justify-content: flex-end;
`;

const HeartSaveButton = styled(motion.button)<{ $saved: boolean }>`
  display: inline-flex;
  width: 2.25rem;
  height: 2.25rem;
  align-items: center;
  justify-content: center;
  border-radius: 9999px;
  cursor: pointer;
  color: ${({ $saved }) => ($saved ? 'var(--color-action-secondary)' : meok[600])};
  background: ${({ $saved }) => ($saved ? 'var(--color-action-secondary-bg)' : '#efefed')};
  border: 1px solid ${({ $saved }) => ($saved ? 'var(--color-action-secondary-subtle)' : 'rgba(0, 0, 0, 0.05)')};

  [data-theme='dark'] & {
    color: ${({ $saved }) => ($saved ? 'var(--color-action-secondary)' : meok[300])};
    background: ${({ $saved }) => ($saved ? 'var(--color-action-secondary-bg)' : 'rgba(255, 255, 255, 0.08)')};
    border-color: ${({ $saved }) => ($saved ? 'var(--color-action-secondary-subtle)' : 'rgba(255, 255, 255, 0.08)')};
  }
`;

const CloseBtn = styled(motion.button)`
  display: flex;
  height: 2.25rem;
  width: 2.25rem;
  align-items: center;
  justify-content: center;
  border-radius: 9999px;
  color: ${meok[600]};
  background-color: #efefed;
  border: none;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    background-color: #e5e5e3;
    color: ${meok[900]};
  }

  [data-theme='dark'] & {
    background-color: rgba(255, 255, 255, 0.08);
    color: ${meok[300]};

    &:hover {
      background-color: rgba(255, 255, 255, 0.15);
      color: #ffffff;
    }
  }
`;

interface HeaderProps {
  activeViewMode: ViewMode;
  setActiveViewMode: (mode: ViewMode) => void;
  isSaved: boolean;
  onToggleSaved: () => void;
  closePlayer: () => void;
}

export function PlayerDrawerHeader({
  activeViewMode, setActiveViewMode, isSaved, onToggleSaved, closePlayer,
}: HeaderProps) {
  return (
    <DrawerHeader>
      <HeaderLeftArea />

      <SegmentedControl role="tablist" aria-label="플레이어 뷰 모드 선택">
        <SegmentTab
          role="tab"
          aria-selected={activeViewMode === 'roadview'}
          $active={activeViewMode === 'roadview'}
          onClick={() => setActiveViewMode('roadview')}
        >
          {activeViewMode === 'roadview' && (
            <ActiveTabPill
              layoutId="activeTabPill"
              transition={{ type: 'spring', stiffness: 450, damping: 35 }}
            />
          )}
          <HugeiconsIcon icon={Compass01Icon} size={15} className="tab-icon" strokeWidth={2.2} />
          <span>현장 사진</span>
        </SegmentTab>

        <SegmentTab
          role="tab"
          aria-selected={activeViewMode === 'transcript'}
          $active={activeViewMode === 'transcript'}
          onClick={() => setActiveViewMode('transcript')}
        >
          {activeViewMode === 'transcript' && (
            <ActiveTabPill
              layoutId="activeTabPill"
              transition={{ type: 'spring', stiffness: 450, damping: 35 }}
            />
          )}
          <HugeiconsIcon icon={BookOpen01Icon} size={15} className="tab-icon" strokeWidth={2.2} />
          <span>전체 대본</span>
        </SegmentTab>
      </SegmentedControl>

      <PlayerHeaderActions>
        <HeartSaveButton
          type="button"
          $saved={isSaved}
          whileTap={{ scale: 0.9 }}
          whileHover={{ scale: 1.06 }}
          onClick={onToggleSaved}
          aria-label={isSaved ? '마음에 담은 소리에서 제거' : '마음에 담은 소리에 추가'}
          title={isSaved ? '마음에 담음' : '마음에 담기'}
        >
          <HugeiconsIcon icon={HeartIcon} size={17} strokeWidth={2.2} fill={isSaved ? 'currentColor' : 'none'} />
        </HeartSaveButton>
        <CloseBtn
          type="button"
          whileTap={{ scale: 0.92 }}
          onClick={closePlayer}
          aria-label="패널 닫기"
        >
          <HugeiconsIcon icon={Cancel01Icon} size={18} strokeWidth={2.5} />
        </CloseBtn>
      </PlayerHeaderActions>
    </DrawerHeader>
  );
}
