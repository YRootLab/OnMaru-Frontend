import { Link } from '@/i18n/navigation';
import { useStampRewards, profileRewardSummary } from '@/features/stamp/public/activity';
import { getStampRewardArtwork } from '@/features/stamp/public/artwork';
import s from './VisitSummary.module.css';

export function VisitSummary({ accountId }: { accountId: string }) {
  const { enabled, progress, error, refresh } = useStampRewards(accountId);
  if (!enabled) return null;
  const summary = progress && profileRewardSummary(progress);
  return (
    <section className={s.section} aria-label="함께한 날과 다음 선물" aria-busy={!summary && !error}>
      <h2>함께한 날</h2>
      {summary ? <>
        <div className={s.days}>
          <p><strong>{summary.days}</strong><span>일</span></p>
          <span className={s.today}>{summary.today ? '오늘도 함께했어요' : '오늘의 첫걸음을 기다려요'}</span>
        </div>
        <Link href="/stamps" className={s.gift}>
          {summary.next && <img src={getStampRewardArtwork(summary.next.code) ?? ''} width={52} height={52} alt="" />}
          <div><span>{summary.name}</span><strong>{summary.detail}</strong></div>
          <span className={s.arrow} aria-hidden="true">↗</span>
        </Link>
        <progress aria-label="다음 선물까지의 진행도" value={summary.ratio} max={1} />
        <p className={s.caption}>로그인하고 찾아오면 하루 한 번 쌓여요.</p>
      </> : error ? <div className={s.error}>
        <p>함께한 날을 불러오지 못했어요.</p><button onClick={() => void refresh()}>다시 시도</button>
      </div> : <div className={s.skeleton} aria-hidden="true"><i /><i /><i /></div>}
    </section>
  );
}
