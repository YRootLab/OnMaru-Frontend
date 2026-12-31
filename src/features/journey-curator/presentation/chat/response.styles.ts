import styled from "@emotion/styled";

export const ResponseContainer = styled.div`
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 10px;
`;

export const FreeTextAnswer = styled.div`
  display: flex;
  gap: 8px;
  input {
    flex: 1;
    min-width: 0;
    border: 1px solid #d9d9d7;
    border-radius: var(--radius-md);
    padding: 9px 10px;
    font: inherit;
  }
  button {
    border: 0;
    border-radius: var(--radius-md);
    padding: 0 12px;
    background: #202124;
    color: white;
    font: inherit;
    cursor: pointer;
    &:disabled {
      opacity: 0.45;
      cursor: default;
    }
  }
`;
export const VisuallyHiddenLabel = styled.label`
  position: absolute;
  clip-path: inset(50%);
  overflow: hidden;
  width: 1px;
  height: 1px;
  margin: -1px;
  padding: 0;
  border: 0;
  white-space: nowrap;
`;
export const SkipButton = styled.button`
  min-height: 24px;
  border: 0;
  background: transparent;
  color: #777;
  padding: 2px 0;
  cursor: pointer;
  font: inherit;
  font-size: 12px;
`;
export const GroundingBox = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 6px 10px;
  margin-top: 10px;
  color: #666;
  font-size: 12px;
  a {
    color: inherit;
    text-decoration: underline;
  }
  small {
    width: 100%;
    color: #888;
  }
`;

export const AnswerFooter = styled.footer`
  width: fit-content;
  max-width: 100%;
  font-size: 15px;
  line-height: 1.6;
`;

export const NarrativeText = styled.div`
  white-space: pre-wrap;
`;

export const ActionRow = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  color: #55555a;
  font-size: 14px;
  [data-theme="dark"] & { color: #dadada; }
`;

export const ActionIconButton = styled.button<{ $active?: boolean }>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: var(--radius-md);
  border: 1px solid ${({ $active }) => ($active ? "#ff8a3d" : "transparent")};
  background: ${({ $active }) => ($active ? 'var(--color-action-primary-bg)' : "transparent")};
  color: ${({ $active }) => ($active ? "#ff8a3d" : "#737373")};
  cursor: pointer;
  transition: all 0.15s ease;
  position: relative;

  &:hover {
    background: ${({ $active }) => ($active ? 'var(--color-action-primary-bg)' : "#f0f0ee")};
    color: #1a1a1a;
  }

  [data-theme="dark"] & {
    border-color: ${({ $active }) => ($active ? "#ff8a3d" : "transparent")};
    background: ${({ $active }) => ($active ? "rgba(255, 106, 16, 0.16)" : "transparent")};
    color: ${({ $active }) => ($active ? "#ff8a3d" : "rgba(216, 229, 255, 0.6)")};

    &:hover {
      background: ${({ $active }) => ($active ? "rgba(255, 106, 16, 0.16)" : "rgba(255, 255, 255, 0.08)")};
      color: #f5f5f5;
    }
  }
`;

export const CopiedBadge = styled.span<{ $error?: boolean }>`
  position: absolute;
  top: -24px;
  left: 50%;
  transform: translateX(-50%);
  padding: 2px 6px;
  border-radius: 4px;
  background: ${({ $error }) => ($error ? "#D32F2F" : "#1a1a1a")};
  color: #fff;
  font-size: 11px;
  white-space: nowrap;

  [data-theme="dark"] & {
    background: ${({ $error }) => ($error ? "#F44336" : "#fff")};
    color: ${({ $error }) => ($error ? "#fff" : "#1a1a1a")};
  }
`;

export const Source = styled.p`
  margin: 8px 0 0;
  padding: 0;
  color: #777;
  font-size: 11px;

  [data-theme="dark"] & {
    color: rgba(216, 229, 255, 0.5);
  }
`;

export const FailureNotice = styled.div`
  max-width: min(100%, 580px);
  padding: 4px 0;
  font-size: 15px;
  line-height: 1.6;
  overflow-wrap: anywhere;
  & > div { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px; }
  button { min-height: 40px; }
  button:first-child { background: #ff8b40; border-color: transparent; color: #241d18; }
  button:first-child:hover { background: #ff9f61; }
  button:disabled { opacity: .5; cursor: not-allowed; }
  details { margin-top: 10px; font-size: 12px; opacity: .8; }
  summary { cursor: pointer; width: fit-content; }
`;
