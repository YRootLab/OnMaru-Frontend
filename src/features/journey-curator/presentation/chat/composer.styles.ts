import styled from "@emotion/styled";
import { surface } from "@/design-system/tokens";

export const ComposerArea = styled.div`
  position: sticky;
  bottom: 0;
  z-index: 4;
  @media (max-width: 720px) { bottom: calc(76px + env(safe-area-inset-bottom)); }
  display: flex;
  flex-direction: column;
  border-top: 1px solid #ededeb;
  background: #fff;
  padding: 12px 20px 14px;
  min-width: 0;

  [data-theme="dark"] & {
    border-color: rgba(255, 255, 255, 0.08);
    background: ${surface.dark.app};
  }

  @media (max-width: 720px) {
    padding: 10px 12px 12px;
  }
`;

export const ComposerError = styled.p`
  margin: 0 12px;
  color: #a63813;
  font-size: 14px;
  line-height: 1.5;
  word-break: keep-all;
  [data-theme="dark"] & { color: #ffb898; }
`;

export const LoginAction = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  flex: none;
  height: 40px;
  padding: 0 15px;
  border: 0;
  border-radius: 24px;
  background: #fee500;
  color: #191919;
  font: inherit;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  &:hover { background: #f5dc00; }
  &:focus-visible { outline: 2px solid #555; outline-offset: 2px; }
  @media(max-width: 420px) { padding: 0 10px; font-size: 13px; }
`;

export const ComposerInner = styled.div`
  width: min(760px, 100%);
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-width: 0;
`;
export const CreditNotice = styled.span<{ $exhausted: boolean }>`
  [data-theme="dark"] & { color: ${({ $exhausted }) => ($exhausted ? "#ffce9f" : "inherit")}; }
  color: ${({ $exhausted }) => ($exhausted ? "#494751" : "inherit")};
  font-weight: ${({ $exhausted }) => ($exhausted ? 600 : 500)};
`;

export const QuickChipsRow = styled.div`
  display: flex;
  gap: 8px;
  overflow-x: auto;
  padding: 2px 2px 4px;
  margin-bottom: 12px;
  scrollbar-width: none;
  min-width: 0;

  &::-webkit-scrollbar {
    display: none;
  }
`;

// 입력창 위 추천 칩 행: 가로 스크롤바가 숨겨져 데스크톱에서 넘길 수 없으므로
// 줄바꿈으로 모든 칩이 항상 보이게 한다.
export const DraftHint = styled.span`
  font-size: 13px;
  line-height: 36px;
  color: #62656c;
  [data-theme="dark"] & { color: #bfc3ca; }
`;

export const ComposerChipsRow = styled(QuickChipsRow)`
  flex-wrap: wrap;
  overflow: visible;
  gap: 8px;
  padding: 0;
`;

export const NeedStateBlock = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 6px;
  margin-top: 10px;
`;

export const NeedStateLabel = styled.span`
  color: #777;
  font-size: 12px;
`;

export const QuickChipButton = styled.button`
  display: inline-flex;
  align-items: center;
  padding: 7px 14px;
  border: 1px solid #e5e5e3;
  border-radius: 999px;
  background: #fff;
  color: #242424;
  font: inherit;
  font-size: 13px;
  font-weight: 500;
  white-space: nowrap;
  flex-shrink: 0;
  cursor: pointer;
  transition: all 0.15s ease;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);

  &:hover {
    background: #f8f8f7;
    border-color: #dcdcd9;
    transform: translateY(-1px);
  }

  [data-theme="dark"] & {
    background: ${surface.dark.card};
    border-color: rgba(255, 255, 255, 0.12);
    color: #f5f5f5;

    &:hover {
      background: ${surface.dark.elevated};
      border-color: rgba(255, 255, 255, 0.2);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    &:hover {
      transform: none;
    }
  }
`;

export const Composer = styled.form`
  position: relative;
  width: 100%;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 6px 8px 6px 22px;
  box-sizing: border-box;
  border-radius: 9999px;
  background: #fff;
  border: 1px solid #e4e3e0;
  box-shadow: 0 4px 16px rgba(41, 33, 20, 0.07);
  transition: border-color 180ms ease, box-shadow 180ms ease;

  &:hover { border-color: #c7c5c0; }
  &:focus-within {
    border-color: #95a5b6;
    box-shadow: 0 4px 18px #22354814, 0 0 0 3px #849bb51a;
  }
  [data-theme="dark"] & {
    background: ${surface.dark.elevated};
    border-color: rgba(255,255,255,.2);
    box-shadow: none;
    &:focus-within { border-color: #a4b6ca; }
  }

  @media (max-width: 640px) {
    padding: 5px 6px 5px 16px;
    gap: 8px;
  }
`;

export const ComposerNotice = styled.p`
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 4px 20px;
  margin: 0;
  font-size: 13px;
  line-height: 1.55;
  color: #676971;
  padding-inline: 16px;
  word-break: keep-all;
  text-wrap: balance;
  & > :only-child { margin-inline: auto; }
  @media (max-width: 820px) {
    flex-direction: column;
    align-items: center;
    text-align: center;
    padding-inline: 4px;
    gap: 3px;
  }

  [data-theme="dark"] & {
    color: #bfc3ca;
  }
`;

export const Input = styled.input`
  flex: 1;
  min-width: 0;
  border: none;
  background: transparent;
  outline: none;
  caret-color: #ff8a3d;
  font-family: inherit;
  font-size: 14px;
  font-weight: 500;
  color: #111827;
  padding: 10px 0;
  box-sizing: border-box;

  &::placeholder {
    color: #8c8c88;
  }

  [data-theme="dark"] & {
    color: #f5f5f5;
    caret-color: #ff8a3d;

    &::placeholder {
      color: rgba(255, 255, 255, 0.4);
    }
  }

  &:disabled {
    cursor: not-allowed;
    opacity: 0.6;
  }
`;

export const SendButton = styled.button`
  flex-shrink: 0;
  height: 40px;
  padding: 0 18px;
  border: 0;
  border-radius: 9999px;
  background: #ff8a3d;
  color: #252322;
  font: inherit;
  font-size: 14px;
  font-weight: 700;
  white-space: nowrap;
  box-sizing: border-box;
  cursor: pointer;
  box-shadow: none;
  transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);

  &:hover:not(:disabled) {
    background: #ff9a57;

  }

  &:active:not(:disabled) {
    transform: scale(0.97);
  }

  &:disabled {
    cursor: not-allowed;
    opacity: 0.45;
    box-shadow: none;
  }

  [data-theme="dark"] & {
    background: #ff8a3d;

    &:hover:not(:disabled) {
      background: #ff9a57;
    }
  }

  @media (max-width: 640px) {
    height: 36px;
    padding: 0 14px;
    font-size: 12px;
  }
`;
