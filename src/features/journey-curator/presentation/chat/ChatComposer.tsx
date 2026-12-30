import { useLocale } from "next-intl";
import type { ChatProps } from "./chatTypes";
import { useImperativeHandle, type Ref } from "react";
import { useChatDraft } from "./useChatDraft";
import JourneySnow from "../JourneySnow";
import {
  ComposerArea,
  ComposerError,
  LoginAction,
  ComposerInner,
  CreditNotice,
  DraftHint,
  ComposerChipsRow,
  QuickChipButton,
  Composer,
  ComposerNotice,
  Input,
  SendButton,
} from "./composer.styles";

/** 월 잔여와 하루 잔여를 함께 보여 준다. 하루 한도가 먼저 막히면 그 이유와 풀리는 시각을 앞세운다. */
export function creditNoticeText(credits: {
  unlimited?: boolean;
  remainingMonthlyCredits: number;
  monthlyLimit?: number;
  nextResetDate: string;
  dailyLimit?: number | null;
  remainingDailyCredits?: number | null;
  dailyResetAt?: string | null;
}): string {
  if (credits.unlimited) return "개발자 테스트 · 추천 횟수 제한 없음";
  if (credits.remainingMonthlyCredits === 0)
    return "이번 달 추천 횟수를 모두 사용했어요. 초기화 후 다시 이용할 수 있어요.";
  const monthly = `이번 달 ${credits.remainingMonthlyCredits}/${credits.monthlyLimit ?? credits.remainingMonthlyCredits}회`;
  if (credits.dailyLimit == null || credits.remainingDailyCredits == null)
    return `${monthly} 남음 · ${credits.nextResetDate} 초기화`;
  if (credits.remainingDailyCredits === 0) {
    const at = credits.dailyResetAt ? new Date(credits.dailyResetAt) : null;
    const when =
      at && Number.isFinite(at.getTime())
        ? at.toLocaleTimeString("ko-KR", { hour: "numeric", minute: "2-digit" })
        : "내일";
    return `오늘 추천 ${credits.dailyLimit}회를 모두 썼어요 · ${when}부터 다시 이용할 수 있어요`;
  }
  return `오늘 ${credits.remainingDailyCredits}/${credits.dailyLimit}회 · ${monthly} 남음`;
}

const DEFAULT_SUGGESTED_KEYWORDS = [
  "근처 전통시장도 함께 넣어줘",
  "도보로 걷기 편한 동선으로 바꿔줘",
  "조용한 한옥 카페도 추가해줘",
  "비 오는 날 어울리는 고택 코스는?",
  "아이와 함께 가기 좋은 곳으로 추천해줘",
  "역사 해설이 있는 명소 위주로 볼래",
];

export type ComposerHandle = { retry: (query: string) => void; fill: (text: string) => void };

type ComposerProps = Pick<ChatProps,
  "pendingQuery" | "onSend" | "error" | "activeExplorationId" | "credits" | "creditsLoading" | "creditsUnavailable" | "onCancel"
> & {
  ref: Ref<ComposerHandle>;
  loginUrl: (path: string) => string;
  waiting: boolean;
  needsLogin: boolean;
  cancelable: boolean;
};

export function ChatComposer({
  ref, pendingQuery, onSend, loginUrl, error, activeExplorationId, credits, creditsLoading, creditsUnavailable,
  onCancel, waiting, needsLogin, cancelable,
}: ComposerProps) {
  const english = useLocale() === "en";
  const { draft, setDraft, inputRef, handleChipClick, submit, sendQuestion } = useChatDraft({
    pendingQuery, error, credits, onSend, waiting, needsLogin, loginUrl,
  });
  useImperativeHandle(ref, () => ({ fill: handleChipClick, retry: (query: string) => void sendQuestion(query.trim(), true) }), [handleChipClick, sendQuestion]);

  return (
    <ComposerArea>
      <ComposerInner>
        {error && !needsLogin && <ComposerError role="alert">{error}</ComposerError>}
        {waiting && !needsLogin && credits?.remainingMonthlyCredits !== 0 && credits?.remainingDailyCredits !== 0 && (
          <ComposerChipsRow aria-label={english ? "Draft your next question" : "다음 질문 미리 쓰기"}>
            {draft.trim() ? (
              <DraftHint role="status">{english ? "Send your question when this conversation is ready." : "대화가 준비되면 직접 보내주세요."}</DraftHint>
            ) : (
              (english ? ["Show places within walking distance", "Find a nearby place for tea"] : ["걸어서 갈 수 있는 곳만 보여줘", "근처에서 차 마실 곳도 찾아줘"]).map(question => (
                <QuickChipButton key={question} type="button" onClick={() => handleChipClick(question)}>
                  {question}
                </QuickChipButton>
              ))
            )}
          </ComposerChipsRow>
        )}
        {activeExplorationId && !waiting && !needsLogin && (
          <ComposerChipsRow aria-label={english ? "Suggested questions" : "추천 질문 키워드"}>
            {(english ? ["Add a traditional market nearby", "Suggest an easy walk", "Find a quiet hanok"] : DEFAULT_SUGGESTED_KEYWORDS.slice(0, 3)).map((keyword) => (
              <QuickChipButton
                key={keyword}
                type="button"
                onClick={() => handleChipClick(keyword)}
              >
                {keyword}
              </QuickChipButton>
            ))}
          </ComposerChipsRow>
        )}

        <Composer onSubmit={submit}>
          <JourneySnow rim />
          <Input
            ref={inputRef}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder={english ? (waiting ? "Draft your next question" : "What would you like to explore?") : waiting ? "다음 질문을 미리 적어두세요" : activeExplorationId ? "여행 조건을 이어서 물어보세요" : "어떤 여행을 원하세요?"}
            aria-label={english ? "Travel question" : "여행 질문"}
            disabled={
              credits?.remainingMonthlyCredits === 0
            }
          />
          {needsLogin ? (
            <LoginAction type="submit">
              <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
                <path fill="currentColor" d="M8 1.5C3.9 1.5.6 4 .6 7.1c0 2 1.4 3.8 3.6 4.8l-.9 3 3.5-2.2 1.2.1c4.1 0 7.4-2.5 7.4-5.7S12.1 1.5 8 1.5Z"/>
              </svg>
              {english ? "Log in" : "로그인"}
            </LoginAction>
          ) : cancelable ? (
            <SendButton type="button" onClick={() => void onCancel()}>
              {english ? "Cancel" : "취소"}
            </SendButton>
          ) : (
            <SendButton
              type="submit"
              disabled={!draft.trim() || waiting || credits?.remainingMonthlyCredits === 0 || credits?.remainingDailyCredits === 0}
            >
              {english ? (error && draft.trim() ? "Retry" : "Send") : (error && draft.trim() ? "다시 보내기" : "보내기")}
            </SendButton>
          )}
        </Composer>

        <ComposerNotice>
          {needsLogin && <span role="status">로그인 후 질문을 보낼 수 있어요.</span>}
          {!needsLogin && !creditsLoading && credits && (
            <CreditNotice
              $exhausted={
                credits.remainingMonthlyCredits === 0 ||
                credits.remainingDailyCredits === 0
              }
            >
              {english ? `${credits.remainingMonthlyCredits} monthly recommendations left · Resets ${credits.nextResetDate}` : creditNoticeText(credits)}
            </CreditNotice>
          )}
          {!needsLogin && !creditsLoading && creditsUnavailable && (
            <CreditNotice $exhausted={false}>
              추천 횟수를 확인할 수 없어요.
            </CreditNotice>
          )}
          <span>
            {english ? "AI guidance may differ from current conditions. Check before visiting." : "AI 안내는 실제 장소 상황과 다를 수 있어요."}
          </span>
        </ComposerNotice>
      </ComposerInner>
    </ComposerArea>
  );
}
