import type { OnmaruTheme } from '@/design-system/tokens';
import { Link } from '@/i18n/navigation';

export function EmptyState({ text, linkHref, linkText, theme }: { text: string; linkHref: string; linkText: string; theme: OnmaruTheme }) {
  const c = theme.colors;
  return (
    <div style={{ padding: '36px 24px', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: '10px' }}>
      <p style={{ margin: 0, fontSize: '14px', color: c.text.muted }}>{text}</p>
      <Link href={linkHref} style={{ fontSize: '13px', fontWeight: 700, color: c.action.primary, textDecoration: 'none' }}>
        {linkText} →
      </Link>
    </div>
  );
}
