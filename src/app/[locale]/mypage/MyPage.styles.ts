import styled from '@emotion/styled';
import { ringShadow } from '@/design-system/tokens';

export const PageContainer = styled.div`
  width: min(calc(100% - 32px), 1140px);
  margin: 0 auto;
  padding-top: 84px;
  padding-bottom: 96px;

  @media (max-width: 1024px) {
    width: calc(100% - 32px);
    padding-top: 84px;
    padding-bottom: 64px;
  }
`;

export const PageHeader = styled.header`
  margin-bottom: 30px;
  position: relative;
  isolation: isolate;
  overflow: hidden;
  border-radius: 18px;
  background: #faf7ef;
  [data-theme='dark'] & { background: #202b2a; }
  &::before {
    content: ''; position: absolute; inset: 0; z-index: -1; pointer-events: none;
    background: url('/images/profile/maru-landscape.svg') right bottom / auto 100% no-repeat;
  }
  &::after {
    content: ''; position: absolute; inset: 0; z-index: -2; pointer-events:none;
    background: url('/images/profile/sal.svg') center / 150px auto repeat;
    mask-image: linear-gradient(110deg, transparent 8%, #000 38%, transparent 65%);
    opacity: .075;
  }
  @media (prefers-reduced-motion: no-preference) {
    &::before { transition: transform .9s ease; transform-origin: right bottom; }
    &:hover::before { transform: scale(1.035); }
  }
  min-height: 177px;
  justify-content: center;
  padding: 32px 4%;
  @media(max-width: 900px) {
    &::before { background-size: 83% auto; }
  }
  @media(max-width: 640px) {
    padding: 20px 20px 90px; margin-bottom: 18px;
    &::before { background-size: auto 95px; }
  }
  display: flex;
  flex-direction: column;
  gap: 10px;
`;


export const HeaderTitle = styled.h1`
  margin: 0;
  font-family: var(--font-traditional-title, 'Dohyun', sans-serif);
  font-size: clamp(25px,3vw,36px); max-width: 48%; overflow-wrap: anywhere; word-break: keep-all;
  font-weight: 800;
  color: var(--foreground, inherit);
  letter-spacing: -0.025em;

  @media (max-width: 640px) {
    font-size: 24px; max-width: 100%;
  }
`;

export const HeaderDescription = styled.p`
  margin: 0;
  font-size: 14.5px;
  color: var(--color-text-secondary, #505957);
  line-height: 1.5;
`;

export const MainGrid = styled.div`
  display: grid;
  grid-template-columns: 304px minmax(0,1fr);
  gap: 44px;
  align-items: start;

  @media (max-width: 1024px) {
    grid-template-columns: minmax(0,1fr);
    gap: 24px;
  }
`;

export const SidebarWrapper = styled.aside`
  display: flex;
  flex-direction: column;
  gap: 24px;
  min-width: 0;
  position: sticky;
  top: 96px;

  @media (max-width: 1024px) {
    position: static;
    .profile-companion { display: none; }
  }
`;

export const ContentWrapper = styled.main`
  display: flex;
  flex-direction: column;
  gap: 24px;
  min-width: 0;
`;

export const SurfaceCard = styled.div<{ $bg: string; $borderColor?: string }>`
  background: #fafaf9;
  [data-theme='dark'] & { background: ${({ $bg }) => $bg}; }
  border: 1px solid #8882;
  border-radius: 16px;
  overflow: hidden;
`;

export const ProfileCardInner = styled.div`
  @media (max-width: 1024px) {
    display: grid !important;
    grid-template-columns: 84px minmax(0,1fr);
    column-gap: 16px;
    > * { grid-column: 1 / -1; }
    > div:first-of-type { grid-column: 1; grid-row: 1 / 3; }
    > div:nth-of-type(2), > div:nth-of-type(3) { grid-column: 2; text-align: left; margin: 0 !important; }
    > div:nth-of-type(2) { align-self: end; }
    > div:nth-of-type(3) { align-self: start; }
  }
  overflow-wrap: anywhere;
  padding: 22px 18px 16px;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
`;

export const AvatarRing = styled.div<{ $borderColor: string }>`
  position: relative;
  padding: 3px;
  border-radius: 50%;
  background: var(--color-bg-card, white);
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
  gap: 24px;
  overflow-x: auto;
  border-bottom: 1px solid #8883;
  scrollbar-width: none;
  &::-webkit-scrollbar { display: none; }
`;

export const TabButton = styled.button<{ $active: boolean }>`
  min-height: 46px;
  padding: 0 1px;
  border: none;
  border-bottom: 2px solid ${({ $active }) => $active ? '#ff893c' : 'transparent'};
  background: transparent;
  color: ${({ $active }) => $active ? 'var(--color-text-primary)' : 'var(--color-text-secondary)'};
  font-size: 15px;
  font-weight: ${({ $active }) => $active ? 750 : 500};
  cursor: pointer;
  white-space: nowrap;
  display: flex;
  align-items: center;
  gap: 5px;
  &:hover { border-color: #ff893c; }
  &:focus-visible { outline-offset: -3px; }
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

  @media (prefers-reduced-motion: reduce) { animation: none; }

  @keyframes mp-shimmer-anim {
    0% { background-position: -200% 0; }
    100% { background-position: 200% 0; }
  }
`;

export const RecordGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 300px), 1fr));
  gap: 0 28px;
  > div {
    min-width: 0;
    overflow-wrap: anywhere;
    border-bottom: 1px solid #8882;
    padding: 12px 0;
    gap: 8px;
    > button { min-width: 44px; min-height: 44px; justify-content: center; align-items: center; }
    &:has(a:hover, button:hover) { border-bottom-color: #ff893c88; }
  }
  a { display: block; min-height: 44px; align-content: center; }
  a:focus-visible, button:focus-visible { outline: 2px solid currentColor; outline-offset: 1px; }
  button[aria-label]:hover { background: #ff893c18 !important; }
`;
