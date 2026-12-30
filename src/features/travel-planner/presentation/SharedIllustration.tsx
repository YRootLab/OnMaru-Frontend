'use client';
import { useState } from 'react';
import Image from 'next/image';
import { getApiV1BaseUrl } from '@/lib/api/client';

export function SharedIllustration({
  theme,
  alt,
  className,
}: {
  theme: 'garden' | 'hanok' | 'gate' | 'market';
  alt: string;
  className?: string;
}) {
  const [failed, setFailed] = useState<string>();
  if (failed === theme)
    return (
      <span role="img" aria-label={alt} className={className}>
        삽화를 불러올 수 없어요.
      </span>
    );
  return (
    <Image
      unoptimized
      src={getApiV1BaseUrl() + '/planner/illustrations/v1/' + theme}
      width={724}
      height={543}
      alt={alt}
      className={className}
      onError={() => setFailed(theme)}
    />
  );
}
