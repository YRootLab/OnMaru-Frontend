import styled from "@emotion/styled";
import { motion } from "framer-motion";

export const Chapter = styled(motion.article, {
  shouldForwardProp: (prop) => prop !== "$flip" && prop !== "$hasImage",
})<{ $flip: boolean; $hasImage: boolean }>`
  display: grid;
  grid-template-columns: ${({ $hasImage }) => ($hasImage ? "minmax(0, 1.05fr) minmax(0, 1fr)" : "minmax(0, 1fr)")};
  column-gap: clamp(20px, 3vw, 40px);
  row-gap: 18px;
  align-items: start;
  width: 100%;
  min-width: 0;
  margin: 0;
  padding: 0 0 36px;
  scroll-margin-top: 96px;

  @media (prefers-reduced-motion: no-preference) {
    [data-arrival="true"] > * {
      animation: journeySectionIn 380ms cubic-bezier(.22,.68,.25,1) backwards;
    }
    [data-arrival="true"] > :nth-child(2) { animation-delay: 65ms; }
    [data-arrival="true"] > :nth-child(3) { animation-delay: 115ms; }
    @keyframes journeySectionIn {
      from { opacity: .12; transform: translateY(6px); }
      to { opacity: 1; transform: none; }
    }
  }
  & [data-text-only] {
    gap: 24px;
    max-width: 860px;
    overflow-wrap: anywhere;
    & > section { gap: 24px; }
    & > section > div { max-width: none; margin-top: 0; gap: 10px; }
    & > section p { line-height: 1.85; text-wrap: pretty; }
    @media (min-width: 961px) {
      & > section:has([data-title]):has([data-reason]) {
        grid-template-columns: minmax(0, 1fr) minmax(0, 1.8fr);
        column-gap: 42px;
        align-items: start;
        & > :last-child:not([data-reason]) { grid-column: 1 / -1; }
        & [data-title] p { font-size: 24px; line-height: 1.5; text-wrap: balance; }
      }
    }
  }
  & > [data-chapter-rule] {
    grid-column: 1 / -1;
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    align-items: baseline;
    gap: 14px;
    padding-top: 18px;
    border-top: 2px solid #1f1d1a;
  }
  & > [data-chapter-rule] .position {
    color: #1f1d1a;
    font-size: clamp(34px, 4vw, 44px);
    font-weight: 300;
    line-height: 1;
    letter-spacing: -0.04em;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }
  & > [data-chapter-rule] small {
    margin-left: 3px;
    color: #737378;
    font-size: 15px;
    font-weight: 700;
    letter-spacing: normal;
  }
  [data-theme="dark"] & > [data-chapter-rule] .position { color: var(--color-text-primary); }
  [data-theme="dark"] & > [data-chapter-rule] small { color: #c8c2ba; }

  /* 사진은 첫 행에 고정한다. order를 쓰면 아래 행(본문·버튼)보다 뒤로 밀린다. */
  & > [data-gallery] {
    grid-row: 2;
    grid-column: ${({ $flip }) => ($flip ? 2 : 1)};
  }
  & > [data-chapter-body] {
    grid-row: 2;
    grid-column: ${({ $flip, $hasImage }) => (!$hasImage ? "1 / -1" : $flip ? 1 : 2)};
  }

  [data-theme='dark'] & > [data-chapter-rule] {
    border-color: rgba(255, 255, 255, 0.18);
    color: rgba(240, 236, 228, 0.7);
  }

  @media (max-width: 960px) {
    grid-template-columns: minmax(0, 1fr);
    row-gap: 18px;
    padding-bottom: 48px;
    & > [data-gallery],
    & > [data-chapter-body] {
      grid-row: auto;
      grid-column: 1;
    }
  }
`;

export const Figure = styled(motion.figure, { shouldForwardProp: (prop) => prop !== "$fallback" })<{ $fallback: boolean }>`
  position: relative;
  margin: 0;
  aspect-ratio: 4 / 3;
  overflow: hidden;
  border-radius: var(--radius-lg);
  background: ${({ $fallback }) => ($fallback ? "linear-gradient(160deg, #f6efe4 0%, #efe3d2 55%, #e7d6c0 100%)" : "#eee")};

  img {
    width: 100%;
    height: 100%;
    object-fit: ${({ $fallback }) => ($fallback ? "contain" : "cover")};
    padding: ${({ $fallback }) => ($fallback ? "14%" : "0")};
    transition: transform 900ms cubic-bezier(0.22, 1, 0.36, 1);
  }

  &:hover img {
    transform: scale(1.035);
  }

  figcaption {
    position: absolute;
    left: 12px;
    bottom: 10px;
    padding: 3px 9px;
    border-radius: var(--radius-full);
    background: rgba(255, 255, 255, 0.86);
    color: #55555a;
    font-size: 13px;
  }

  @media (prefers-reduced-motion: reduce) {
    img {
      transition: none;
    }
    &:hover img {
      transform: none;
    }
  }
`;

export const Gallery = styled.div`
  display: grid;
  gap: 8px;
  min-width: 0;
`;

export const GalleryThumbnails = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
  button {
    width: 54px;
    height: 48px;
    padding: 0;
    overflow: hidden;
    border: 2px solid transparent;
    border-radius: var(--radius-md);
    background: #f5f5f4;
    cursor: pointer;
  }
  button[aria-pressed='true'] { border-color: #ff8a3d; }
  img { width: 100%; height: 100%; object-fit: cover; }
`;

export const Body = styled(motion.div)`
  display: grid;
  gap: 12px;
  min-width: 0;
  align-content: start;
`;

export const PlaceName = styled.h3`
  margin: 0;
  font-size: clamp(21px, 3vw, 28px);
  overflow-wrap: anywhere;
  line-height: 1.25;
  color: #1f1d1a;
  letter-spacing: -0.02em;
  word-break: keep-all;

  a {
    display: inline-flex;
    max-width: 100%;
    align-items: center;
    gap: 6px;
    color: inherit;
    text-decoration: none;
    border-bottom: 1px solid transparent;
    transition: border-color 160ms ease, color 160ms ease;
  }
  a svg { color: #ff8a3d; flex-shrink: 0; }
  a:hover { color: #bc4000; border-bottom-color: rgba(154, 63, 25, 0.35); }
  a:hover svg { color: #bc4000; }
  a:hover .n { color: #bc4000; }
  a:focus-visible { outline: 2px solid #ff8a3d; outline-offset: 3px; border-radius: 4px; }

  [data-theme="dark"] & {
    color: var(--color-text-primary);
  }
`;

export const Meta = styled.p`
  margin: 0;
  font-size: 15px;
  line-height: 1.6;
  color: #55555a;
  word-break: keep-all;
  strong { font-weight: 700; color: #242424; }
  strong + span::before { content: "·"; margin: 0 8px; color: #ff8a3d; }
  [data-theme="dark"] & { color: #ddd; strong { color: #fff; } }
`;

export const Address = styled.p`
  margin: 4px 0 0;
  color: #6b6b70;
  font-size: 14px;
  line-height: 1.5;
  word-break: keep-all;
`;

export const WhyLabel = styled.p`
  margin: 0;
  color: #55555a;
  font-size: 14px;
  font-weight: 700;

  [data-theme="dark"] & {
    color: var(--color-text-primary);
  }
`;

export const Why = styled.p`
  margin: 0;
  color: #1f1d1a;
  font-size: 17px;
  line-height: 1.8;
  word-break: keep-all;

  [data-theme="dark"] & {
    color: rgba(240, 236, 228, 0.88);
  }
`;

export const Description = styled.p`
  margin: 12px 0 0;
  color: #383838;
  font-size: 16px;
  line-height: 1.8;
  word-break: keep-all;
  overflow-wrap: anywhere;
  max-width: 72ch;
  [data-theme="dark"] & { color: #eee; }
`;

export const PlaceDetails = styled.details`
  margin-top: 6px;
  summary {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    min-height: 44px;
    color: #353535;
    cursor: pointer;
    font-size: 15px;
    font-weight: 500;
    list-style: none;
  }
  summary::-webkit-details-marker { display: none; }
  summary::after {
    content: "";
    width: 7px;
    height: 7px;
    border: solid currentColor;
    border-width: 0 1.5px 1.5px 0;
    transform: translateY(-2px) rotate(45deg);
  }
  &[open] summary::after { transform: translateY(2px) rotate(225deg); }
  p { margin-top: 0; }
  [data-theme="dark"] & summary { color: #eee; }
`;

export const Actions = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 6px;

  a,
  button {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 8px 13px;
    border-radius: var(--radius-full);
    border: 1px solid rgba(31, 29, 26, 0.14);
    background: transparent;
    color: #2b2925;
    font-size: 14px;
    text-decoration: none;
    cursor: pointer;
    transition:
      background-color 160ms ease,
      border-color 160ms ease;
  }
  a:hover,
  button:hover {
    background: rgba(255, 138, 61, 0.07);
    border-color: rgba(255, 138, 61, 0.35);
  }
  button[aria-pressed="true"] {
    background: rgba(255, 138, 61, 0.12);
    border-color: rgba(255, 138, 61, 0.5);
    color: #bc4000;
  }
  [data-theme="dark"] & {
    a,
    button {
      color: var(--color-text-primary);
      border-color: rgba(255, 255, 255, 0.18);
    }
  }
`;

export const Recovery = styled.div`
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 4px 12px;
  margin: 16px 0 8px;
  color: #56595e;
  font-size: 14px;
  line-height: 1.6;
  button {
    min-height: 40px;
    padding: 0 4px;
    background: transparent;
    border: 0;
    color: #242424;
    font-weight: 500;
    text-decoration: underline;
    text-underline-offset: 4px;
    cursor: pointer;
    &:disabled { color: #686868; text-decoration: none; cursor: default; }
  }
`;
