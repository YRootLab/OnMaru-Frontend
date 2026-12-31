import styled from "@emotion/styled";
import { motion } from "framer-motion";

export const EditorialLabel = styled.strong`
  display: block;
  margin-bottom: 10px;
  color: #232120;
  [data-theme="dark"] & { color: #fff; }
  font-size: 14px;
  font-weight: 700;
  letter-spacing: -0.01em;
`;

export const EditorialLead = styled(motion.p)`
  margin: 0;
  color: #1f1d1a;
  font-size: 21px;
  font-weight: 700;
  line-height: 1.6;
  letter-spacing: -0.02em;
  word-break: keep-all;
  [data-theme="dark"] & { color: var(--color-text-primary); }
  @media (max-width: 760px) { font-size: 18px; }
`;

export const EditorialText = styled(motion.p)`
  margin: 0;
  color: #2b2925;
  font-size: 17px;
  line-height: 1.85;
  word-break: keep-all;
  [data-theme="dark"] & { color: rgba(240, 236, 228, 0.86); }
  @media (max-width: 760px) { font-size: 16px; }
`;

export const Deep = styled.section<{ $split: boolean }>`
  grid-column: 1 / -1;
  display: grid;
  grid-template-columns: ${({ $split }) => ($split ? "minmax(0, 1.55fr) minmax(280px, 1fr)" : "minmax(0, 1fr)")};
  gap: 24px;
  & > aside:only-child {
    grid-template-columns: repeat(auto-fit, minmax(min(260px, 100%), 1fr));
    position: static;
  }
  align-items: start;
  padding-top: 20px;
  border-top: 1px solid rgba(31, 29, 26, 0.08);
  @media (max-width: 960px) {
    grid-template-columns: minmax(0, 1fr);
    gap: 24px;
  }
`;

export const DeepMain = styled.div`
  display: grid;
  gap: 18px;
  max-width: 68ch;
  min-width: 0;
`;

export const DeepAside = styled(motion.aside)`
  display: grid;
  gap: 14px;
  min-width: 0;
  position: sticky;
  top: 96px;
  @media (max-width: 960px) { position: static; }
`;

export const VisitGuide = styled.section`
  min-width: 0;
  padding: 2px 20px;
  border: 1px solid rgba(90,65,43,.14);
  border-radius: 14px;
  overflow-wrap: anywhere;
  & > div { padding: 18px 0; }
  & > div + div { border-top: 1px solid rgba(90,65,43,.12); }
  [data-theme="dark"] &,
  [data-theme="dark"] & > div + div { border-color: rgba(255,255,255,.16); }
`;

export const WhyBlock = styled.div`
  display: grid;
  gap: 6px;
  margin-top: 6px;
  min-width: 0;
  max-width: 72ch;
`;

export const ExperienceList = styled.ul`
  display: grid;
  gap: 10px;
  margin: 0;
  padding: 0;
  list-style: none;
  li {
    position: relative;
    padding-left: 16px;
    color: #2b2925;
    font-size: 15px;
    line-height: 1.65;
    word-break: keep-all;
  }
  li::before { content: ""; position: absolute; left: 0; top: 0.65em; width: 5px; height: 5px; border-radius: 50%; background: #ff8a3d; }
`;

export const TasteTitle = styled.p`
  margin: 0;
  font-size: 20px;
  line-height: 1.45;
  color: #bc4000;
  font-weight: 700;
  letter-spacing: -0.02em;
  word-break: keep-all;
  [data-theme="dark"] & {
    color: #ffb489;
  }
`;

export const VibeRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 10px;
  span {
    padding: 4px 11px;
    border-radius: var(--radius-full);
    background: #fff2eb;
    color: #a13900;
    font-size: 13px;
  }
  [data-theme="dark"] & span {
    background: rgba(255, 255, 255, 0.07);
    color: rgba(240, 236, 228, 0.85);
  }
`;

export const Note = styled.div`
  p[data-highlight] + p { margin-top: 8px; }
  p[data-highlight] { font-weight: 500; line-height: 1.75; }
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 16px;
  min-width: 0;
  max-width: 100%;
  padding: 16px 0 0;
  border-top: 1px solid #e9e2da;
  & > div {
    min-width: 0;
  }
  strong {
    display: block;
    margin-bottom: 8px;
    font-size: 14px;
    color: #55555a;
  }
  p {
    margin: 0;
    font-size: 16px;
    line-height: 1.6;
    color: #2b2925;
    word-break: keep-all;
  }
  [data-theme="dark"] & {
    background: rgba(255, 255, 255, 0.05);
    strong,
    p {
      color: rgba(240, 236, 228, 0.9);
    }
  }
`;

export const Reviews = styled.div`
  display: grid;
  gap: 8px;
  strong {
    font-size: 14px;
    color: #1f1d1a;
  }
  a {
    display: grid;
    gap: 2px;
    padding: 10px 12px;
    border: 1px solid rgba(31, 29, 26, 0.1);
    border-radius: var(--radius-md);
    color: inherit;
    text-decoration: none;
    transition: background-color 160ms ease;
  }
  a:hover {
    background: #faf7f2;
  }
  .t {
    font-size: 14px;
    font-weight: 500;
    color: #1f1d1a;
  }
  .s {
    font-size: 14px;
    color: #55555a;
    line-height: 1.5;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
  .m {
    font-size: 13px;
    color: #6b6b70;
  }
  [data-theme="dark"] & {
    strong,
    .t {
      color: var(--color-text-primary);
    }
    a {
      border-color: rgba(255, 255, 255, 0.12);
    }
  }
`;

export const Recommendation = styled.section`
  display: grid;
  gap: 12px;
  min-width: 0;
`;

export const Ink = styled(motion.mark)`
  padding: 0 2px;
  color: inherit;
  font-weight: 700;
  background: linear-gradient(transparent 68%, rgba(255, 154, 64, 0.24) 68%) no-repeat;
  text-decoration: none;
  box-decoration-break: clone;
  border-radius: var(--radius-xs);
`;
