import { usePlannerLocale } from './locale';
import Link from 'next/link';
import Image from 'next/image';
import { useState, useEffect } from 'react';
import { diaries } from '../diary';
import { monthlyLimit, type Chapter } from '../domain/diary';
import { label, type Plan } from '../domain/plan';
import { ReviewDialog } from './ReviewDialog';
import { SharedIllustration } from './SharedIllustration';
import { exportApi, type ExportRef, type Journey, type Job, type DiaryPage } from '../exports';
import { useDiaryJob, useResource } from '../exports/presentation/useExports';
import d from './Diary.module.css';

function load(id: string) {
  try {
    return diaries.open(id);
  } catch {
    return null;
  }
}
type Props = { plan: Plan; close: () => void };
export function Diary(props: Props) {
  return <Journal key={props.plan.id} {...props} />;
}

function Journal({ plan, close }: Props) {
  const ui = usePlannerLocale();
  const [journal, setJournal] = useState(() => load(plan.id));
  const [confirm, setConfirm] = useState(!journal?.pages.length);
  const [failed, setFailed] = useState(false);
  const [version, setVersion] = useState(0);
  function generate() {
    try {
      const result = diaries.generate(plan);
      if (!result) {
        setJournal(load(plan.id));
        return;
      }
      setJournal(result);
      setFailed(false);
      setVersion((v) => v + 1);
      setConfirm(false);
    } catch {
      setFailed(true);
    }
  }
  if (!journal)
    return (
      <Message
        close={close}
        error={ui.t("일기를 열지 못했어요. 브라우저 저장 공간을 확인해 주세요.")}
        retry={() => {
          const saved = load(plan.id);
          setJournal(saved);
          setConfirm(!saved?.pages.length);
        }}
      />
    );
  return (
    <>
      {!!journal.pages.length && (
        <Reader
          key={version}
          plan={plan}
          close={close}
          pages={journal.pages}
          recreate={() => {
            setJournal(load(plan.id) ?? journal);
            setConfirm(true);
          }}
        />
      )}
      {confirm && (
        <Confirmation
          local
          existing={!!journal.pages.length}
          remaining={journal.remaining}
          empty={!plan.stops.length}
          close={() => {
            setFailed(false);
            if (journal.pages.length) setConfirm(false);
            else close();
          }}
          generate={generate}
          error={failed ? ui.t('일기를 저장하지 못했어요. 브라우저 저장 공간을 확인해 주세요.') : ''}
        />
      )}
    </>
  );
}
function Message({ close, error, retry }: { close: () => void; error?: string; retry: () => void }) {
  const ui = usePlannerLocale();
  return (
    <ReviewDialog className={d.confirm} title={ui.t("온이의 여행 일기")} close={close}>
      <h2>{ui.t("온이의 여행 일기")}</h2>
      {error ? <p role="alert">{error}</p> : <p role="status">{ui.t("여행 일기를 만들고 있어요.")}</p>}
      <footer>
        <button onClick={close}>{ui.t("내 여행")}</button>
        {error && <button onClick={retry}>{ui.t("다시 시도")}</button>}
      </footer>
    </ReviewDialog>
  );
}
export function AccountDiary({
  plan,
  close,
  entry,
  remaining,
}: Props & { entry: ExportRef & Partial<Journey>; remaining: number | null }) {
  const ui = usePlannerLocale();
  const flow = useDiaryJob(exportApi, entry, entry.diary?.jobId);
  const [confirm, setConfirm] = useState(!entry.diary);
  const success = flow.job?.state === 'SUCCEEDED' ? flow.job : flow.previous;
  const failed = flow.job?.state === 'FAILED' || flow.job?.state === 'EXPIRED';
  const quota = flow.job?.remaining ?? remaining;
  function cancel() {
    if (success) {
      flow.restore();
      setConfirm(false);
    } else close();
  }
  return (
    <>
      {success?.result && (
        <Reader
          key={success.jobId}
          plan={plan}
          close={close}
          job={success}
          pages={success.result.map((p) => ({ date: '', title: p.title, paragraphs: p.body.split(/\n\n/) }))}
          recreate={() => setConfirm(true)}
        />
      )}
      {flow.pending ? (
        <Message close={close} retry={flow.retry} />
      ) : confirm || failed ? (
        <Confirmation
          existing={!!success}
          close={cancel}
          remaining={quota}
          empty={!plan.stops.length}
          error={flow.error ?? (failed ? ui.t('일기를 완성하지 못했어요. 다시 만들 수 있어요.') : '')}
          generate={async () => {
            await flow.request();
            setConfirm(false);
          }}
        />
      ) : (
        flow.error && <Message close={cancel} error={flow.error} retry={flow.retry} />
      )}
    </>
  );
}
type ConfirmProps = {
  local?: boolean;
  existing: boolean;
  remaining: number | null;
  empty: boolean;
  close: () => void;
  generate: () => void;
  error: string;
};
function Confirmation({ local, existing, remaining, empty, close, generate, error }: ConfirmProps) {
  const ui = usePlannerLocale();
  const limit = remaining === 0;
  const title = limit ? ui.t('이번 달 3회를 다 썼어요') : ui.t('여행 일기를 만들까요?');
  return (
    <ReviewDialog className={limit ? d.limit : d.confirm} title={title} close={close}>
      <header>
        <h2>{title}</h2>
        <button aria-label={ui.t("닫기")} onClick={close}>
          ×
        </button>
      </header>
      {limit ? (
        <>
          <p role="status">{ui.t("다음 달 1일부터 다시 만들 수 있어요.")}</p>
          <p>{ui.t("이미 만든 일기는 무료로 다시 볼 수 있어요.")}</p>
        </>
      ) : (
        <>
          <strong>
            {remaining === null
              ? ui.t('이번 달 잔여 횟수 확인 불가')
              : ui.t('이번 달 ') + remaining + ui.t('회 남음　/　월 ') + monthlyLimit + ui.t('회')}
          </strong>
          {empty ? (
            <p role="status">{ui.t("방문할 장소를 먼저 추가해 주세요.")}</p>
          ) : (
            <>
              <p>{local ? ui.t('저장한 일정으로 최대 네 장면을 만들어요.') : ui.t('여행 전체를 네 장면에 담아요.')}</p>
              <small>
                {ui.t("여행 전체 생성에 1회 사용해요. 다시 읽기는 무료예요.")}{local && ' 이 브라우저에만 저장돼요.'}
              </small>
            </>
          )}
        </>
      )}
      {error && <p role="alert">{error}</p>}
      <footer>
        <button onClick={close}>{existing ? ui.t('기존 일기 읽기') : limit ? ui.t('알겠어요') : ui.t('취소')}</button>
        {!limit && !empty && <button onClick={generate}>{error ? ui.t('다시 시도') : ui.t('1회 사용해 만들기')}</button>}
      </footer>
    </ReviewDialog>
  );
}
export function Artwork({ jobId, page, art }: { jobId: string; page: number; art: DiaryPage }) {
  const query = useResource(jobId + ':' + page, (signal) =>
    exportApi.getDiaryArt(jobId, page + 1, art, signal),
  );
  const [src, set] = useState('');
  const [failed, fail] = useState(false);
  useEffect(() => {
    if (!query.data) return;
    const url = URL.createObjectURL(query.data);
    set(url);
    return () => URL.revokeObjectURL(url);
  }, [query.data]);
  if (query.error || failed)
    return (
      <SharedIllustration
        theme={(['hanok', 'market', 'gate', 'garden'] as const)[page % 4]}
        alt=""
        className={d.art}
      />
    );
  return src ? (
    <Image
      unoptimized
      className={d.art}
      src={src}
      alt={art.alt ?? ''}
      width={720}
      height={540}
      onError={() => fail(true)}
    />
  ) : (
    <div className={d.art} aria-busy="true" />
  );
}
function Reader({
  plan,
  close,
  pages,
  recreate,
  job,
}: Props & { pages: Chapter[]; recreate: () => void; job?: Job }) {
  const ui = usePlannerLocale();
  const [page, setPage] = useState(0);
  const [contents, show] = useState(false);
  const current = pages[page],
    last = page === pages.length - 1;
  const dates = ui.label(plan.start, 0) + ' – ' + ui.label(plan.start, plan.days - 1);
  const description = job
    ? ui.t('저장한 일정을 바탕으로 온이가 쓴 AI 상상 일기예요.')
    : ui.t('이 브라우저에 저장한 일정과 메모로 만든 여행 일기예요.');
  const title = job ? ui.t('온이의 상상 일기') : ui.t('온이의 여행 일기');
  const art = (i: number) =>
    job?.result ? (
      <Artwork key={job.jobId + i} jobId={job.jobId} page={i} art={job.result[i]} />
    ) : (
      <div
        className={d.art}
        style={{
          backgroundImage: i === 3 ? 'url(/planner/scenes.png)' : undefined,
          backgroundPosition: ['1.55% 0.92%', '98.45% 0.92%', '1.55% 99.08%', '1.55% 99.08%'][i],
        }}
      />
    );
  function turn(i: number) {
    setPage(i);
    show(false);
  }
  const list = pages.map((item, i) => (
    <button key={i} aria-pressed={i === page} onClick={() => turn(i)}>
      {art(i)}
      <span>
        <small>
          {item.date || i + 1 + ui.t('장')}
          {i === page && '　·　읽는 중'}
        </small>
        <b>{item.title}</b>
      </span>
    </button>
  ));
  return (
    <ReviewDialog className={d.journal} title={title} close={close}>
      <header>
        <Link href="/" aria-label={ui.t("온마루 홈")}>
          <Image src="/planner/logo.png" width={54} height={54} alt="" />
        </Link>
        <Link href="/map">{ui.t("지도마루")}</Link>
        <button onClick={close}>{ui.t("플랜")}</button>
        <button onClick={close}>{ui.t("마이페이지")}</button>
      </header>
      <div className={d.paper}>
        <header>
          <button onClick={close}>{ui.t("‹ 내 여행")}</button>
          <h2>
            <span>{title}</span>
            <span>{plan.title}</span>
          </h2>
          <button onClick={() => show(true)}>{ui.t("목차")}</button>
        </header>
        <div className={d.reader}>
          <section>
            <div>
              <h2>{plan.title}</h2>
              <small>
                {dates}　/　{plan.days}{ui.t("일간의 여정")}
              </small>
            </div>
            {art(page)}
            <div>
              <b>{ui.t("여행의")} {pages.length}{ui.t("장면")}</b>
              <small>{description}</small>
            </div>
            <nav>{list}</nav>
          </section>
          <article key={page} tabIndex={0} aria-live="polite">
            <div className={d.mobile}>{art(page)}</div>
            <strong>{current.date || page + 1 + ui.t('장　·　AI가 상상한 이야기')}</strong>
            <h3>{current.title}</h3>
            {current.paragraphs.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
            {last && <button onClick={recreate}>{ui.t("다시 만들기")}</button>}
          </article>
        </div>
        <div className={d.progress}>
          {pages.map((_, i) => (
            <i key={i} data-read={i <= page} />
          ))}
        </div>
        <footer>
          <button onClick={() => (page ? turn(page - 1) : show(true))}>{page ? ui.t('이전 장') : ui.t('목차')}</button>
          {page + 1}　/　{pages.length}
          <button onClick={() => (last ? close() : turn(page + 1))}>
            {last ? ui.t('다 읽었어요') : ui.t('다음 장')}
          </button>
        </footer>
      </div>
      {contents && (
        <ReviewDialog className={d.contents} title={ui.t("목차")} close={() => show(false)}>
          <header>
            <h2>{plan.title}</h2>
            <button onClick={() => show(false)}>{ui.t("닫기")}</button>
          </header>
          <p>
            {dates}　·　{title}
          </p>
          <nav>{list}</nav>
          <small>{description}</small>
        </ReviewDialog>
      )}
    </ReviewDialog>
  );
}
