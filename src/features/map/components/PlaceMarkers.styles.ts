import { css } from '@emotion/react';
import { meok, lightPalette, palette } from '@/design-system/tokens';
import { getSelectedMarkerVisualStyle } from '../presentation/markerSelectionPresentation';

const selectedMarkerLight = getSelectedMarkerVisualStyle('light');
const selectedMarkerDark = getSelectedMarkerVisualStyle('dark');

export const styles = css`



  @keyframes om-pin-spring {
    0% { transform: translateY(-2px) scale(1); }
    35% { transform: translateY(-16px) scale(1.22); }
    65% { transform: translateY(-3px) scale(0.95); }
    100% { transform: translateY(-6px) scale(1.15); }
  }

  @keyframes om-halo-pulse {
    0% { transform: translate(-50%, -50%) scale(0.8); opacity: 0.8; }
    100% { transform: translate(-50%, -50%) scale(2.4); opacity: 0; }
  }

  @keyframes om-eq-wave {
    0%, 100% { height: 3px; }
    50% { height: 10px; }
  }




  .om-pin {
    position: relative;
    display: flex;
    align-items: center;
    gap: 7px;
    min-height: 36px;
    padding: 4px 10px 4px 5px;
    border-radius: 14px;
    background: #ffffff;
    border: 1.5px solid rgba(25, 31, 40, 0.12);
    box-shadow: 0 4px 16px -2px rgba(25, 31, 40, 0.22), 0 1px 4px rgba(25, 31, 40, 0.1);
    font-size: 12px;
    font-weight: 700;
    line-height: 1;
    color: ${meok[900]};
    white-space: nowrap;
    cursor: pointer;
    transform: translateY(-2px);
    transition: background-color 0.16s ease, color 0.16s ease, box-shadow 0.16s ease, border-color 0.16s ease;
    user-select: none;
  }

  .om-pin:hover,
  .om-pin[data-hovered='true'] {
    box-shadow: 0 6px 18px -2px rgba(25, 31, 40, 0.28), 0 0 0 2px rgba(25, 31, 40, 0.07);
    z-index: 100 !important;
  }

  .om-pin[data-compact='true']:not(:hover, :focus-visible, [data-hovered='true'], [data-selected='true'], [data-detail='true']) {
    padding: 3px;
    min-height: 32px;
    border-radius: 50%;
    .om-pin-name, .om-pin-dist { display:none; }
  }

  .om-pin:active {
    transform: translateY(-2px) scale(0.94);
    transition: transform 0.08s ease;
  }

  .om-pin::after {
    content: '';
    position: absolute;
    left: 50%;
    top: 100%;
    width: 8px;
    height: 8px;
    background: #ffffff;
    border-right: 1.5px solid rgba(25, 31, 40, 0.12);
    border-bottom: 1.5px solid rgba(25, 31, 40, 0.12);
    transform: translate(-50%, -4px) rotate(45deg);
  }

  .om-pin-icon-box {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 25px;
    height: 25px;
    border-radius: 50%;
    flex-shrink: 0;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.15);
  }

  .om-pin-name {
    max-width: min(180px, 42vw);
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .om-pin-dist {
    flex-shrink: 0;
    font-size: 10px;
    font-weight: 500;
    color: #6b7684;
    white-space: nowrap;
    opacity: 0.85;
  }

  .om-pin-eq {
    display: inline-flex;
    align-items: flex-end;
    gap: 1.5px;
    height: 10px;
    margin-left: 2px;
  }

  .om-pin-eq span {
    width: 2px;
    background: ${lightPalette.jangmi[500]};
    border-radius: 1px;
    animation: om-eq-wave 0.8s ease-in-out infinite alternate;
  }
  .om-pin-eq span:nth-of-type(2) { animation-delay: 0.25s; }
  .om-pin-eq span:nth-of-type(3) { animation-delay: 0.5s; }


  .om-pin-hover-card {
    position: absolute;
    bottom: calc(100% + 12px);
    left: 50%;
    transform: translate(-50%, 4px);
    width: max-content;
    min-width: 220px;
    max-width: 275px;
    padding: 10px 12px;
    background: #ffffff;
    border-radius: 14px;
    box-shadow: 0 12px 32px -4px rgba(25, 31, 40, 0.22), 0 1px 4px rgba(25, 31, 40, 0.08);
    pointer-events: none;
    opacity: 0;
    transition: opacity 0.16s ease, transform 0.16s ease;
    z-index: 50;
    display: flex;
    flex-direction: column;
    gap: 6px;
    box-sizing: border-box;
  }

  [data-theme='dark'] .om-pin-hover-card {
    background: #24211c;
    border: 1px solid rgba(255, 255, 255, 0.09);
    box-shadow: 0 12px 32px -4px rgba(0, 0, 0, 0.5), 0 1px 4px rgba(0, 0, 0, 0.3);
  }

  .om-pin:hover .om-pin-hover-card,
  .om-pin[data-hovered='true'] .om-pin-hover-card,
  .om-badge-pin:hover .om-pin-hover-card,
  .om-badge-pin[data-hovered='true'] .om-pin-hover-card {
    opacity: 1;
    transform: translate(-50%, 0);
  }

  .om-pin-hover-thumb {
    width: 100%;
    height: 90px;
    border-radius: 9px;
    object-fit: cover;
    background: #f0eae0;
  }

  .om-pin-hover-title {
    font-family: var(--font-traditional);
    font-size: 14px;
    font-weight: 700;
    color: ${meok[900]};
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    margin: 0;
    line-height: 1.35;
  }

  [data-theme='dark'] .om-pin-hover-title {
    color: #ffffff;
  }

  .om-pin-hover-meta {
    font-family: var(--font-traditional-body);
    display: flex;
    align-items: center;
    gap: 5px;
    font-size: 11.5px;
    color: ${meok[500]};
    white-space: nowrap;
    line-height: 1.4;
  }

  .om-pin-hover-cat {
    flex-shrink: 0;
  }

  .om-pin-hover-sep {
    color: ${meok[400]};
    flex-shrink: 0;
    margin: 0 1px;
  }

  .om-pin-hover-dist {
    flex-shrink: 0;
    color: ${meok[500]};
    white-space: nowrap;
  }

  [data-theme='dark'] .om-pin-hover-meta {
    color: ${meok[400]};
  }

  [data-theme='dark'] .om-pin-hover-sep {
    color: rgba(255, 255, 255, 0.25);
  }

  [data-theme='dark'] .om-pin-hover-dist {
    color: ${meok[400]};
  }


  .om-pin-stamp-badge {
    position: absolute;
    top: -5px;
    right: -5px;
    width: 15px;
    height: 15px;
    border-radius: 50%;
    background: #b91c1c;
    color: #ffffff;
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 1px 4px rgba(185, 28, 28, 0.4);
    pointer-events: none;
    z-index: 5;
  }


  .om-pin[data-selected='true'],
  .om-pin[data-detail='true'] {
    color: ${selectedMarkerLight.foreground} !important;
    background: ${selectedMarkerLight.background} !important;
    border-color: ${selectedMarkerLight.border} !important;
    box-shadow: 0 5px 18px -2px rgba(25, 31, 40, 0.28);
    transform: ${selectedMarkerLight.transform};
    animation: ${selectedMarkerLight.animation} !important;
    z-index: 40 !important;
    opacity: 1 !important;
  }

  [data-theme='dark'] .om-pin[data-selected='true'],
  [data-theme='dark'] .om-pin[data-detail='true'] {
    color: ${selectedMarkerDark.foreground} !important;
    background: ${selectedMarkerDark.background} !important;
    border-color: ${selectedMarkerDark.border} !important;
  }














  .om-pin--traditional {
    border: 2px solid #EAB308 !important;
    box-shadow:
      0 0 0 2.5px #FDE047,
      0 4px 16px rgba(234, 179, 8, 0.45),
      0 2px 6px rgba(0, 0, 0, 0.08) !important;
  }

  .om-pin--traditional::after {
    border-right: 2px solid #EAB308 !important;
    border-bottom: 2px solid #EAB308 !important;
    background: #ffffff !important;
  }


  .om-pin-trad-chip {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: 1.5px 5.5px;
    border-radius: 4px;
    font-size: 10px;
    font-weight: 800;
    letter-spacing: -0.02em;
    line-height: 1.2;
    background: #FEF08A;
    color: #854D0E;
    flex-shrink: 0;
  }

  .om-pin--traditional::before {
    content: '';
    position: absolute;
    top: -14px;
    left: 1px;
    width: 14px;
    height: 14px;
    pointer-events: none;
  }







  [data-theme='dark'] .om-pin--traditional {
    filter: invert(100%) hue-rotate(180deg) brightness(105%) contrast(95%);
    background: #191F28 !important;
    color: #ffffff !important;
    border: 2px solid #FACC15 !important;
    box-shadow:
      0 0 0 2.5px #FDE047,
      0 0 18px rgba(250, 204, 21, 0.85),
      0 6px 18px rgba(0, 0, 0, 0.6) !important;
  }

  [data-theme='dark'] .om-pin--traditional::after {
    background: #191F28 !important;
    border-right: 2px solid #FACC15 !important;
    border-bottom: 2px solid #FACC15 !important;
  }

  [data-theme='dark'] .om-pin--traditional .om-pin-trad-chip {
    background: #FEF08A !important;
    color: #854D0E !important;
    font-weight: 800 !important;
  }

  [data-theme='dark'] .om-pin--traditional::before {
    color: #FACC15 !important;
    text-shadow: 0 0 8px rgba(250, 204, 21, 0.95) !important;
  }


  @keyframes om-star-twinkle {
    0% { transform: scale(1) rotate(0deg); }
    45% { transform: scale(1.65) rotate(90deg); }
    70% { transform: scale(1.15) rotate(150deg); }
    100% { transform: scale(1.35) rotate(180deg); }
  }

  @keyframes om-star-burst {
    0% { opacity: 0.35; transform: scale(0.5) rotate(0deg); }
    50% { opacity: 1; transform: scale(1.5) rotate(70deg); }
    100% { opacity: 0.95; transform: scale(1.1) rotate(110deg); }
  }






  .om-pin-stars {
    position: absolute;
    inset: 0;
    pointer-events: none;
    overflow: visible;
  }

  .om-pin-stars span {
    position: absolute;
    line-height: 1;
    color: #EAB308;
    opacity: 1;
    font-weight: 700;
    text-shadow: 0 0 6px rgba(250, 204, 21, 0.7);
    transform-origin: 50% 50%;
    transition: opacity 0.2s ease;
  }

  [data-theme='dark'] .om-pin-stars span {
    color: #FACC15 !important;
    opacity: 1 !important;
    text-shadow: 0 0 8px rgba(250, 204, 21, 0.95) !important;
  }

  .om-pin--traditional:hover .om-pin-stars span,
  .om-pin--traditional[data-hovered='true'] .om-pin-stars span,
  .om-badge-pin--traditional:hover .om-pin-stars span,
  .om-badge-pin--traditional[data-hovered='true'] .om-pin-stars span {
    animation: om-star-burst 0.5s cubic-bezier(0.34, 1.56, 0.64, 1) backwards;
  }

  .om-pin--traditional:hover .om-pin-stars span:nth-child(2),
  .om-pin--traditional[data-hovered='true'] .om-pin-stars span:nth-child(2),
  .om-badge-pin--traditional:hover .om-pin-stars span:nth-child(2),
  .om-badge-pin--traditional[data-hovered='true'] .om-pin-stars span:nth-child(2) {
    animation-delay: 0.07s;
  }

  .om-pin--traditional:hover .om-pin-stars span:nth-child(3),
  .om-pin--traditional[data-hovered='true'] .om-pin-stars span:nth-child(3),
  .om-badge-pin--traditional:hover .om-pin-stars span:nth-child(3),
  .om-badge-pin--traditional[data-hovered='true'] .om-pin-stars span:nth-child(3) {
    animation-delay: 0.14s;
  }

  .om-pin--traditional:hover .om-pin-stars span:nth-child(4),
  .om-pin--traditional[data-hovered='true'] .om-pin-stars span:nth-child(4) {
    animation-delay: 0.21s;
  }

  .om-pin--traditional:hover,
  .om-pin--traditional[data-hovered='true'] {
    transform: translateY(-10px) scale(1.12);
    box-shadow:
      0 0 0 3px #FDE047,
      0 0 24px rgba(250, 204, 21, 0.95),
      0 14px 28px -6px rgba(25, 31, 40, 0.28) !important;
  }

  .om-pin--traditional:hover::before,
  .om-pin--traditional[data-hovered='true']::before {
    animation: om-star-twinkle 0.7s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
  }






  .om-pin[data-selected='true']::after,
  .om-pin[data-detail='true']::after {
    background: ${selectedMarkerLight.background} !important;
    border-color: ${selectedMarkerLight.border} !important;
  }

  [data-theme='dark'] .om-pin[data-selected='true']::after,
  [data-theme='dark'] .om-pin[data-detail='true']::after {
    background: ${selectedMarkerDark.background} !important;
    border-color: ${selectedMarkerDark.border} !important;
  }

  .om-pin[data-selected='true'] .om-pin-icon-box,
  .om-pin[data-detail='true'] .om-pin-icon-box {
    background: #ffffff !important;
    color: #191F28 !important;
  }








  .om-badge-pin {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 32px;
    height: 32px;
    border-radius: 9px;
    background: #ffffff;
    border: 1.5px solid rgba(25, 31, 40, 0.1);
    box-shadow: 0 2px 8px rgba(25, 31, 40, 0.16);
    cursor: pointer;
    transition: transform 0.2s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.2s ease;
    user-select: none;
  }

  .om-badge-pin::before {
    content: '';
    position: absolute;
    inset: 3px;
    border: 1px dashed rgba(25, 31, 40, 0.18);
    border-radius: 6px;
    pointer-events: none;
  }

  .om-badge-icon-inner {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    height: 100%;
    border-radius: 6px;
    flex-shrink: 0;
  }

  .om-badge-pin:hover,
  .om-badge-pin[data-hovered='true'] {
    transform: translateY(-4px) scale(1.18);
    box-shadow: 0 6px 18px rgba(25, 31, 40, 0.24);
    z-index: 100 !important;
  }

  .om-badge-pin:active {
    transform: scale(0.88);
    transition: transform 0.08s ease;
  }

  .om-badge-pin--traditional {
    border: 2px solid #EAB308 !important;
    box-shadow: 0 2px 10px rgba(234, 179, 8, 0.35) !important;
  }

  [data-theme='dark'] .om-badge-pin--traditional::before {
    border-color: rgba(250, 204, 21, 0.4);
  }

  [data-theme='dark'] .om-badge-pin--traditional {
    background: #191F28 !important;
    border: 2px solid #FACC15 !important;
    box-shadow: 0 2px 12px rgba(250, 204, 21, 0.5) !important;
  }

  .om-badge-pin[data-selected='true'],
  .om-badge-pin[data-detail='true'] {
    transform: none;
    background: ${selectedMarkerLight.background} !important;
    border-color: ${selectedMarkerLight.border} !important;
    box-shadow: 0 3px 10px rgba(25, 31, 40, 0.24);
    z-index: 40 !important;
    opacity: 1 !important;
    animation: none !important;
  }

  [data-theme='dark'] .om-badge-pin[data-selected='true'],
  [data-theme='dark'] .om-badge-pin[data-detail='true'] {
    background: ${selectedMarkerDark.background} !important;
    border-color: ${selectedMarkerDark.border} !important;
  }

  .om-badge-pin[data-selected='true']::before,
  .om-badge-pin[data-detail='true']::before {
    border-color: rgba(255, 255, 255, 0.3);
  }

  .om-badge-pin[data-selected='true'] .om-badge-icon-inner,
  .om-badge-pin[data-detail='true'] .om-badge-icon-inner {
    background: #ffffff !important;
    border-color: #ffffff !important;
  }


  .om-hanok-mark {
    position: absolute;
    top: -4px;
    right: -4px;
    width: 9px;
    height: 9px;
    border-radius: 50%;
    background: ${palette.juhong[500]};
    border: 1.5px solid #ffffff;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.25);
    z-index: 10;
    pointer-events: none;
    box-sizing: border-box;
  }

  .om-pin:focus-visible,
  .om-badge-pin:focus-visible,
  .om-region-overlay:focus-visible {
    outline: 3px solid ${lightPalette.juhong[500]};
    outline-offset: 3px;
    z-index: 45 !important;
  }

  @media (prefers-reduced-motion: reduce) {
    .om-pin,
    .om-badge-pin,
    .om-region-overlay,
    .om-pin-hover-card,
    .om-pin--traditional,
    .om-badge-pin--traditional,
    .om-pin--traditional::before,
    .om-pin-stars span {
      transition: none !important;
      animation: none !important;
    }

    .om-pin-eq span {
      animation: none !important;
      height: 6px;
    }

    .om-pin[data-selected='true'],
    .om-pin[data-detail='true'],
    .om-badge-pin[data-selected='true'],
    .om-badge-pin[data-detail='true'] {
      animation: none !important;
      transform: none;
    }
  }
`;
