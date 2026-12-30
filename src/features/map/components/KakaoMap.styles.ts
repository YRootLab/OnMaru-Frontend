import styled from '@emotion/styled';
import { css } from '@emotion/react';
import { meok, surface, typographyRole } from '@/design-system/tokens';

export const mapGlobalStyles = css`



  .om-my-location-pin {
    display: flex;
    flex-direction: column;
    align-items: center;
    cursor: pointer;
    user-select: none;
    pointer-events: auto;
    animation: om-my-location-appear 0.4s cubic-bezier(0.16, 1, 0.3, 1);
    transition: transform 0.2s cubic-bezier(0.16, 1, 0.3, 1);
  }

  .om-my-location-pin:hover {
    transform: scale(1.08);
  }

  [data-theme='dark'] .om-catalog-pin,
  [data-theme='dark'] .om-my-location-pin {
    filter: invert(100%) hue-rotate(180deg) brightness(105%) contrast(95%);
  }

  @keyframes om-my-location-appear {
    0% {
      transform: scale(0.4);
      opacity: 0;
    }
    100% {
      transform: scale(1);
      opacity: 1;
    }
  }

  .om-my-location-bubble {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 3.5px 10px;
    margin-bottom: -4px;
    border-radius: 9999px;
    font-size: 11px;
    font-weight: 700;
    white-space: nowrap;
    background: rgba(255, 255, 255, 0.82);
    backdrop-filter: blur(8px);
    -webkit-backdrop-filter: blur(8px);
    color: #171513;
    letter-spacing: -0.2px;
    box-shadow: 0 4px 14px rgba(0, 0, 0, 0.13);
    border: 1px solid rgba(0, 0, 0, 0.06);
    position: relative;
    z-index: 5;
    transition: all 0.2s ease;
  }

  .om-my-location-bubble::after {
    content: '';
    position: absolute;
    top: 100%;
    left: 50%;
    transform: translateX(-50%);
    border-width: 4px;
    border-style: solid;
    border-color: #ffffff transparent transparent transparent;
  }

  [data-theme='dark'] .om-my-location-bubble {
    background: rgba(20, 22, 30, 0.78);
    backdrop-filter: blur(8px);
    -webkit-backdrop-filter: blur(8px);
    color: #f8f8f7;
    border: 1px solid rgba(255, 255, 255, 0.12);
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.45);
  }

  [data-theme='dark'] .om-my-location-bubble::after {
    border-color: rgba(20, 22, 30, 0.78) transparent transparent transparent;
  }

  .om-my-location-oni-wrap {
    position: relative;
    width: 108px;
    height: 108px;
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 2;
    pointer-events: none;
    margin-bottom: -18px;
    margin-top: -2px;
  }

  .om-my-location-oni-video {
    width: 100%;
    height: 100%;
    object-fit: contain;
    filter: drop-shadow(0 8px 18px rgba(0, 0, 0, 0.32));
    pointer-events: none;
    user-select: none;
  }

  .om-my-location-ground-shadow {
    width: 48px;
    height: 10px;
    border-radius: 50%;
    background: radial-gradient(ellipse at center, rgba(0, 0, 0, 0.38) 0%, rgba(0, 0, 0, 0) 75%);
    margin-top: -12px;
    pointer-events: none;
    z-index: 1;
    transition: background 0.3s ease, box-shadow 0.3s ease;
  }

  [data-theme='dark'] .om-my-location-ground-shadow {
    background: radial-gradient(ellipse at center, rgba(255, 255, 255, 0.85) 0%, rgba(255, 255, 255, 0.32) 45%, rgba(255, 255, 255, 0) 75%);
    box-shadow: 0 0 16px rgba(255, 255, 255, 0.65);
  }

  @media (max-width: 640px) {
    .om-my-location-oni-wrap {
      width: 86px;
      height: 86px;
      margin-bottom: -14px;
      margin-top: -2px;
    }
    .om-my-location-bubble {
      font-size: 10.5px;
      padding: 3px 8px;
      margin-bottom: -4px;
    }
    .om-my-location-ground-shadow {
      width: 38px;
      height: 8px;
      margin-top: -10px;
    }
  }

  /* ── 소고 춤 로딩 애니메이션 ─────────────────────────────────────────── */
  @keyframes sogo-card-in {
    from { opacity: 0; transform: translateY(12px) scale(0.9); }
    to   { opacity: 1; transform: translateY(0)    scale(1); }
  }

  @keyframes sogo-shimmer {
    0%, 100% { opacity: 1; }
    50%       { opacity: 0.6; }
  }
`;

export const Frame = styled.div`
  position: absolute;
  inset: 0;
`;

export const Canvas = styled.div`
  width: 100%;
  height: 100%;
  background: #f2f2f2;
  [data-theme='dark'] & {
    filter: invert(92%) hue-rotate(180deg) brightness(92%) contrast(112%) saturate(85%);
  }
`;

export const MapFailureOverlay = styled.div`
  position: absolute;
  inset: 0;
  z-index: 19;
  display: flex;
  align-items: center;

  /* Keep retry above the mobile sheet (30) without covering the whole list. */
  @media (max-width: 1023px) {
    inset: calc(env(safe-area-inset-top) + 12px) 12px auto;
    z-index: 40;
    max-height: calc(100dvh - env(safe-area-inset-top) - env(safe-area-inset-bottom) - 96px);
    overflow-y: auto;
    align-items: flex-start;
    border-radius: 16px;
    box-shadow: 0 4px 24px rgba(0, 0, 0, 0.12);

    & > [role='alert'] > [aria-hidden='true'] { display: none; }
  }
  justify-content: center;
  background: rgba(248, 248, 247, 0.96);
  backdrop-filter: blur(8px);

  [data-theme='dark'] & {
    background: rgba(32, 32, 32, 0.96);
  }
`;

export const MapRetryButton = styled.button`
  display: inline-flex;
  min-height: 44px;
  align-items: center;
  justify-content: center;
  gap: 6px;
  border: 1px solid rgba(78, 89, 104, 0.22);
  border-radius: 9999px;
  background: #ffffff;
  padding: 0 16px;
  color: ${meok[800]};
  font-family: inherit;
  font-size: ${typographyRole.label.fontSize};
  font-weight: 700;
  cursor: pointer;

  &:focus-visible {
    outline: 2px solid var(--color-action-secondary);
    outline-offset: 2px;
  }

  [data-theme='dark'] & {
    border-color: rgba(255, 255, 255, 0.16);
    background: ${surface.dark.card};
    color: ${meok[100]};
  }
`;












export const WarmTint = styled.div`
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 2;
  mix-blend-mode: multiply;
  background: #f6ecd9;
  opacity: 0.06;
  [data-theme='dark'] & { opacity: 0; }
  transition: opacity 0.6s cubic-bezier(0.16, 1, 0.3, 1);
`;


export const Research = styled.button`
  position: absolute;
  top: 68px;
  left: 50%;
  z-index: 10;
  display: flex;
  align-items: center;
  gap: 6px;
  height: 40px;
  padding: 0 18px;

  border-radius: 9999px;
  background: #ffffff;
  border: none;

  color: ${meok[900]};
  font-family: inherit;
  font-size: ${typographyRole.bodySm.fontSize};
  font-weight: 500;
  cursor: pointer;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.12);
  animation: research-in 0.24s ease-out both;

  [data-theme='dark'] & {
    background: ${surface.dark.card};
    color: ${meok[100]};
    border: 1px solid rgba(255, 255, 255, 0.12);
    box-shadow: 0 4px 14px rgba(0, 0, 0, 0.5);
  }

  @keyframes research-in {
    from {
      opacity: 0;
      transform: translate(-50%, -8px);
    }
    to {
      opacity: 1;
      transform: translate(-50%, 0);
    }
  }

  @media (max-width: 1023px) {
    top: 108px;
  }
`;

// ── Location Permission Modal ────────────────────────────────────────────────
export const ModalBackdrop = styled.div`
  position: fixed;
  inset: 0;
  z-index: 200;
  background: rgba(14, 16, 22, 0.55);
  backdrop-filter: blur(6px);
  -webkit-backdrop-filter: blur(6px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  animation: modal-fade-in 0.22s ease;

  @keyframes modal-fade-in {
    from { opacity: 0; }
    to { opacity: 1; }
  }
`;

export const ModalCard = styled.div`
  background: #ffffff;
  border-radius: 20px;
  padding: 28px 24px 24px;
  max-width: 340px;
  width: 100%;
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.22), 0 4px 16px rgba(0, 0, 0, 0.1);
  animation: modal-slide-up 0.28s cubic-bezier(0.16, 1, 0.3, 1);

  [data-theme='dark'] & {
    background: #292929;
    box-shadow: 0 24px 60px rgba(0, 0, 0, 0.6);
  }

  @keyframes modal-slide-up {
    from { opacity: 0; transform: translateY(16px) scale(0.97); }
    to { opacity: 1; transform: translateY(0) scale(1); }
  }
`;

export const ModalEmoji = styled.div`
  font-size: 40px;
  text-align: center;
  margin-bottom: 14px;
  line-height: 1;
`;

export const ModalTitle = styled.h2`
  font-size: 17px;
  font-weight: 700;
  color: #171513;
  text-align: center;
  margin: 0 0 8px;
  letter-spacing: -0.03em;

  [data-theme='dark'] & {
    color: #f5f5f4;
  }
`;

export const ModalDesc = styled.p`
  font-size: 13.5px;
  color: #6b7280;
  text-align: center;
  line-height: 1.6;
  margin: 0 0 22px;
  letter-spacing: -0.01em;

  [data-theme='dark'] & {
    color: #9ca3af;
  }
`;

export const ModalButtonRow = styled.div`
  display: flex;
  gap: 8px;
`;

export const ModalDenyBtn = styled.button`
  flex: 1;
  height: 44px;
  border-radius: 12px;
  border: 1px solid rgba(25, 31, 40, 0.12);
  background: #f5f5f4;
  color: #6b7280;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.15s ease;
  font-family: inherit;

  &:hover {
    background: #e5e5e3;
    color: #374151;
  }

  [data-theme='dark'] & {
    background: rgba(255,255,255,0.06);
    border-color: rgba(255,255,255,0.1);
    color: #9ca3af;
    &:hover { background: rgba(255,255,255,0.1); color: #d1d5db; }
  }
`;

export const ModalAllowBtn = styled.button`
  flex: 2;
  height: 44px;
  border-radius: 12px;
  border: none;
  background: ${meok[900]};
  color: var(--color-bg-app);
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.15s ease;
  font-family: inherit;
  letter-spacing: -0.01em;

  &:hover {
    background: ${meok[800]};
    color: var(--color-bg-app);
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(0,0,0,0.18);
  }

  &:active { transform: scale(0.97); }

  [data-theme='dark'] & {
    background: var(--color-action-secondary);
    color: var(--color-bg-app);
    &:hover { background: var(--color-action-secondary-hover); }
  }
`;

// ── Sogo Dance Loading Overlay ─────────────────────────────────────────────
export const LocatingOverlay = styled.div`
  position: absolute;
  right: 72px;
  bottom: 16px;
  z-index: 20;
  display: flex;
  flex-direction: column;
  align-items: center;
  pointer-events: none;
  animation: sogo-card-in 0.32s cubic-bezier(0.16, 1, 0.3, 1) both;

  @media (max-width: 1023px) {
    right: 50%;
    transform: translateX(50%);
    bottom: 160px;
  }
`;

export const SogoBubble = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 16px;
  margin-bottom: -6px;
  border-radius: 9999px;
  font-size: 13px;
  font-weight: 700;
  white-space: nowrap;
  background: rgba(255, 255, 255, 0.92);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  color: #171513;
  letter-spacing: -0.2px;
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.18);
  border: 1px solid rgba(0, 0, 0, 0.07);
  position: relative;
  animation: sogo-shimmer 1s ease-in-out infinite;

  &::after {
    content: '';
    position: absolute;
    top: 100%;
    left: 50%;
    transform: translateX(-50%);
    border-width: 6px;
    border-style: solid;
    border-color: rgba(255, 255, 255, 0.92) transparent transparent transparent;
  }

  [data-theme='dark'] & {
    background: rgba(18, 20, 28, 0.9);
    color: #f8f8f7;
    border-color: rgba(255, 255, 255, 0.14);
    box-shadow: 0 6px 20px rgba(0, 0, 0, 0.5);
    &::after {
      border-color: rgba(18, 20, 28, 0.9) transparent transparent transparent;
    }
  }
`;

export const SogoOniWrap = styled.div`
  width: 160px;
  height: 160px;
  display: flex;
  align-items: flex-end;
  justify-content: center;

  @media (max-width: 1023px) {
    width: 140px;
    height: 140px;
  }
`;

export const SogoImg = styled.img`
  width: 100%;
  height: 100%;
  object-fit: contain;
  filter: drop-shadow(0 8px 18px rgba(0, 0, 0, 0.32));
`;

export const Controls = styled.div`
  position: absolute;
  right: 16px;
  bottom: 16px;
  z-index: 10;
  display: flex;
  flex-direction: column;
  gap: 8px;

  @media (max-width: 1023px) {
    display: none;
  }
`;

export const Stack = styled.div`
  display: flex;
  flex-direction: column;
  border-radius: 12px;
  background: #ffffff;
  overflow: hidden;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.1);

  [data-theme='dark'] & {
    background: ${surface.dark.card};
    box-shadow: 0 4px 14px rgba(0, 0, 0, 0.5);
    border: 1px solid rgba(255, 255, 255, 0.1);
  }
`;

export const ControlButton = styled.button<{ $active?: boolean }>`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border: none;

  background: ${({ $active }) => ($active ? '#191F28' : '#ffffff')};
  color: ${({ $active }) => ($active ? '#FFFFFF' : meok[700])};
  cursor: pointer;
  transition: all 0.15s ease;

  & + & {
    border-top: 1px solid rgba(78, 89, 104, 0.1);
  }

  &:hover {
    background: ${({ $active }) => ($active ? '#191F28' : 'rgba(25, 31, 40, 0.04)')};
    color: ${({ $active }) => ($active ? '#FFFFFF' : meok[900])};
  }

  &:active {
    transform: scale(0.94);
  }

  [data-theme='dark'] & {
    background: ${({ $active }) => ($active ? '#ffffff' : 'transparent')};
    color: ${({ $active }) => ($active ? meok[900] : meok[200])};

    & + & {
      border-top: 1px solid rgba(255, 255, 255, 0.08);
    }

    &:hover {
      background: ${({ $active }) => ($active ? '#ffffff' : 'rgba(255, 255, 255, 0.08)')};
      color: ${({ $active }) => ($active ? meok[900] : '#ffffff')};
    }
  }
`;



export const ThemeButton = styled(ControlButton)`
  flex-shrink: 0;
  @media (max-width: 1023px) {
    border-radius: 50%;
    box-shadow: 0 2px 8px #0002;
    [data-theme='dark'] & { background: ${surface.dark.card}; }
  }
`;
