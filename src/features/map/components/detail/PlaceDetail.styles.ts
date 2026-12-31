import { SkeletonBlock } from '@/shared/components/SkeletonBlock';
import styled from '@emotion/styled';
import { keyframes } from '@emotion/react';
import { lightPalette, darkPalette, palette, meok, surface, typographyRole } from '@/design-system/tokens';

export const fadeIn = keyframes`
  from { opacity: 0; transform: translateY(4px); }
  to { opacity: 1; transform: translateY(0); }
`;

export const DetailWrapper = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
  background: #ffffff;
  overflow: hidden;
  outline: none;

  [data-theme='dark'] & {
    background: ${surface.dark.card};
    box-shadow: var(--shadow-card-inset);
  }
`;

export const HeaderBar = styled.header`
  flex: none;
  height: 52px;
  padding: 0 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #ffffff;
  z-index: 5;

  [data-theme='dark'] & {
    background: ${surface.dark.card};
    border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  }
`;

export const HeaderBadge = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 10px;
  border-radius: 9999px;
  background: rgba(78, 89, 104, 0.08);
  color: ${meok[700]};
  font-size: ${typographyRole.caption.fontSize};
  font-weight: 500;
  letter-spacing: 0.06em;
  border: none;

  [data-theme='dark'] & {
    background: rgba(255, 255, 255, 0.08);
    color: ${meok[400]};
  }
`;

export const BackToPopularBtn = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 5px 10px 5px 6px;
  border-radius: 9999px;
  background: rgba(78, 89, 104, 0.08);
  color: ${meok[900]};
  font-family: inherit;
  font-size: ${typographyRole.label.fontSize};
  font-weight: 500;
  border: none;
  cursor: pointer;
  transition: all 0.15s ease;

  &:hover {
    background: rgba(78, 89, 104, 0.14);
    transform: translateX(-1.5px);
  }

  &:active {
    transform: scale(0.96);
  }

  [data-theme='dark'] & {
    background: rgba(255, 255, 255, 0.08);
    color: ${meok[100]};
  }
`;

export const CloseButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  padding: 0;
  border: none;
  border-radius: 50%;
  background: rgba(25, 31, 40, 0.04);
  color: ${meok[700]};
  cursor: pointer;
  transition: all 0.15s ease;

  &:hover {
    background: rgba(25, 31, 40, 0.08);
    color: ${meok[900]};
  }

  &:active {
    transform: scale(0.92);
  }

  [data-theme='dark'] & {
    background: rgba(255, 255, 255, 0.08);
    color: ${meok[400]};

    &:hover {
      background: rgba(255, 255, 255, 0.14);
      color: #ffffff;
    }
  }
`;

export const ScrollBody = styled.div`
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  animation: ${fadeIn} 0.2s ease-out;
`;

export const TitleSection = styled.div`
  padding: 16px 16px 12px;
`;

export const PlaceTitle = styled.h2`
  font-family: var(--font-traditional);
  margin: 0 0 4px;
  font-size: 20px;
  font-weight: 700;
  color: ${meok[900]};
  line-height: 1.35;
  letter-spacing: -0.01em;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  outline: none;

  [data-theme='dark'] & {
    color: #ffffff;
  }
`;

export const PlaceAddress = styled.p`
  margin: 0 0 10px;
  font-size: ${typographyRole.label.fontSize};
  color: ${meok[500]};

  [data-theme='dark'] & {
    color: #e2e8f0;
  }
`;

export const BadgeRow = styled.div`
  margin-block: 8px;
  line-height: 1.5;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
`;

export const Badge = styled.span`
  padding: 3px 9px;
  border-radius: 9999px;
  font-size: ${typographyRole.caption.fontSize};
  font-weight: 400;
  color: ${meok[700]};
  background: rgba(78, 89, 104, 0.07);
  border: none;

  [data-theme='dark'] & {
    background: rgba(255, 255, 255, 0.1);
    color: #f1f5f9;
  }
`;

export const SmartFeatureRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 8px;
`;

export const SmartFeatureChip = styled.span<{ $type?: 'free' | 'parking' | 'audio' | 'general' }>`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 3px 8px;
  border-radius: var(--radius-md);
  font-size: ${typographyRole.caption.fontSize};
  font-weight: 500;
  color: ${({ $type }) =>
    $type === 'audio' ? lightPalette.jangmi[700] : meok[700]};
  background: ${({ $type }) =>
    $type === 'audio' ? 'rgba(212, 32, 88, 0.08)' : 'rgba(78, 89, 104, 0.06)'};
  border: none;

  [data-theme='dark'] & {
    background: ${({ $type }) =>
      $type === 'audio' ? 'rgba(248, 78, 118, 0.2)' : 'rgba(255, 255, 255, 0.1)'};
    color: ${({ $type }) =>
      $type === 'audio' ? '#f472b6' : '#e2e8f0'};
  }
`;

export const HeroActionGrid = styled.div`
  display: flex;
  align-items: stretch;
  gap: 8px;
  padding: 0 16px 14px;

  & > * {
    flex: 1;
    min-width: 0;
  }
`;

export const LiveWarmthMeter = styled.div`
  margin: 0 16px 12px;
  padding: 10px 14px;
  border-radius: 14px;
  background: #f8f8f7;
  border: none;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  box-sizing: border-box;

  [data-theme='dark'] & {
    background: ${surface.dark.surface};
  }
`;

export const LiveWarmthStatus = styled.div`
  display: flex;
  align-items: center;
  gap: 7px;
  font-size: ${typographyRole.label.fontSize};
  font-weight: 500;
  color: ${meok[900]};
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;

  [data-theme='dark'] & {
    color: #ffffff;
  }
`;

export const LiveWarmthPulse = styled.span<{ $busy: boolean }>`
  width: 7px;
  height: 7px;
  border-radius: 50%;
  flex-shrink: 0;
  background: ${({ $busy }) => ($busy ? palette.juhong[400] : palette.juhong[500])};
  box-shadow: var(--shadow-sm);
`;

const mascotBounce = keyframes`
  0%, 100% {
    transform: translateY(0) rotate(0deg);
  }
  50% {
    transform: translateY(-2px) rotate(4deg);
  }
`;

export const LiveWarmthMascot = styled.img`
  width: 22px;
  height: 22px;
  object-fit: contain;
  flex-shrink: 0;
  display: block;
  filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.12));
  animation: ${mascotBounce} 2.2s ease-in-out infinite;

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;


export const StampCheckInBanner = styled.div<{ $isVisited: boolean }>`
  margin: 0 16px 14px;
  padding: 10px 14px;
  border-radius: 14px;
  background: ${({ $isVisited }) =>
    $isVisited ? 'rgba(0, 196, 113, 0.08)' : 'rgba(255, 85, 0, 0.08)'};
  border: none;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  transition: all 0.2s ease;

  [data-theme='dark'] & {
    background: ${({ $isVisited }) =>
      $isVisited ? 'rgba(0, 196, 113, 0.18)' : 'rgba(255, 85, 0, 0.12)'};
  }
`;

export const StampBannerLeft = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
`;

export const StampBannerText = styled.div`
  display: flex;
  flex-direction: column;
  min-width: 0;
`;

export const StampBannerTitle = styled.span`
  font-family: var(--font-traditional);
  font-size: 13px;
  font-weight: 700;
  color: ${meok[900]};

  [data-theme='dark'] & {
    color: #ffffff;
  }
`;

export const StampBannerSub = styled.span`
  font-size: ${typographyRole.caption.fontSize};
  color: ${meok[500]};

  [data-theme='dark'] & {
    color: ${meok[400]};
  }
`;

export const StampActionBtn = styled.button<{ $isVisited: boolean }>`
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 6px 12px;
  border: none;
  border-radius: var(--radius-md);
  font-size: ${typographyRole.caption.fontSize};
  font-weight: 700;
  cursor: pointer;

  &:disabled {
    cursor: wait;
    opacity: 0.6;
  }
  white-space: nowrap;
  background: ${({ $isVisited }) => ($isVisited ? 'rgba(0, 196, 113, 0.15)' : palette.juhong[800])};
  color: ${({ $isVisited }) => ($isVisited ? palette.cheongrok[700] : '#ffffff')};
  transition: opacity 0.15s ease, transform 0.1s ease, background 0.15s ease;

  &:hover {
    opacity: 0.94;
    background: ${({ $isVisited }) => ($isVisited ? 'rgba(0, 196, 113, 0.22)' : palette.juhong[700])};
  }

  &:active {
    transform: scale(0.96);
  }

  [data-theme='dark'] & {
    background: ${({ $isVisited }) => ($isVisited ? 'rgba(0, 196, 113, 0.25)' : palette.juhong[700])};
    color: ${({ $isVisited }) => ($isVisited ? palette.cheongrok[300] : '#ffffff')};

    &:hover {
      background: ${({ $isVisited }) => ($isVisited ? 'rgba(0, 196, 113, 0.32)' : palette.juhong[800])};
    }
  }
`;

export const LiveWarmthCount = styled.span`
  font-size: ${typographyRole.caption.fontSize};
  color: ${palette.juhong[600]};
  font-weight: 700;
  flex-shrink: 0;
  white-space: nowrap;

  [data-theme='dark'] & {
    color: ${palette.juhong[300]};
  }
`;

export const HeroActionTile = styled.button<{ $highlight?: boolean; $isWarmth?: boolean }>`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 5px;
  padding: 10px 2px;
  border-radius: 14px;
  border: none;
  background: ${({ $highlight, $isWarmth }) =>
    $highlight
      ? 'rgba(212, 32, 88, 0.08)'
      : $isWarmth
        ? 'rgba(255, 85, 0, 0.08)'
        : 'rgba(78, 89, 104, 0.06)'};
  color: ${({ $highlight, $isWarmth }) =>
    $highlight
      ? lightPalette.jangmi[700]
      : $isWarmth
        ? palette.juhong[600]
        : meok[700]};
  cursor: pointer;
  transition: all 0.15s cubic-bezier(0.16, 1, 0.3, 1);
  text-decoration: none;

  &:hover {
    background: ${({ $highlight, $isWarmth }) =>
      $highlight
        ? 'rgba(212, 32, 88, 0.15)'
        : $isWarmth
          ? 'rgba(255, 85, 0, 0.15)'
          : 'rgba(78, 89, 104, 0.12)'};
    color: ${({ $highlight, $isWarmth }) =>
      $highlight
        ? lightPalette.jangmi[900]
        : $isWarmth
          ? palette.juhong[800]
          : meok[900]};
    transform: translateY(-1.5px);
  }

  &:active {
    transform: scale(0.96);
  }

  [data-theme='dark'] & {
    background: ${({ $highlight, $isWarmth }) =>
      $highlight
        ? 'rgba(248, 78, 118, 0.15)'
        : $isWarmth
          ? 'rgba(255, 106, 16, 0.15)'
          : 'rgba(255, 255, 255, 0.06)'};
    color: ${({ $highlight, $isWarmth }) =>
      $highlight
        ? darkPalette.jangmi[400]
        : $isWarmth
          ? palette.juhong[300]
          : meok[400]};

    &:hover {
      background: ${({ $highlight, $isWarmth }) =>
        $highlight
          ? 'rgba(248, 78, 118, 0.22)'
          : $isWarmth
            ? 'rgba(255, 106, 16, 0.24)'
            : 'rgba(255, 255, 255, 0.12)'};
      color: ${({ $highlight, $isWarmth }) =>
        $highlight
          ? darkPalette.jangmi[300]
          : $isWarmth
            ? palette.juhong[200]
            : '#ffffff'};
    }
  }

  span {
    font-size: ${typographyRole.caption.fontSize};
    font-weight: 500;
    white-space: nowrap;
  }
`;

export const HeroActionLink = styled.a`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 5px;
  padding: 10px 2px;
  border-radius: 14px;
  border: none;
  background: rgba(78, 89, 104, 0.06);
  color: ${meok[700]};
  cursor: pointer;
  transition: all 0.15s cubic-bezier(0.16, 1, 0.3, 1);
  text-decoration: none;

  &:hover {
    background: rgba(78, 89, 104, 0.12);
    color: ${meok[900]};
    transform: translateY(-1.5px);
  }

  &:active {
    transform: scale(0.96);
  }

  span {
    font-size: ${typographyRole.caption.fontSize};
    font-weight: 500;
    white-space: nowrap;
  }
`;

export const CoreInfoBox = styled.div`
  margin: 0 16px;
  padding: 16px;
  background: var(--color-bg-surface);
  border-radius: 18px;
  border: none;
  display: flex;
  flex-direction: column;
  gap: 11px;

  [data-theme='dark'] & {
    background: ${surface.dark.surface};
  }
`;

export const CoreRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
`;

export const CoreLabel = styled.span`
  font-size: ${typographyRole.label.fontSize};
  color: ${meok[500]};
  flex-shrink: 0;

  [data-theme='dark'] & {
    color: #cbd5e1;
  }
`;

export const CoreValue = styled.span`
  font-size: ${typographyRole.bodySm.fontSize};
  font-weight: 500;
  color: ${meok[900]};
  text-align: right;
  word-break: keep-all;

  [data-theme='dark'] & {
    color: #ffffff;
  }
`;

export const BuildingSpecValue = styled.span`
  font-size: ${typographyRole.bodySm.fontSize};
  font-weight: 500;
  color: ${palette.juhong[500]};
  text-align: right;
  word-break: keep-all;

  [data-theme='dark'] & {
    color: ${palette.juhong[400]};
  }
`;

export const OverviewSection = styled.div`
  padding: 16px;
  margin-top: 6px;
`;

export const SectionTitle = styled.h3`
  margin: 0 0 8px;
  font-size: 16px;
  font-weight: 700;
  color: ${meok[900]};

  [data-theme='dark'] & {
    color: #ffffff;
  }
`;

export const OverviewText = styled.p<{ $expanded: boolean }>`
  font-family: var(--font-traditional-body);
  margin: 0;
  font-size: 14.5px;
  line-height: 1.75;
  color: ${meok[700]};
  word-break: keep-all;
  white-space: pre-line;

  ${({ $expanded }) =>
    !$expanded &&
    `
    display: -webkit-box;
    -webkit-line-clamp: 4;
    -webkit-box-orient: vertical;
    overflow: hidden;
  `}

  [data-theme='dark'] & {
    color: #f1f5f9;
  }
`;

export const ToggleMoreBtn = styled.button`
  margin-top: 6px;
  padding: 0;

  background: transparent;
  color: var(--color-action-secondary);
  font-family: inherit;
  font-size: ${typographyRole.label.fontSize};
  font-weight: 400;
  cursor: pointer;

  &:hover {
    text-decoration: underline;
  }
`;

export const BottomActionArea = styled.div`
  flex: none;
  padding: 12px 16px;
  background: #ffffff;
  display: flex;
  align-items: center;
  gap: 8px;

  [data-theme='dark'] & {
    background: ${surface.dark.card};
    border-top: 1px solid rgba(255, 255, 255, 0.08);
  }

  @media (max-width: 480px) {
    padding: 10px 12px;
    gap: 6px;
  }
`;

export const HeaderActionGroup = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
`;

export const BookmarkButton = styled.button<{ $active: boolean }>`
  flex: 1;
  min-width: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  height: 48px;
  padding: 0 8px;
  border-radius: var(--radius-lg);
  border: none;
  background: ${({ $active }) =>
    $active ? 'rgba(235, 94, 40, 0.12)' : 'rgba(78, 89, 104, 0.08)'};
  color: ${({ $active }) =>
    $active ? palette.juhong[500] : meok[900]};
  font-family: inherit;
  font-size: ${typographyRole.label.fontSize};
  font-weight: 500;
  cursor: pointer;
  white-space: nowrap;
  transition: all 0.15s ease;

  svg {
    flex-shrink: 0;
  }

  span {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  &:hover {
    background: ${({ $active }) =>
      $active ? 'rgba(235, 94, 40, 0.2)' : 'rgba(78, 89, 104, 0.14)'};
  }

  &:active {
    transform: scale(0.97);
  }

  [data-theme='dark'] & {
    background: ${({ $active }) =>
      $active ? 'rgba(235, 94, 40, 0.18)' : 'rgba(255, 255, 255, 0.08)'};
    color: ${({ $active }) =>
      $active ? palette.juhong[400] : meok[200]};
  }

  @media (max-width: 480px) {
    height: 44px;
    gap: 4px;
    padding: 0 6px;
    border-radius: 14px;
    font-size: 11.5px;
  }
`;

export const ShareButton = styled.button`
  flex: 1;
  min-width: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  height: 48px;
  padding: 0 8px;
  border: none;
  border-radius: var(--radius-lg);
  background: rgba(78, 89, 104, 0.08);
  color: ${meok[900]};
  font-family: inherit;
  font-size: ${typographyRole.label.fontSize};
  font-weight: 500;
  cursor: pointer;
  white-space: nowrap;
  transition: background 0.15s ease;

  svg {
    flex-shrink: 0;
  }

  span {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  &:hover {
    background: rgba(78, 89, 104, 0.14);
  }

  &:active {
    transform: scale(0.97);
  }

  [data-theme='dark'] & {
    background: rgba(255, 255, 255, 0.08);
    color: ${meok[200]};

    &:hover {
      background: rgba(255, 255, 255, 0.14);
      color: #ffffff;
    }
  }

  @media (max-width: 480px) {
    height: 44px;
    gap: 4px;
    padding: 0 6px;
    border-radius: 14px;
    font-size: 11.5px;
  }
`;

export const NavButton = styled.a`
  flex: 1.35;
  min-width: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 48px;
  padding: 0 10px;
  border-radius: var(--radius-lg);
  background: ${meok[900]};
  color: #ffffff;
  font-family: inherit;
  font-size: ${typographyRole.bodySm.fontSize};
  font-weight: 700;
  text-decoration: none;
  cursor: pointer;
  white-space: nowrap;
  transition: background 0.15s ease;

  svg {
    flex-shrink: 0;
  }

  span {
    white-space: nowrap;
  }

  &:hover {
    background: ${meok[700]};
  }

  &:active {
    transform: scale(0.97);
  }

  [data-theme='dark'] & {
    background: #ffffff;
    color: ${meok[900]};

    &:hover {
      background: #e5e5e5;
    }
  }

  @media (max-width: 480px) {
    height: 44px;
    gap: 4px;
    padding: 0 8px;
    border-radius: 14px;
    font-size: 12.5px;
  }
`;

export const SkeletonBox = styled.div`
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

export const SkeletonImg = styled(SkeletonBlock)`
  width: 100%;
  aspect-ratio: 4 / 3;
  border-radius: var(--radius-lg);
`;

export const SkeletonLine = styled(SkeletonBlock)<{ $w: string; $h: string }>`
  width: ${({ $w }) => $w};
  height: ${({ $h }) => $h};
  border-radius: 4px;
`;

export const ErrorBox = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
  text-align: center;
`;

export const RelatedSection = styled.section`
  padding: 16px 16px 8px;
  border-top: 1px solid rgba(0, 0, 0, 0.06);
  [data-theme='dark'] & { border-top-color: rgba(255,255,255,0.07); }
`;

export const RelatedScroller = styled.div`
  display: flex;
  gap: 8px;
  overflow-x: auto;
  padding-bottom: 4px;
  scrollbar-width: none;
  &::-webkit-scrollbar { display: none; }
`;

export const RelatedCard = styled.button`
  flex: none;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 4px;
  width: 120px;
  padding: 10px 10px 8px;
  border: none;
  border-radius: var(--radius-md);
  background: rgba(78, 89, 104, 0.06);
  cursor: pointer;
  text-align: left;
  transition: background 0.15s;

  &:hover { background: rgba(78, 89, 104, 0.12); }
  &:active { background: rgba(78, 89, 104, 0.18); }

  [data-theme='dark'] & {
    background: rgba(255, 255, 255, 0.06);
    &:hover { background: rgba(255, 255, 255, 0.1); }
  }
`;

export const RelatedCardName = styled.span`
  font-size: 12px;
  font-weight: 500;
  color: ${meok[900]};
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  word-break: keep-all;
  [data-theme='dark'] & { color: #e8e8e8; }
`;

export const RelatedCardDist = styled.span`
  font-size: 11px;
  color: ${meok[400]};
  [data-theme='dark'] & { color: ${meok[500]}; }
`;

