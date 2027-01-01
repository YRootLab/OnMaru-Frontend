import { usePlannerLocale } from './locale';
import { useAuth } from '@/features/auth';
import { OniAvatar } from '@/features/profile/OniAvatar';
import type { Roster } from '@/features/planner';
import { memberTone } from '../application/memberTone';
import styles from './OnlineMembers.module.css';

export function OnlineMembers({
  roster,
  disabled,
  open,
}: {
  roster?: Roster;
  disabled: boolean;
  open: () => void;
}) {
  const ui = usePlannerLocale();
  const { user } = useAuth();
  const online = (roster?.members ?? [])
    .filter((member) => member.online)
    .sort((a, b) => Number(b.memberId === roster?.self) - Number(a.memberId === roster?.self));
  const names = online.map((m) => m.displayName).join(', ');
  return (
    <button
      data-over-map
      onClick={open}
      disabled={disabled}
      aria-label={ui.t("동행 관리")}
      title={names ? ui.t('접속 중 · ') + names : ui.t('동행 관리')}
      className={styles.group}
    >
      {online.length ? (
        <>
          {online.slice(0, 3).map(({ memberId, displayName, ...member }) => {
            const self = memberId === roster?.self;
            const profile = self && user?.characterId ? user : member;
            return (
              <span
                key={memberId}
                title={displayName}
                className={self ? styles.self : styles[memberTone(memberId)]}
              >
                {profile.characterId ? (
                  <OniAvatar characterId={profile.characterId} backgroundId={profile.backgroundId} />
                ) : self ? (
                  ui.t('나')
                ) : (
                  Array.from(displayName.trim())[0] ?? '동'
                )}
              </span>
            );
          })}
          {online.length > 3 && <span className={styles.more}>+{online.length - 3}</span>}
        </>
      ) : ui.t('동행 관리')}
    </button>
  );
}
