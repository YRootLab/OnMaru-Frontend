import type { Roster } from '@/features/planner/application/presence';
import styles from './OnlineMembers.module.css';

function color(id: string) {
  let hash = 0;
  for (const char of id) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return hash % 2 ? styles.purple : styles.blue;
}

export function OnlineMembers({
  roster,
  disabled,
  open,
}: {
  roster?: Roster;
  disabled: boolean;
  open: () => void;
}) {
  const online = (roster?.members ?? [])
    .filter((member) => member.online)
    .sort((a, b) => Number(b.memberId === roster?.self) - Number(a.memberId === roster?.self));
  const names = online.map((m) => m.displayName).join(', ');
  return (
    <button
      onClick={open}
      disabled={disabled}
      aria-label="동행 관리"
      title={names ? '접속 중 · ' + names : '동행 관리'}
      className={styles.group}
    >
      {online.length ? (
        <>
          {online.slice(0, 3).map(({ memberId, displayName }) => {
            const self = memberId === roster?.self;
            return (
              <span
                key={memberId}
                title={displayName}
                className={self ? styles.self : color(memberId)}
              >
                {self ? '나' : Array.from(displayName.trim())[0] ?? '동'}
              </span>
            );
          })}
          {online.length > 3 && <span className={styles.more}>+{online.length - 3}</span>}
        </>
      ) : '동행 관리'}
    </button>
  );
}
