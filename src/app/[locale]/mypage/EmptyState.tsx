import Image from 'next/image';
import styled from '@emotion/styled';
import type { OnmaruTheme } from '@/design-system/tokens';
import { Link } from '@/i18n/navigation';

export function EmptyState({ text, linkHref, linkText, theme }: { text: string; linkHref: string; linkText: string; theme: OnmaruTheme }) {
  const c = theme.colors;
  return (
    <div style={{ padding: '16px 22px', color: c.text.primary, display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', columnGap: '16px', lineHeight: 1.7 }}>
      <p style={{ margin: 0, fontSize: '14px', color: c.text.muted }}>{text}</p>
      <Explore href={linkHref}>
        {linkText} →
      </Explore>
    </div>
  );
}

export function CollectionStart({ theme }: { theme: OnmaruTheme }) {
  const c = theme.colors;
  return (
    <section style={{ color: c.text.primary, borderBlock: '1px solid #8883', paddingBlock: '28px', display: 'flex', alignItems: 'center', gap: '20px', justifyContent: 'space-between' }}>
      <div>
        <h2 style={{ margin: 0, fontSize: '20px', lineHeight: 1.45, wordBreak: 'keep-all' }}>다음 여행에 꺼내 볼 장소와 소리</h2>
        <p style={{ fontSize: '14px', color: c.text.muted, lineHeight: 1.7, margin: '8px 0 14px', wordBreak: 'keep-all' }}>
          지도에서 저장한 장소와 하트를 누른 해설이 여기에 모여요.
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', columnGap: '24px' }}>
          <Explore href="/map">지도에서 찾기 ↗</Explore>
          <Explore href="/sorimaru">소리마루 듣기 ↗</Explore>
        </div>
      </div>
      <Image src="/images/journey/oni-listen_no_bg.webp" alt="" width={127} height={190} loading="eager"
        style={{ width: 'clamp(64px, 12vw, 96px)', height: 'auto', flexShrink: 0 }} />
    </section>
  );
}

const Explore = styled(Link)`
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  color: inherit;
  font-size: 14px;
  font-weight: 650;
  text-decoration: underline;
  text-underline-offset: 5px;
  text-decoration-color: #ff8a3d;
  &:hover { text-decoration-thickness: 2px; }
`;
