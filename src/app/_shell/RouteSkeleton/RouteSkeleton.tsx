import { useTranslations } from 'next-intl';
import s from './RouteSkeleton.module.css';

type Props = { route?: string; layout?: 'gallery' | 'audio' | 'map' | 'chat' | 'book' };
export function RouteSkeleton({ route, layout = 'gallery' }: Props) {
  const t = useTranslations('routeLoading');
  const title = route ? t(route) : null;
  return (
    <div className={`${s.root} ${s[layout]}`} role="status" aria-label={t('page')} style={{width:'100%',minHeight:'100dvh'}} aria-busy="true">
      {layout === 'map' ? <><div className={s.mapSide}><i /><i /><i /><i /></div><div className={s.mapCanvas} /></> : <>
        <header>{title ? <h1>{title}</h1> : <i className={s.title} />}<i className={s.description} /></header>
        {layout === 'chat' ? <div className={s.chatFrame}><i /><i /><div /></div> : <>
          <div className={s.hero} />
          <div className={s.filters}>{[0, 1, 2, 3].map(i => <i key={i} />)}</div>
          <div className={s.grid}>{[0, 1, 2].map(i => <div key={i}><i className={s.photo} /><i /><i /></div>)}</div>
        </>}
      </>}
    </div>
  );
}
