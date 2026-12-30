'use client';

import {useEffect, useState, type ReactNode} from 'react';
import {apiRequest} from '@/lib/api/client';

export default function PreviewLayout({children}: {children:ReactNode}) {
  const [allowed,setAllowed] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    apiRequest<{state:string}>('/atelier/session', {auth:false,retry:false,cache:'no-store',signal:controller.signal})
      .then(session => {
        if (session.state !== 'qa') throw Error();
        setAllowed(true);
      }).catch(() => {if (!controller.signal.aborted) window.location.replace('/dalbit-7c42ab19');});
    return () => controller.abort();
  }, []);
  return allowed ? children : null;
}
