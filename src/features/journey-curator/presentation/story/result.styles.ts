import styled from "@emotion/styled";
import { motion } from "framer-motion";

export const LeadText = styled.p`
  margin: 0;
  font-size: 18px;
  line-height: 1.75;
  color: #1f1d1a;
  letter-spacing: -0.01em;
  word-break: keep-all;

  [data-theme="dark"] & {
    color: rgba(240, 236, 228, 0.94);
  }
`;

export const Caret = styled(motion.span)`
  display: inline-block;
  width: 2px;
  height: 1.05em;
  margin-left: 3px;
  vertical-align: -0.15em;
  background: #ff8a3d;
  border-radius: var(--radius-xs);
`;

export const Story = styled.div`
  display: grid;
  gap: 28px;
  width: 100%;
  min-width: 0;
  overflow-x: clip;
`;

export const PlaceSteps = styled.div`
  display: grid;
  gap: 0;
  min-width: 0;
`;

export const PendingRecommendation = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  padding-block: 10px;
  color: #73675e;
  font-size: 14px;
  [data-theme="dark"] & { color: #dbcabc; }
  &::before {
    content: "";
    width: 24px;
    height: 2px;
    background: #ff8a3d;
    transform-origin: left;
  }
  @media (prefers-reduced-motion: no-preference) {
    &::before { animation: journeyWait 1.3s ease-in-out infinite alternate; }
    @keyframes journeyWait { from { transform: scaleX(.35); opacity: .5; } }
  }
`;

export const Intro = styled(motion.p)`
  margin: 0;
  font-size: 17px;
  line-height: 1.75;
  color: #2b2925;
  word-break: keep-all;
  [data-theme="dark"] & {
    color: rgba(240, 236, 228, 0.88);
  }
`;

export const Compare = styled(motion.section)`
  display: grid;
  gap: 4px;
  padding-top: 16px;
  border-top: 2px solid #1f1d1a;
  h3 {
    margin: 0 0 4px;
    font-size: 22px;
    font-weight: 700;
    letter-spacing: -0.02em;
    color: #1f1d1a;
  }
  ol {
    margin: 0;
    padding: 0;
    list-style: none;
  }
  li + li { border-top: 1px solid rgba(31, 29, 26, 0.1); }
  a {
    display: grid;
    grid-template-columns: 56px minmax(0, 1fr) auto;
    align-items: center;
    gap: 16px;
    padding: 12px 0;
    color: inherit;
    text-decoration: none;
  }
  a:focus-visible { outline: 2px solid #ff8a3d; outline-offset: 2px; border-radius: var(--radius-md); }
  .num {
    color: #1f1d1a;
    font-size: 30px;
    font-weight: 300;
    line-height: 1;
    letter-spacing: -0.03em;
    font-variant-numeric: tabular-nums;
  }
  .body { display: grid; gap: 4px; min-width: 0; }
  .n { font-size: 17px; font-weight: 700; color: #1f1d1a; word-break: keep-all; }
  .t { font-size: 15px; color: #55555a; line-height: 1.5; word-break: keep-all; }
  .tags { display: flex; gap: 10px; color: #383532; font-size: 14px; font-weight: 500; white-space: nowrap; }
  .closing {
    margin: 14px 0 0;
    color: #2b2925;
    font-size: 17px;
    line-height: 1.85;
    word-break: keep-all;
  }
  @media (max-width: 640px) {
    a { grid-template-columns: 40px minmax(0, 1fr); gap: 12px; }
    .num { font-size: 24px; }
    .tags { display: none; }
  }
`;
