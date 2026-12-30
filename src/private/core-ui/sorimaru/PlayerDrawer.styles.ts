import styled from '@emotion/styled';
import { motion } from 'framer-motion';
import { meok, surface, palette } from '@/design-system/tokens';

export const DrawerBackdrop = styled(motion.div)`
  position: fixed;
  inset: 0;
  z-index: 200;
  background-color: rgba(14, 16, 22, 0.75);
  backdrop-filter: blur(16px);
  display: flex;
  align-items: flex-end;
  justify-content: center;
  overscroll-behavior: contain;
  touch-action: none;

  @media (min-width: 1024px) {
    align-items: center;
    padding: 1.5rem;
  }
`;

export const DrawerPanel = styled(motion.aside)`
  position: relative;
  width: 100%;
  max-width: 36rem;
  height: min(90dvh, 48rem);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  overscroll-behavior: contain;
  touch-action: pan-y;
  border-top-left-radius: 1.75rem;
  border-top-right-radius: 1.75rem;
  background-color: #ffffff;
  padding: 1.25rem 1.25rem 1rem;
  padding-bottom: calc(0.875rem + env(safe-area-inset-bottom));
  box-shadow: 0 -12px 48px rgba(0, 0, 0, 0.2);
  scrollbar-width: none;
  &::-webkit-scrollbar {
    display: none;
  }

  [data-theme='dark'] & {
    background-color: ${surface.dark.app};
    color: ${meok[100]};
    box-shadow: 0 -12px 48px rgba(0, 0, 0, 0.7);
    border: 1px solid rgba(255, 255, 255, 0.08);
  }

  @media (min-width: 768px) {
    max-width: 40rem;
    padding: 1.35rem 1.5rem 1.15rem;
  }

  @media (min-width: 1024px) {
    border-radius: 1.75rem;
    height: min(86vh, 46rem);
    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  }
`;

export const MainViewArea = styled.div`
  display: flex;
  flex-direction: column;
  min-height: 0;
  flex: 1;
  overflow: hidden;
  padding: 0.5rem 0.2rem 0;
`;


export const RoadviewSplitModeContainer = styled(motion.div)`
  display: flex;
  flex-direction: column;
  min-height: 0;
  flex: 1;
  gap: 0.6rem;
  overflow: hidden;
  padding: 0.2rem 0.25rem 0.4rem;
`;


export const TopMediaWrap = styled.div`
  width: 100%;
  flex: 0 0 auto;
  aspect-ratio: 16 / 9;
  border-radius: 1.25rem;
  overflow: hidden;
  border: 1px solid rgba(0, 0, 0, 0.06);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);

  [data-theme='dark'] & {
    box-shadow: 0 6px 24px rgba(0, 0, 0, 0.45);
    border: 1px solid rgba(255, 255, 255, 0.08);
  }
`;




export const CompactTranscriptWrap = styled.div`
  width: 100%;
  flex: 1;
  min-height: 0;
  overflow: hidden;
  position: relative;
  padding: 0 0.2rem;
`;

export const FullTranscriptModeContainer = styled(motion.div)`
  display: flex;
  flex-direction: column;
  min-height: 0;
  flex: 1;
  gap: 0.5rem;
  overflow: hidden;
  padding: 0.2rem 0.25rem;
`;

export const FullStoryMeta = styled(motion.div)`
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  flex-shrink: 0;
  padding: 0 0.35rem;

  .main-title {
    margin: 0;
    font-family: var(--font-hanok);
    font-size: 1.2rem;
    font-weight: 700;
    color: ${meok[900]};

    [data-theme='dark'] & {
      color: #ffffff;
    }
  }

  .sub-info {
    margin: 0;
    font-size: 0.8125rem;
    color: ${palette.juhong[600]};
    font-weight: 600;
    display: flex;
    align-items: center;
    gap: 0.35rem;

    [data-theme='dark'] & {
      color: ${palette.juhong[400]};
    }
  }
`;

export const HashtagsScrollWrap = styled(motion.div)`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  overflow-x: auto;
  padding: 0.1rem 0 0.15rem;
  scrollbar-width: none;
  &::-webkit-scrollbar {
    display: none;
  }
`;

export const HashtagChip = styled.span`
  display: inline-flex;
  align-items: center;
  font-size: 0.75rem;
  font-weight: 500;
  color: ${meok[500]};
  background: transparent;
  border: none;
  padding: 0;
  white-space: nowrap;
  flex-shrink: 0;

  [data-theme='dark'] & {
    color: ${meok[400]};
    background: transparent;
    border: none;
  }
`;

export const FullTranscriptPanelWrap = styled(motion.div)`
  width: 100%;
  flex: 1;
  min-height: 0;
  overflow: hidden;
  position: relative;
`;
