import styled from '@emotion/styled';
import { Link } from '@/i18n/navigation';
import { HugeiconsIcon } from '@hugeicons/react';
import { ChevronRightIcon } from '@hugeicons/core-free-icons';

type Entry = {
  id: string;
  title: string;
  detail?: string;
  photo?: string | null;
  href?: string;
  open?: () => void;
};

export type Collection = {
  title: string;
  entries: Entry[];
  open: () => void;
};

const Board = styled.div`
  columns: 2 286px;
  column-gap: 18px;
  color: var(--color-text-primary);
  section {
    break-inside: avoid;
    border: 1px solid var(--color-border-subtle, #8883);
    border-radius: 14px;
    padding: 0 18px 8px;
    margin: 0 0 18px;
    background: #fcfcfb;
    [data-theme="dark"] & { background: var(--color-bg-surface); }
  }
  section:only-child { column-span: all; }
  h2 { margin: 0; }
  button, a {
    display: block; width: 100%; background: none; color: inherit; text-align: left;
    font: inherit; border: 0; padding: 0; cursor: pointer; text-decoration: none;
  }
  h2 button { display: flex; align-items: center; gap: 8px; min-height: 56px; font-size: 16px; font-weight: 750; }
  h2 span { font-size: 13px; color: var(--color-text-secondary); font-weight: 500; }
  svg { margin-left: auto; }
  section > a + a, section > button + button { border-top: 1px solid #8882; }
  img { width: 100%; aspect-ratio: 1.98; max-height: 225px; object-fit: cover; border-radius: 12px; }
  strong, small { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  strong { font-size: 15px; font-weight: 600; line-height: 1.55; }
  small { font-size: 13px; color: var(--color-text-secondary); margin-top: 3px; }
  .entry { padding: 12px 0; }
  button:hover strong, a:hover strong, h2 button:hover { text-decoration: underline; text-underline-offset: 4px; text-decoration-color: #ff8a3d; }
`;

export function CollectionGrid({ groups }: { groups: Collection[] }) {
  return <Board>
    {groups.filter(group => group.entries.length).map(group => (
      <section key={group.title}>
        <h2><button type="button" aria-label={group.title + ' 전체 보기'} onClick={group.open}>
          {group.title}<span>{group.entries.length}</span>
          <HugeiconsIcon icon={ChevronRightIcon} size={17} />
        </button></h2>
        {group.entries.slice(0, 3).map((entry, index) => {
          const body = <>
            {index === 0 && entry.photo && (
              <img src={entry.photo.replace("http://tong.visitkorea.or.kr/", "https://tong.visitkorea.or.kr/")} alt="" loading="lazy" onError={event => { event.currentTarget.hidden = true; }} />
            )}
            <div className="entry"><strong>{entry.title}</strong>{entry.detail && <small>{entry.detail}</small>}</div>
          </>;
          return entry.href
            ? <Link key={entry.id} href={entry.href}>{body}</Link>
            : <button key={entry.id} type="button" onClick={entry.open ?? group.open}>{body}</button>;
        })}
      </section>
    ))}
  </Board>;
}
