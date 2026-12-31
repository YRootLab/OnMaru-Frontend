import styled from "@emotion/styled";
import { fontFamily, surface, typographyRole } from "@/design-system/tokens";

export const Page = styled.main`
  min-height: 100dvh;
  padding: 68px 20px 24px;
  background-color: #f8f8f7;
  background-image: linear-gradient(to bottom, transparent, #f8f8f7), linear-gradient(115deg, #e7fbf3, #fffbea 42%, #f5edff);
  background-size: 100% 330px;
  background-repeat: no-repeat;
  color: #202124;

  [data-theme="dark"] & {
    background: ${surface.dark.app};
    color: #f5f5f5;
  }

  @media (max-width: 720px) {
    min-height: 0;
    padding: 0 0 calc(76px + env(safe-area-inset-bottom));
  }
`;

export const Layout = styled.div`
  width: min(calc(100% - 40px), 1140px);
  min-height: calc(100dvh - 92px);
  margin: 0 auto;
  display: grid;
  grid-template-columns: 68px minmax(0, 1fr);
  overflow: visible;
  position: relative;
  border: 1px solid #e5e5e3;
  border-radius: 24px;
  background: #fff;
  box-shadow: var(--shadow-xl);

  [data-theme="dark"] & {
    background: ${surface.dark.card};
    border-color: rgba(255, 255, 255, 0.08);
    box-shadow: var(--shadow-xl);
  }

  @media (max-width: 720px) {
    width: 100%;
    grid-template-columns: 1fr;
    min-height: max(320px, calc(100dvh - 158px - env(safe-area-inset-bottom)));
    grid-template-rows: auto 1fr;
    & > aside[data-empty="true"] { display: none; }
    & > section { grid-row: 2; }
    & [data-drawer] { display: flex; align-items: center; gap: 8px; }
    & [data-drawer] > [role="status"] { padding: 0; white-space: nowrap; }
    & [data-drawer] > [role="status"] button { display: inline !important; margin: 0 0 0 8px !important; }
    border-radius: 0;
    border-inline: 0;
  }
`;

export const Chat = styled.section`
  display: grid;
  grid-template-rows: auto 1fr auto;
  min-width: 0;
  min-height: 0;
  background:
    radial-gradient(ellipse 65% 420px at 0 0, #e2faf1, transparent),
    radial-gradient(ellipse 62% 390px at 96% 0, #f1e9ff, transparent),
    radial-gradient(ellipse 60% 380px at 40% 70px, #fff9dd, transparent),
    #fff;
  border-radius: 0 24px 24px 0;
  overflow: clip;

  [data-theme="dark"] & {
    background: ${surface.dark.app};
  }

  @media (max-width: 720px) {
    border-radius: 0;
  }
`;

export const ChatHeader = styled.header`
  padding: 16px 24px 14px;
  @media (max-width: 720px) {
    padding: 14px 16px 12px;
  }
`;

export const Title = styled.h1`
  margin: 0;
  font-family: ${fontFamily.sans};
  font-size: ${typographyRole.sectionTitle.fontSize};
  font-weight: ${typographyRole.sectionTitle.fontWeight};
  letter-spacing: ${typographyRole.sectionTitle.letterSpacing};
  line-height: ${typographyRole.sectionTitle.lineHeight};
  color: #1a1a1a;

  [data-theme="dark"] & {
    color: #f5f5f5;
  }
`;

export const Subtitle = styled.p`
  margin: 3px 0 0;
  color: #737373;
  font-size: 12.5px;
  line-height: 1.45;

  [data-theme="dark"] & {
    color: rgba(216, 229, 255, 0.65);
  }
`;

export const Transcript = styled.div`
  min-height: 0;
  [data-current-question] { scroll-margin-top: 90px; }
  padding: 20px 20px;

  @media (max-width: 720px) {
    padding: 14px 10px;
  }
`;

export const LoadOlderButton = styled.button`
  display: block;
  margin: 0 auto 22px;
  padding: 8px 12px;
  border: 1px solid #dededc;
  border-radius: var(--radius-full);
  background: #fff;
  color: #4a4a4a;
  font: inherit;
  font-size: 13px;
  cursor: pointer;

  [data-theme="dark"] & {
    background: ${surface.dark.card};
    border-color: rgba(255, 255, 255, 0.12);
    color: #f5f5f5;

    &:hover {
      background: ${surface.dark.elevated};
    }
  }
`;

export const MessageGroup = styled.article<{ $user?: boolean }>`
  display: flex;
  flex-direction: column;
  align-items: ${({ $user }) => ($user ? "flex-end" : "flex-start")};
  gap: 8px;
  margin: 0 0 20px;
  width: 100%;
`;

export const Bubble = styled.div<{ $user?: boolean }>`
  max-width: min(700px, 88%);
  box-shadow: var(--shadow-sm);
  padding: 10px 15px;
  border-radius: ${({ $user }) => ($user ? "18px 18px 4px 18px" : "18px 18px 18px 4px")};
  background: ${({ $user }) => ($user ? "rgba(255,255,255,.88)" : "#f1f1ef")};
  color: ${({ $user }) => ($user ? "#242329" : "#242424")};
  font-size: 15px;
  line-height: 1.65;
  white-space: pre-wrap;

  [data-theme="dark"] & {
    background: ${({ $user }) => ($user ? "#36363e" : surface.dark.card)};
    color: ${({ $user }) => ($user ? "#fff" : "#f5f5f5")};
  }
`;

export const Trail = styled.svg`
  width: 112px;
  color: #ff8a3d;
  fill: #ff8a3d;
  @media (prefers-reduced-motion: no-preference) {
    g > g { animation: paw-print 3.6s ease-out infinite both; }
    @keyframes paw-print {
      0%, 85%, 100% { opacity: 0; transform: scale(.65); }
      5% { opacity: 1; transform: scale(1.12); }
      10%, 42% { opacity: 1; transform: scale(1); }
    }
  }
`;

export const SearchingCard = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 46%) minmax(0, 1fr);
  align-items: center;
  gap: 24px;
  width: min(660px, 100%);
  padding: 4px 12px 4px 0;

  &[data-finished="false"] {
    align-items: start;
    margin: clamp(20px, 7vh, 76px) auto 32px;
    width: min(680px, 100%);
    padding-inline: 0;
    .scene {
      border: none;
      border-radius: 50% 50% 18px 18px / 70% 70% 18px 18px;
      box-shadow: var(--shadow-lg);
    }
    @media (max-width: 560px) {
      display: flex;
      align-items: center;
      flex-direction: column;
      gap: 18px;
      .scene { width: min(232px, 82%); aspect-ratio: 3 / 2; }
      .status { justify-items: center; text-align: center; }
    }
  }
  .scene {
    min-width: 0;
    border: 1px solid #0000000a;
    border-radius: var(--radius-lg);
    overflow: hidden;
  }
  &[data-finished="true"] {
    grid-template-columns: 72px minmax(0, 1fr);
    gap: 16px;
    margin-bottom: 16px;
    .scene { aspect-ratio: 1; }
    .scene > div { height: 100%; }
    && .scene .oni { width: 36px; height: 48px; left: calc(50% - 18px); }
  }
  .status {
    display: grid;
    gap: 6px;
    min-width: 0;
  }

  [data-theme="dark"] & {
    .scene {
      border-color: rgba(255, 255, 255, 0.12);
    }
  }

  @media (max-width: 560px) {
    grid-template-columns: minmax(88px, 31%) minmax(0, 1fr);
    gap: 14px;
    width: 100%;
    .scene { aspect-ratio: 1; }
    .scene > div { height: 100%; }

    padding: 0;
    .status {
      padding: 0 4px;
    }
  }
`;

export const SearchingHint = styled.p`
  margin: 0;
  color: #57545d;
  font-size: 14px;
  line-height: 1.55;
  [data-theme="dark"] & { color: #ffb58c; }
`;

export const SearchingTitle = styled.p`
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0;
  color: #1f1d1a;
  font-size: 16px;
  font-weight: 700;
  line-height: 1.4;
  word-break: keep-all;
  [data-theme="dark"] & { color: #fafafa; }
`;

export const SearchingTimelineArea = styled.div`
  padding: 0;
`;

export const Empty = styled.div`
  max-width: 460px;
  margin: 0 auto;
  min-height: 100%;
  box-sizing: border-box;
  padding: 18px 8px;
  word-break: keep-all;
  text-wrap: balance;
  [data-theme="dark"] & p { color: #bfc3ca; }
  color: #5f5f5f;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;

  h2 {
    margin: 0 0 6px;
    color: #202124;
    font-size: 19px;
    font-weight: 700;
    letter-spacing: -0.02em;

    [data-theme="dark"] & {
      color: #f5f5f5;
    }
  }

  p {
    margin: 0;
    color: #737373;
    font-size: 13.5px;
    line-height: 1.5;
  }

  [data-theme="dark"] & {
    color: rgba(216, 229, 255, 0.65);
  }
`;

export const EmptyIcon = styled.div`
  width: clamp(160px, 20vw, 184px);
  margin-bottom: 18px;
  border-radius: var(--radius-full) var(--radius-full) 14px 14px;
  overflow: hidden;
  && .oni { width: 40%; height: auto; aspect-ratio: 3 / 4; left: 30%; }
  @media (max-height: 700px) { width: 124px; margin-bottom: 10px; }
`;

export const SuggestionRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
  margin-top: 18px;
`;

export const Suggestion = styled.button`
  padding: 10px 15px;
  min-height: 42px;
  border: 1px solid #ece6df;
  border-radius: var(--radius-full);
  background: #fffcf8;
  color: #463328;
  font: inherit;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: background 150ms, transform 150ms;

  &:hover {
    background: var(--color-action-primary-bg);
    border-color: #ffb380;
    transform: translateY(-1px);
  }

  [data-theme="dark"] & {
    background: rgba(255, 106, 16, 0.1);
    border-color: rgba(255, 106, 16, 0.25);
    color: #ffb380;

    &:hover {
      background: rgba(255, 106, 16, 0.18);
      border-color: rgba(255, 106, 16, 0.4);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    &:hover {
      transform: none;
    }
  }
`;
