import styled from "@emotion/styled";
import type { CSSProperties } from "react";

// 고정된 분포를 사용해 서버 렌더링과 SSE 갱신 사이에 입자 위치를 유지한다.
export default function JourneySnow({ rim = false }: { rim?: boolean }) {
  return (
    <Snow aria-hidden="true" data-rim={rim}>
      {Array.from({ length: rim ? 14 : 24 }, (_, i) => (
        <i key={i} style={{
          left: `${3 + ((i * 37 + i * i * 3) % 94)}%`,
          "--size": `${1.4 + (i % 4) * 0.65}px`,
          "--wind": `${i % 2 ? -1 : 1}`,
          animationDelay: `-${(i * 1.73) % 8}s`,
          animationDuration: `${(rim ? 4 : 6) + ((i * 7) % 11) * 0.39}s`,
        } as CSSProperties} />
      ))}
      {rim && (
        <svg viewBox="0 0 600 9" preserveAspectRatio="none">
          <path fill="currentColor" d="M0 8 Q14 4 34 6 T72 5 Q84 2 101 5 T164 7 Q193 4 205 6 T251 6 Q274 1 294 5 T348 6 Q390 3 414 6 T455 6 Q481 0 500 5 T546 6 Q574 3 600 8 Z" />
        </svg>
      )}
    </Snow>
  );
}

const Snow = styled.span`
  position: absolute;
  inset: 0;
  z-index: 2;
  overflow: hidden;
  pointer-events: none;
  color: white;
  container-type: size;
  &[data-rim="true"] {
    inset: auto 26px 0;
    bottom: calc(100% - 1px);
    height: 40px;
    color: #eaf5ff;
    transition: opacity 220ms;
  }
  [data-theme="dark"] &[data-rim="true"] { color: #dfeeff; }
  &[data-rim="true"] i { box-shadow: 0 0 2px #659dc8; }
  form:focus-within & { opacity: .38; }
  svg {
    position: absolute;
    inset: auto 0 0;
    width: 100%;
    height: 8px;
    filter: drop-shadow(0 -1px 0 #abc9df80);
  }
  i {
    position: absolute;
    top: 0;
    width: var(--size);
    height: var(--size);
    background: currentColor;
    border-radius: 50%;
    box-shadow: 0 0 2px #6899bd99;
    opacity: 0;
    animation: journey-flurry linear infinite;
  }
  @keyframes journey-flurry {
    0% { transform: translate(0,-4px); opacity: 0; }
    24% { opacity: .85; }
    52% { transform: translate(calc(10px * var(--wind)), 52cqh); }
    84% { opacity: .65; }
    100% { transform: translate(calc(-4px * var(--wind)), 100cqh); opacity: 0; }
  }
  @media (prefers-reduced-motion: reduce) {
    i { display: none; animation: none; }
  }
  @media (max-width: 560px) {
    i:nth-child(even) { display: none; }
  }
`;
