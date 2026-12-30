import { livelyModalSpring, livelyBottomSheetSpring, modalOverlayTransition } from '@/shared/motion/modalMotion';

export const overlayMotion = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
  transition: modalOverlayTransition,
};

export function modalCardMotion(isMobile: boolean) {
  return isMobile ? {
    initial: { y: '100%', opacity: 1 },
    animate: { y: 0, opacity: 1 },
    exit: { y: '100%', opacity: 1 },
    transition: livelyBottomSheetSpring,
  } : {
    initial: { scale: 0.93, opacity: 0, y: 16 },
    animate: { scale: 1, opacity: 1, y: 0 },
    exit: { scale: 0.95, opacity: 0, y: 12 },
    transition: livelyModalSpring,
  };
}
