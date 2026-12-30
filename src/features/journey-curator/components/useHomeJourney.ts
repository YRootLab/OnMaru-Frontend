import { useTransition } from 'react';
import { useAuth } from '@/features/auth';
import { useRouter } from '@/i18n/navigation';

export function useHomeJourney() {
  const router = useRouter();
  const { isLoggedIn, isLoading } = useAuth();
  const [isNavigating, navigate] = useTransition();

  function openJourney(value: string) {
    const text = value.trim();
    if (!text || isLoading || isNavigating) return;
    if (!isLoggedIn) {
      try {
        sessionStorage.setItem('journey:home-draft', JSON.stringify({ text, expires: Date.now() + 600000 }));
      } catch { /* 저장소를 사용할 수 없어도 로그인 화면으로 이동한다. */ }
    }
    navigate(() => router.push(isLoggedIn ? `/journey?query=${encodeURIComponent(text)}` : '/journey'));
  }
  return { openJourney, isNavigating, isAuthLoading: isLoading };
}
