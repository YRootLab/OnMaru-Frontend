import styled from "@emotion/styled";
import { useEffect, useState, type CSSProperties } from "react";

export function journeySeason(month: number) {
  if (month >= 3 && month <= 5) return "spring";
  if (month >= 6 && month <= 8) return "summer";
  if (month >= 9 && month <= 11) return "autumn";
  return "winter";
}

export default function JourneySnow({ rim = false }: { rim?: boolean }) {
  const [season, setSeason] = useState<ReturnType<typeof journeySeason>>();
  useEffect(() => {
    const update = () => setSeason(journeySeason(new Date().getMonth() + 1));
    update();
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, []);
  if (!season) return null;
  const winter = season === "winter";
  const count = winter ? (rim ? 22 : 26) : 10;
  return (
    <Snow aria-hidden="true" data-rim={rim} data-season={season}>
      {Array.from({ length: count }, (_, i) => (
        <i key={i} style={{
          left: `${3 + (i * 57.71) % 94}%`,
          "--size": `${(winter ? 2 : 5) + i % 4}px`,
          "--wind": `${i % 2 ? -1 : 1}`,
          animationDelay: `-${(i * 3.73) % 12}s`,
          animationDuration: `${(rim ? 7 : 8) + (i * 7) % 6}s`,
        } as CSSProperties} />
      ))}
      {rim && winter && (
        <svg viewBox="0 0 600 14" preserveAspectRatio="none">
          <path fill="#95bfdf" d="M0 14Q15 7 31 9T98 7T161 10Q187 7 198 9T265 8T339 9Q399 3 444 10T501 8Q544 4 559 8T600 14Z" />
          <path fill="#e1f2ff" d="M0 14Q18 8 34 10T103 8T161 11Q187 8 198 10T265 9T339 10Q399 4 444 11T501 9Q544 5 559 9T600 14Z" />
          <path fill="white" d="M20 14Q38 11 56 12T134 10T211 13Q250 9 290 12T380 10T470 12Q525 8 581 14Z" />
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
    inset: auto 24px calc(100% - 1px);
    height: 56px;
    color: #eef8ff;
    transition: opacity 350ms;
  }
  &[data-rim="true"][data-season="winter"] {
    color: #b6dafa;
    i {
      background: radial-gradient(circle at 40% 40%, white 12%, #cce6fa 54%, #83b5de);
      box-shadow: 0 0 0 .5px #8bb7db99, 0 1px 3px #568bb866;
      transition: box-shadow 480ms ease;
    }
    svg { filter: drop-shadow(0 -1px .8px #79a9ce99); }
    [data-theme="dark"] & i { background: #ecf7ff; }
  }
  form:focus-within &[data-rim="true"][data-season="winter"] i {
    box-shadow: 0 0 0 .75px #8bb7dbb3, 0 0 5px #82bcf391;
  }
  svg {
    position: absolute;
    inset: auto 0 0;
    width: 100%;
    height: 15px;
    transform-origin: bottom;
    animation: journey-settle 24s ease-out both;
  }
  i {
    position: absolute;
    top: 0;
    width: var(--size);
    height: var(--size);
    background: currentColor;
    border-radius: 50%;
    box-shadow: 0 0 2px #669ac688;
    opacity: 0;
    animation: journey-flurry linear infinite;
  }
  &[data-season="winter"] i:nth-child(4n) {
    background: #dcefff;
    box-shadow: 0 0 0 1px #fff9, 0 1px 4px #77acd190;
  }
  &[data-season="spring"] i, &[data-season="autumn"] i {
    height: calc(var(--size) * .58);
    border-radius: 90% 0;
    background: linear-gradient(30deg,#64ac60,#cbec83);
    box-shadow: none;
  }
  &[data-season="autumn"] i { background: linear-gradient(30deg,#da612c,#ffc365); }
  &[data-season="summer"] i {
    background: #fffbc4;
    box-shadow: 0 0 5px #8acfa6, 0 0 10px #b5e7a5;
    animation-direction: reverse;
  }
  @keyframes journey-settle {
    from { transform: scaleY(.42); }
    to { transform: scaleY(1); }
  }
  @keyframes journey-flurry {
    0% { transform: translate(0,-6px); opacity: 0; }
    20% { opacity: .78; }
    35% { transform: translate(calc(9px * var(--wind)), 30cqh) rotate(48deg); }
    72% { transform: translate(calc(-5px * var(--wind)), 67cqh) rotate(122deg); opacity: .85; }
    92% { opacity: .68; }
    100% { transform: translate(calc(4px * var(--wind)), 97cqh) rotate(175deg); opacity: 0; }
  }
  @media (prefers-reduced-motion: reduce) {
    i { display: none; animation: none; }
    svg { animation: none; }
  }
  @media (max-width: 560px) {
    i:nth-child(3n) { display: none; }
  }
`;
