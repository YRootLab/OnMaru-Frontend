'use client';
import { usePlannerLocale } from './locale';
import { useState } from 'react';
import Image from 'next/image';
import { illustrationUrl, type IllustrationTheme } from '../illustrations';

export function SharedIllustration({
  theme,
  alt,
  className,
}: {
  theme: IllustrationTheme;
  alt: string;
  className?: string;
}) {
  const ui = usePlannerLocale();
  const [failed, setFailed] = useState<string>();
  if (failed === theme)
    return (
      <span role="img" aria-label={alt} className={className}>
        {ui.t("삽화를 불러올 수 없어요.")}
      </span>
    );
  return (
    <Image
      unoptimized
      src={illustrationUrl(theme)}
      width={724}
      height={543}
      alt={alt}
      className={className}
      onError={() => setFailed(theme)}
    />
  );
}
