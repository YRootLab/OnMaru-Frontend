'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import styled from '@emotion/styled';
import { Link, usePathname } from '@/i18n/navigation';
import { fontFamily, typographyRole, meok, surface } from '@/design-system/tokens';
import PolicyModal, { type PolicyTabKey } from './PolicyModal';

const FooterWrapper = styled.footer`
  width: 100%;
  box-sizing: border-box;
  font-family: 'Spoqa Han Sans Neo', -apple-system, BlinkMacSystemFont, system-ui, sans-serif;
  padding: clamp(28px, 3vw, 40px) clamp(20px, 3.5vw, 48px) 20px;
  background: linear-gradient(180deg, #faf9f8 0%, #f3f1ee 100%);
  color: ${meok[600]};
  border-top: 1px solid rgba(0, 0, 0, 0.06);

  /* 모바일 하단 탭바(bottom 12px + 높이 58px)가 푸터를 가리지 않도록 여백 확보 */
  @media (max-width: 767px) {
    padding-bottom: calc(88px + env(safe-area-inset-bottom));
  }

  [data-theme='dark'] & {
    background: linear-gradient(180deg, ${surface.dark.app} 0%, #070e18 100%);
    color: rgba(255, 255, 255, 0.65);
    border-top-color: rgba(255, 255, 255, 0.07);
  }
`;

const Inner = styled.div`
  max-width: 1140px;
  margin: 0 auto;
`;

const Top = styled.div`
  display: grid;
  grid-template-columns: 1fr auto auto 180px;
  column-gap: clamp(24px, 5vw, 72px);
  align-items: start;
  border-bottom: 1px solid rgba(0, 0, 0, 0.1);

  [data-theme='dark'] & {
    border-bottom-color: rgba(255, 255, 255, 0.12);
  }

  @media (max-width: 767px) {
    grid-template-columns: 1fr 1fr 110px;
    column-gap: 16px;
  }
`;

const Brand = styled.div`
  padding-bottom: 24px;

  strong {
    display: block;
    font-family: ${fontFamily.dohyun};
    font-size: 26px;
    font-weight: normal;
    line-height: 1.2;
    color: ${meok[900]};
  }

  p {
    margin: 6px 0 0;
    font-size: ${typographyRole.bodySm.fontSize};
    word-break: keep-all;
  }

  [data-theme='dark'] & strong {
    color: #ffffff;
  }

  @media (max-width: 767px) {
    grid-column: 1 / -1;
  }
`;

const LinkGroup = styled.nav`
  display: flex;
  flex-direction: column;
  padding-bottom: 20px;
  font-size: ${typographyRole.label.fontSize};

  b {
    margin-bottom: 4px;
    color: ${meok[900]};
  }

  a {
    padding: 5px 0;
    color: inherit;
    text-decoration: none;
  }

  a:hover {
    text-decoration: underline;
  }

  [data-theme='dark'] & b {
    color: #ffffff;
  }
`;

/* 구분선 위에 앉은 것처럼 보이도록 아래에 맞춘다. */
const Oni = styled.picture`
  align-self: end;
  line-height: 0;

  img {
    width: 100%;
    height: auto;
    transform-origin: bottom;
    transition: transform 0.3s ease;
  }

  @media (prefers-reduced-motion: no-preference) {
    ${FooterWrapper}:hover & img {
      transform: scale(1.04);
    }
  }
`;

const Bottom = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 16px;
  padding-top: 12px;
  font-size: ${typographyRole.caption.fontSize};

  p {
    flex-basis: 100%;
    margin: 0;
    word-break: keep-all;
  }

  span {
    margin-left: auto;
  }

  @media (max-width: 767px) {
    span {
      flex-basis: 100%;
      margin-left: 0;
    }
  }
`;

const PolicyButton = styled.button<{ $bold?: boolean }>`
  background: none;
  border: none;
  padding: 6px 0;
  font: inherit;
  font-weight: ${({ $bold }) => ($bold ? 700 : 500)};
  color: inherit;
  cursor: pointer;

  &:hover {
    text-decoration: underline;
  }
`;

const policies: PolicyTabKey[] = ['privacy', 'terms', 'publicData', 'openSource'];

export default function Footer() {
  const pathname = usePathname();
  const t = useTranslations('footer');
  const nav = useTranslations('nav');
  const [activePolicyTab, setActivePolicyTab] = useState<PolicyTabKey | null>(null);

  if (pathname.startsWith('/map') || pathname.startsWith('/dalbit-7c42ab19/manage') || pathname === '/planner' || pathname === '/stamps' || pathname.startsWith('/stamps/')) {
    return null;
  }

  return (
    <>
      <FooterWrapper aria-label={t('ariaLabel')}>
        <Inner>
          <Top>
            <Brand>
              <strong>{t('brand')}</strong>
              <p>{t('watermark')}</p>
            </Brand>
            <LinkGroup aria-label={t('explore')}>
              <b>{t('explore')}</b>
              <Link href="/map">{nav('map')}</Link>
              <Link href="/hanok">{nav('hanok')}</Link>
              <Link href="/sorimaru">{nav('sorimaru')}</Link>
              <Link href="/discover">{nav('discover')}</Link>
            </LinkGroup>
            <LinkGroup aria-label={t('myTrips')}>
              <b>{t('myTrips')}</b>
              <Link href="/planner">{t('planner')}</Link>
              <Link href="/stamps">{t('stamps')}</Link>
              <Link href="/mypage">{t('activity')}</Link>
            </LinkGroup>
            <Oni>
              <source
                media="(prefers-reduced-motion: reduce)"
                srcSet="/images/character/oni_footer_still.webp"
              />
              <img
                src="/images/character/oni_footer.webp"
                width={360}
                height={280}
                loading="lazy"
                alt={t('mascotAlt')}
              />
            </Oni>
          </Top>
          <Bottom>
            {policies.map((key) => (
              <PolicyButton
                key={key}
                type="button"
                $bold={key === 'privacy'}
                onClick={() => setActivePolicyTab(key)}
              >
                {t(key)}
              </PolicyButton>
            ))}
            <span>{t('copyright')}</span>
            <p>{t('businessInfo')}</p>
          </Bottom>
        </Inner>
      </FooterWrapper>

      {activePolicyTab && (
        <PolicyModal initialTab={activePolicyTab} onClose={() => setActivePolicyTab(null)} />
      )}
    </>
  );
}
