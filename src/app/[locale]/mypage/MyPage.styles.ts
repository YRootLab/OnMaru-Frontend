import styled from '@emotion/styled';
import { ringShadow } from '@/design-system/tokens';

export const PageContainer = styled.div`
  width: min(calc(100% - 32px), 1140px);
  margin: 0 auto;
  padding-top: 104px;
  padding-bottom: 96px;

  @media (max-width: 1024px) {
    width: calc(100% - 32px);
    padding-top: 84px;
    padding-bottom: 64px;
  }
`;

export const PageHeader = styled.header`
  margin-bottom: 32px;
  display: flex;
  flex-direction: column;
  gap: 10px;
`;


export const HeaderTitle = styled.h1`
  margin: 0;
  font-family: var(--font-traditional-title, 'Dohyun', sans-serif);
  font-size: 34px;
  font-weight: 800;
  color: var(--foreground, inherit);
  letter-spacing: -0.025em;

  @media (max-width: 640px) {
    font-size: 26px;
  }
`;

export const HeaderDescription = styled.p`
  margin: 0;
  font-size: 14.5px;
  color: var(--color-text-muted, #8e8e93);
  line-height: 1.5;
`;

export const MainGrid = styled.div`
  display: grid;
  grid-template-columns: 360px 1fr;
  gap: 32px;
  align-items: start;

  @media (max-width: 1024px) {
    grid-template-columns: 1fr;
    gap: 24px;
  }
`;

export const SidebarWrapper = styled.aside`
  display: flex;
  flex-direction: column;
  gap: 24px;
  position: sticky;
  top: 96px;

  @media (max-width: 1024px) {
    position: static;
  }
`;

export const ContentWrapper = styled.main`
  display: flex;
  flex-direction: column;
  gap: 24px;
  min-width: 0;
`;

export const SurfaceCard = styled.div<{ $bg: string; $borderColor?: string }>`
  background-color: ${({ $bg }) => $bg};
  border-radius: 24px;
  border: 1px solid ${({ $borderColor }) => $borderColor || 'rgba(255, 255, 255, 0.06)'};
  backdrop-filter: blur(12px);
  overflow: hidden;
  box-shadow: ${ringShadow.light.card};
  transition: box-shadow 0.2s ease, border-color 0.2s ease;

  [data-theme='dark'] & {
    box-shadow: ${ringShadow.dark.card};
  }
`;

export const ProfileCardInner = styled.div`
  padding: 32px 28px 24px;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
`;

export const AvatarRing = styled.div<{ $borderColor: string }>`
  position: relative;
  padding: 4px;
  border-radius: 50%;
  background: linear-gradient(135deg, ${({ $borderColor }) => $borderColor} 0%, rgba(212, 175, 55, 0.2) 100%);
  box-shadow: ${ringShadow.light.card};
  transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);

  [data-theme='dark'] & {
    box-shadow: ${ringShadow.dark.card};
  }

  &:hover {
    transform: scale(1.04);
  }
`;

export const StatGrid = styled.div<{ $bg: string }>`
  display: flex;
  width: 100%;
  margin-top: 24px;
  border-radius: 16px;
  background-color: ${({ $bg }) => $bg};
  overflow: hidden;
`;

export const StatItem = styled.div`
  flex: 1;
  padding: 16px 0;
  text-align: center;

  & + & {
    border-left: 1px solid rgba(128, 128, 128, 0.1);
  }
`;

export const StatValue = styled.div<{ $color: string }>`
  font-size: 22px;
  font-weight: 800;
  color: ${({ $color }) => $color};
  letter-spacing: -0.02em;
`;

export const StatLabel = styled.div<{ $color: string }>`
  font-size: 11.5px;
  color: ${({ $color }) => $color};
  margin-top: 4px;
  font-weight: 500;
`;

export const TabContainer = styled.nav`
  display: flex;
  align-items: center;
  gap: 8px;
  overflow-x: auto;
  padding-bottom: 4px;
  scrollbar-width: none;
  &::-webkit-scrollbar {
    display: none;
  }
`;

export const TabButton = styled.button<{ $active: boolean; $activeBg: string; $activeColor: string; $inactiveColor: string; $cardBg: string }>`
  height: 40px;
  padding: 0 10px;
  @media (min-width: 768px) and (max-width: 1150px) {
    padding: 0 8px;
    & > svg { display: none; }
  }
  border-radius: 9999px;
  border: 1px solid ${({ $active, $activeBg }) => ($active ? $activeBg : 'transparent')};
  background-color: ${({ $active, $activeBg, $cardBg }) => ($active ? $activeBg : $cardBg)};
  color: ${({ $active, $activeColor, $inactiveColor }) => ($active ? $activeColor : $inactiveColor)};
  font-size: 13.5px;
  font-weight: ${({ $active }) => ($active ? 700 : 600)};
  cursor: pointer;
  white-space: nowrap;
  transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
  display: flex;
  align-items: center;
  gap: 6px;

  &:hover {
    opacity: 0.9;
    transform: translateY(-1px);
  }
`;

export const SectionTitle = styled.h2<{ $color: string }>`
  margin: 0 0 14px 4px;
  font-size: 16px;
  font-weight: 700;
  color: ${({ $color }) => $color};
  letter-spacing: -0.015em;
  display: flex;
  align-items: center;
  gap: 8px;
`;

export const CardListRow = styled.div<{ $hoverBg: string }>`
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 64px;
  padding: 14px 22px;
  gap: 12px;
  transition: background-color 0.15s ease;

  &:not(:last-child) {
    border-bottom: 1px solid rgba(128, 128, 128, 0.08);
  }

  &:hover {
    background-color: ${({ $hoverBg }) => $hoverBg};
  }
`;

export const SkeletonBox = styled.div`
  background: linear-gradient(90deg, rgba(128, 128, 128, 0.1) 25%, rgba(128, 128, 128, 0.18) 50%, rgba(128, 128, 128, 0.1) 75%);
  background-size: 200% 100%;
  animation: mp-shimmer-anim 1.6s ease-in-out infinite;
  border-radius: 12px;

  @keyframes mp-shimmer-anim {
    0% { background-position: -200% 0; }
    100% { background-position: 200% 0; }
  }
`;
