import styled from "@emotion/styled";
import { surface } from "@/design-system/tokens";

/** 데스크톱: 얇은 레일 + 클릭 시 미끄러져 나오는 대화 목록 패널. 모바일: 가로 목록. */
export const Sidebar = styled.aside`
  position: relative;
  z-index: 5;
  display: flex;
  flex-direction: column;
  min-width: 0;
  border-right: 1px solid #e5e5e3;
  border-radius: 24px 0 0 24px;
  background: #ffffff;

  @media (min-width: 721px) {
    position: sticky;
    align-self: start;
    top: 68px;
    height: calc(100dvh - 92px);
    & > [data-drawer] {
      position: absolute;
      top: 0;
      bottom: 0;
      left: 100%;
      width: 280px;
      display: flex;
      flex-direction: column;
      background: #fff;
      border: 1px solid #e5e5e3;
      border-left: 0;
      border-radius: 0 var(--radius-xl) var(--radius-xl) 0;
      box-shadow: var(--shadow-xl);
      opacity: 0;
      transform: translateX(-10px);
      pointer-events: none;
      transition:
        visibility 220ms,
        opacity 220ms cubic-bezier(0.22, 1, 0.36, 1),
        transform 260ms cubic-bezier(0.22, 1, 0.36, 1);
    }
    &[data-open="false"] > [data-drawer] { visibility: hidden; }
    &[data-open="true"] > [data-drawer] {
      opacity: 1;
      transform: none;
      pointer-events: auto;
    }
    [data-theme="dark"] & > [data-drawer] {
      background: ${surface.dark.surface};
      border-color: rgba(255, 255, 255, 0.08);
    }
  }

  @media (min-width: 721px) and (prefers-reduced-motion: reduce) {
    & > [data-drawer] {
      transition: none;
      transform: none;
    }
  }

  [data-theme="dark"] & {
    background: ${surface.dark.surface};
    border-color: rgba(255, 255, 255, 0.08);
  }

  @media (max-width: 720px) {
    flex-direction: row;
    overflow-x: auto;
    border-right: 0;
    border-bottom: 1px solid #e5e5e3;
    padding: 10px 12px;
    gap: 8px;
    scrollbar-width: none;

    [data-theme="dark"] & {
      border-color: rgba(255, 255, 255, 0.08);
    }
  }
`;

export const Rail = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  padding: 14px 0;

  button {
    width: 42px;
    height: 42px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border: 1px solid #e5e5e3;
    border-radius: var(--radius-md);
    background: #fff;
    color: #3a3833;
    cursor: pointer;
    transition:
      background-color 160ms ease,
      border-color 160ms ease;
  }
  button:hover {
    background: var(--color-action-primary-bg);
    border-color: rgba(255, 138, 61, 0.35);
  }
  button[data-primary] {
    background: #ff8a3d;
    border-color: #ff8a3d;
    color: #252322;
  }
  button[data-primary]:hover {
    background: #ff9a57;
  }
  .count {
    font-size: 13px;
    color: #55555a;
    font-variant-numeric: tabular-nums;
  }

  @media (max-width: 720px) {
    display: none;
  }
`;

export const DrawerHeading = styled.p`
  margin: 16px 16px 4px;
  font-size: 14px;
  font-weight: 700;
  color: #1f1d1a;
  @media (max-width: 720px) {
    display: none;
  }
  [data-theme="dark"] & {
    color: var(--color-text-primary);
  }
`;

export const EmptyHistory = styled.p`
  margin: 18px 16px;
  font-size: 14px;
  line-height: 1.65;
  color: #595754;
  [data-theme="dark"] & { color: #ccc; }
`;

export const NewChatButton = styled.button`
  display: none;
  border: 1px solid #dedad5;
  background: transparent;
  color: inherit;
  border-radius: 10px;
  font: inherit;
  cursor: pointer;
  @media (max-width: 720px) { display: block; }
  @media (max-width: 720px) {
    margin: 0;
    height: 34px;
    padding: 0 12px;
    white-space: nowrap;
  }
`;

export const ConversationList = styled.div`
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 4px;
  padding: 0 10px 14px;
  overflow-y: auto;

  @media (max-width: 720px) {
    flex-direction: row;
    overflow: visible;
    padding: 0;
  }
`;

export const ConversationRow = styled.div`
  position: relative;

  &:hover .conv-delete,
  &:focus-within .conv-delete {
    opacity: 1;
  }
`;

export const ConversationDeleteButton = styled.button`
  position: absolute;
  top: 50%;
  right: 7px;
  transform: translateY(-50%);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  padding: 0;
  border: 0;
  border-radius: var(--radius-sm);
  background: transparent;
  color: #9a9a97;
  cursor: pointer;
  opacity: 0;
  transition:
    opacity 0.12s ease,
    background 0.12s ease,
    color 0.12s ease;

  &:hover {
    background: rgba(220, 38, 38, 0.1);
    color: #dc2626;
  }
  &:focus-visible {
    opacity: 1;
    outline: 2px solid #dc2626;
    outline-offset: 1px;
  }

  @media (max-width: 720px) {
    opacity: 1;
  }

  [data-theme="dark"] & {
    color: rgba(216, 229, 255, 0.5);
    &:hover {
      background: rgba(248, 113, 113, 0.16);
      color: #f87171;
    }
  }
`;

export const ConversationButton = styled.button<{ $active: boolean }>`
  width: 100%;
  padding: 11px 34px 11px 12px;
  border: 0;
  border-radius: var(--radius-md);
  background: ${({ $active }) => ($active ? 'var(--color-action-primary-bg)' : "transparent")};
  color: inherit;
  text-align: left;
  cursor: pointer;
  transition: background 0.12s ease;

  &:hover {
    background: ${({ $active }) => ($active ? 'var(--color-action-primary-bg)' : "#e5e5e3")};
  }

  [data-theme="dark"] & {
    background: ${({ $active }) => ($active ? "rgba(255, 106, 16, 0.16)" : "transparent")};
    &:hover {
      background: ${({ $active }) => ($active ? "rgba(255, 106, 16, 0.16)" : "rgba(255, 255, 255, 0.06)")};
    }
  }

  @media (max-width: 720px) {
    width: 190px;
    flex: 0 0 190px;
  }
`;

export const ConversationTitle = styled.span`
  display: block;
  overflow: hidden;
  font-size: 14px;
  font-weight: 700;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

export const ConversationMeta = styled.span`
  display: block;
  margin-top: 4px;
  overflow: hidden;
  color: #6b6b70;
  font-size: 13px;
  text-overflow: ellipsis;
  white-space: nowrap;

  [data-theme="dark"] & {
    color: rgba(216, 229, 255, 0.6);
  }
`;
