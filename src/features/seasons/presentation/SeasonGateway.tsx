'use client';

import { useTranslations as usePageText } from 'next-intl';
import { Link, useRouter } from '@/i18n/navigation';
import { type CSSProperties, type MouseEvent, useEffect, useMemo } from 'react';
import Image from 'next/image';

import { HugeiconsIcon } from '@hugeicons/react';
import { ArrowRight01Icon } from '@hugeicons/core-free-icons';
import { getSeasonParticles } from '@/features/hanok-year/presentation/seasonParticles';
import type { SeasonId } from '../domain/seasons';
import { SEASON_ONI } from './seasonOni';
import styles from './SeasonGateway.module.css';

const PARTICLE_MONTH: Record<SeasonId, number> = { spring: 4, summer: 7, autumn: 10, winter: 1 };

export interface SeasonGatewayData {
  id: SeasonId;
  name: string;
  image: string;
}

export default function SeasonGateway({ season }: { season: SeasonGatewayData }) {
  const txt = usePageText('visit');
  const router = useRouter();

  useEffect(() => {
    router.prefetch('/seasons');
  }, [router]);

  const particles = useMemo(
    () => getSeasonParticles(PARTICLE_MONTH[season.id], season.id === 'summer' ? 24 : 34),
    [season.id],
  );

  const handleNavigate = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();

    try {
      sessionStorage.setItem('onmaru-season-entry', String(Date.now()));
    } catch {
      // ignore storage quota / sandbox restrictions
    }

    router.push('/seasons');
  };

  return (
    <section id="hanok-seasons" className={styles.gateway} data-season={season.id} aria-labelledby="hanok-seasons-title">
      <div className={styles.atmosphere} aria-hidden="true">
        {particles.map((particle, index) => (
          <i key={index} style={{ '--left': particle.left, '--top': particle.top, '--size': particle.size, '--duration': particle.duration, '--delay': particle.delay, '--drift': particle.drift, '--opacity': particle.opacity } as CSSProperties} />
        ))}
      </div>
      <div className={styles.copy}>
        <div className={styles.fourSeasonsOniRow} aria-hidden="true">
          {(['spring', 'summer', 'autumn', 'winter'] as const).map((seasonKey) => {
            const oni = SEASON_ONI[seasonKey];
            const isCurrent = seasonKey === season.id;
            return (
              <div key={seasonKey} className={styles.seasonOniItem} data-current={isCurrent}>
                <Image
                  src={oni.src}
                  alt={oni.alt}
                  width={64}
                  height={64}
                  className={styles.fourSeasonsOniImage}
                  priority
                />
                <span className={styles.seasonOniLabel}>
                  {txt(seasonKey)}
                </span>
              </div>
            );
          })}
        </div>
        <h2 id="hanok-seasons-title" className={styles.heroTitle}>{txt('seasons')}</h2>
        <p className={styles.lead}>{txt('lead')}</p>
        <p className={styles.description}>{txt('walk')}</p>
        <Link
          href="/seasons"
          prefetch={true}
          onClick={handleNavigate}
          className={styles.enterButton}
        >
          {txt('visit')} <HugeiconsIcon icon={ArrowRight01Icon} size={19} strokeWidth={2} aria-hidden="true" />
        </Link>
      </div>

      <Link
        href="/seasons"
        prefetch={true}
        onClick={handleNavigate}
        className={styles.visualLink}
        aria-label={txt('seasonAlt',{season:txt(season.id)})}
        tabIndex={-1}
      >
        <div className={styles.visual}>
          <div className={styles.photo}>
            <Image
              src={season.image}
              alt={txt('seasonAlt',{season:txt(season.id)})}
              fill
              unoptimized
              priority
              sizes="(max-width: 760px) 100vw, 63vw"
              className={styles.heroImage}
            />
          </div>
          <div className={styles.shadeOverlay} />
          <span className={styles.mark} aria-hidden="true">{txt(season.id)}</span>
        </div>
      </Link>
    </section>
  );
}

