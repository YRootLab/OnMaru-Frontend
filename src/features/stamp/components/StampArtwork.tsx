'use client';

import Image from 'next/image';
import { useState, type ReactNode } from 'react';
import type { StampDef } from '../domain/models';
import { getStampArtwork, safeStampColor } from '../presentation/stampArtwork';

export function StampArtwork({ stamp, color = true, size, fallback }: {
  stamp: StampDef;
  color?: boolean;
  size: number;
  fallback?: ReactNode;
}) {
  const src = getStampArtwork(stamp.id, color);
  const [failed, setFailed] = useState<string | null>(null);
  if (!src || src === failed) return fallback ?? <span style={{ color: safeStampColor(stamp.color) }}>{stamp.sealText}</span>;
  return <Image src={src} alt="" unoptimized width={size} height={size}
    style={{ objectFit: 'contain', maxWidth: '100%', maxHeight: '100%' }} onError={() => setFailed(src)} />;
}
