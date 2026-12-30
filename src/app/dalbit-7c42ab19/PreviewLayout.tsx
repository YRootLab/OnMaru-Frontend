'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { readSession } from './atelierSession';

function usePreviewAccess() {
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const redirect = () => {
      if (!controller.signal.aborted) window.location.replace('/dalbit-7c42ab19');
    };
    readSession(controller.signal).then(session => {
      if (controller.signal.aborted) return;
      if (session.state === 'qa') setAllowed(true);
      else redirect();
    }).catch(redirect);
    return () => controller.abort();
  }, []);

  return allowed;
}

export default function PreviewLayout({ children }: { children: ReactNode }) {
  return usePreviewAccess() ? children : null;
}
