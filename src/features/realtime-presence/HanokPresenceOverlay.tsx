'use client';

import dynamic from 'next/dynamic';
import { useMemo } from 'react';
import { createConfiguredPresenceTransport } from './infrastructure/presenceTransportFactory';

const PresenceDevCore = dynamic(() => import('./presentation/components/PresenceDevCore'), { ssr: false });

interface HanokPresenceOverlayProps {
  roomId: string;
}

// Disabled rooms never mount the canvas or subscribe to a transport.
export function HanokPresenceOverlay({ roomId }: HanokPresenceOverlayProps) {
  const transport = useMemo(() => createConfiguredPresenceTransport(), []);
  if (!transport) return null;
  return <PresenceDevCore roomId={roomId} transport={transport} />;
}
