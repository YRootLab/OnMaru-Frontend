import type { Variants } from "framer-motion";

export const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];
export const ENTER_MS = 0.6;

export const chapterVariants: Variants = {
  hidden: { opacity: 0, y: 14 },
  // 순번만큼 늦추면 스크롤해 내려와도 아래 장소가 한참 비어 보인다. 화면 진입 즉시 짧게 나타난다.
  show: () => ({
    opacity: 1,
    y: 0,
    transition: { duration: Math.min(ENTER_MS, 0.45), ease: EASE_OUT },
  }),
};

export const figureVariants: Variants = {
  hidden: { opacity: 0, scale: 1.04 },
  show: { opacity: 1, scale: 1, transition: { duration: 0.8, ease: EASE_OUT } },
};

export const bodyVariants: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07, delayChildren: 0.12 } },
};

export const lineVariants: Variants = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE_OUT } },
};
