import { memo, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Copy01Icon, ThumbsDownIcon, ThumbsUpIcon } from "@hugeicons/core-free-icons";
import type { ExplorationTurn } from "../../domain/conversation";
import type { JourneyReactionType } from "../../domain/journeyReaction";
import { isNoResultsReason, getCancelledCopy, getErrorCopy, getNoResultsCopy } from "../../domain/journeyStepCopy";
import JourneyStoryResult from "../JourneyStoryResult";
import { ClarificationBlock } from "./ClarificationBlock";
import type { ClarificationAnswer } from "./chatTypes";
import { buildAnswerModel } from "./answerModel";
import {
  Bubble,
} from "./transcript.styles";
import {
  QuickChipsRow,
  NeedStateBlock,
  NeedStateLabel,
  QuickChipButton,
} from "./composer.styles";
import {
  FailureNotice,
  ResponseContainer,
  GroundingBox,
  AnswerFooter,
  NarrativeText,
  ActionRow,
  ActionIconButton,
  CopiedBadge,
  Source,
} from "./response.styles";

export const AssistantResponse = memo(function AssistantResponse({
  recovery,
  turn,
  onAnswerClarification,
  onQuickSend,
  onEditNeedState,
  onReaction,
  fresh = false,
  explorationId = null,
}: {
  explorationId?: string | null;
  recovery?: { retry: () => void; edit: () => void; blocked: boolean };
  turn: ExplorationTurn;
  onAnswerClarification?: (label: string, answer: ClarificationAnswer) => void;
  onQuickSend?: (query: string) => void;
  onEditNeedState?: (label: string) => void;
  onReaction?: (turnId: string, type: JourneyReactionType) => void;
  fresh?: boolean;
}) {
  const { response } = turn;
  const [feedback, setFeedback] = useState<"up" | "down" | null>(null);
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "error">(
    "idle",
  );
  const react = (type: JourneyReactionType) => onReaction?.(turn.turnId, type);

  if (response.status === "PENDING") return null;
  if (response.status === "CANCELLED")
    return <Bubble>{getCancelledCopy()}</Bubble>;
  if (response.status === "FAILED") {
    const requestId = response.error?.requestId;
    const reason = response.error?.code || response.degradedReason;
    return (
      <FailureNotice>
        <p role="status">{getErrorCopy(reason)}</p>
        {recovery && (
          <div>
            <QuickChipButton type="button" disabled={recovery.blocked} onClick={recovery.retry}>
              다시 시도
            </QuickChipButton>
            <QuickChipButton type="button" onClick={recovery.edit}>질문 수정</QuickChipButton>
          </div>
        )}
        {requestId && <details><summary>문의용 요청 번호</summary><code>{requestId}</code></details>}
      </FailureNotice>
    );
  }
  if (response.outcome === "NO_RESULTS") {
    return (
      <Bubble>
        {getNoResultsCopy(
          isNoResultsReason(response.degradedReason)
            ? response.degradedReason
            : null,
        )}
      </Bubble>
    );
  }
  if (response.outcome === "CLARIFICATION_REQUIRED") {
    return (
      <ClarificationBlock
        clarification={response.clarification}
        onAnswer={onAnswerClarification}
        onQuickSend={onQuickSend}
        onReaction={react}
      />
    );
  }

  const { places, needStateLabels, reasonByPlace, textSummary, storyLead, evidenceSources } = buildAnswerModel(turn);

  const handleCopy = async () => {
    setCopyStatus("idle");
    try {
      if (!navigator?.clipboard?.writeText) {
        throw new Error("Clipboard API unavailable");
      }
      await navigator.clipboard.writeText(textSummary);
      setCopyStatus("copied");
      setTimeout(() => setCopyStatus("idle"), 1500);
    } catch {
      setCopyStatus("error");
      setTimeout(() => setCopyStatus("idle"), 2500);
    }
  };

  const footer = (
      <AnswerFooter>
        {needStateLabels.length > 0 && (
          <NeedStateBlock aria-label="이해한 조건">
            <NeedStateLabel>이해한 조건 · 눌러서 수정</NeedStateLabel>
            <QuickChipsRow>
              {needStateLabels.map((label) => (
                <QuickChipButton
                  key={label}
                  type="button"
                  aria-label={`${label} 조건 수정`}
                  onClick={() => {
                    react("CHIP_EDIT");
                    onEditNeedState?.(label);
                  }}
                >
                  {label}
                </QuickChipButton>
              ))}
            </QuickChipsRow>
          </NeedStateBlock>
        )}
        {response.unverifiedConditionsStatus === "REPORTED" &&
        response.unverifiedConditions?.length ? (
          <GroundingBox>
            <span>확인되지 않은 조건</span>
            {response.unverifiedConditions.map((item) => (
              <small key={item}>{item}</small>
            ))}
          </GroundingBox>
        ) : null}
        {evidenceSources.length > 0 && (
          <Source>추천 근거: {evidenceSources.join(", ")}</Source>
        )}
        <ActionRow>
          {feedback ? (
            <span role="status">의견 고마워요!</span>
          ) : (
            <>
              <span>도움이 됐나요?</span>
              <ActionIconButton type="button" aria-label="도움이 되었어요" title="좋아요"
                onClick={() => { setFeedback("up"); react("LIKE"); }}>
                <HugeiconsIcon icon={ThumbsUpIcon} size={16} />
              </ActionIconButton>
              <ActionIconButton type="button" aria-label="아쉬워요" title="아쉬워요"
                onClick={() => { setFeedback("down"); react("DISLIKE"); }}>
                <HugeiconsIcon icon={ThumbsDownIcon} size={16} />
              </ActionIconButton>
            </>
          )}
          <ActionIconButton
            type="button"
            aria-label={copyStatus === "error" ? "복사 실패" : "답변 복사하기"}
            title="복사"
            onClick={handleCopy}
          >
            <HugeiconsIcon icon={Copy01Icon} size={16} />
            {copyStatus === "copied" && (
              <CopiedBadge role="status">복사됨</CopiedBadge>
            )}
            {copyStatus === "error" && (
              <CopiedBadge $error role="alert">
                복사 실패
              </CopiedBadge>
            )}
          </ActionIconButton>
        </ActionRow>
      </AnswerFooter>
  );

  return (
    <ResponseContainer>
      {/* 사진과 글 형식의 추천 이야기: 리드 문장이 흘러나온 뒤 장소 챕터가 차례로 드러난다. */}
      {places.length > 0 ? (
        <JourneyStoryResult
          footer={footer}
          lead={storyLead}
          places={places}
          reasonByPlace={reasonByPlace}
          onOpenPlace={() => react("CARD_CLICK")}
          animate={fresh}
          explorationId={explorationId}
          runId={turn.runId}
          query={turn.query}
        />
      ) : (
        <><NarrativeText>{textSummary}</NarrativeText>{footer}</>
      )}

    </ResponseContainer>
  );
});
