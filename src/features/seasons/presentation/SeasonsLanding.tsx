import type { SeasonScene } from '../application/buildSeasonsGuide';
import type { SeasonId } from '../domain/seasons';
import SeasonScrollGuide from './SeasonScrollGuide';
import styles from './SeasonsLanding.module.css';

export default function SeasonsLanding({ scenes, currentId }: { scenes: SeasonScene[]; currentId: SeasonId }) {
  return (
    <main className={styles.page}>
      <SeasonScrollGuide scenes={scenes} currentId={currentId} />
    </main>
  );
}
