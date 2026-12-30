import { useEffect, useState } from 'react';

export function usePlayerVisibility(audioUrl: string | undefined, isExpanded: boolean) {
  const [isVisible, setIsVisible] = useState(false);
  useEffect(() => {
    const updateVisibility = () => {
      const hasValidAudio = Boolean(audioUrl);
      setIsVisible(hasValidAudio);
    };
    updateVisibility();
    window.addEventListener('scroll', updateVisibility, { passive: true });
    window.addEventListener('resize', updateVisibility);
    return () => {
      window.removeEventListener('scroll', updateVisibility);
      window.removeEventListener('resize', updateVisibility);
    };
  }, [audioUrl]);



  useEffect(() => {
    if (!isExpanded) return;
    const prevBodyOverflow = document.body.style.overflow;
    const prevRootOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    document.body.dataset.sorimaruPlayerOpen = 'true';

    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevRootOverflow;
      delete document.body.dataset.sorimaruPlayerOpen;
    };
  }, [isExpanded]);

  return isVisible;
}
