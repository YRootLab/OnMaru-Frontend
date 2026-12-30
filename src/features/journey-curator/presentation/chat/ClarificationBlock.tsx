import { useId, useState } from "react";
import type { ExplorationTurn } from "../../domain/conversation";
import type { JourneyReactionType } from "../../domain/journeyReaction";
import { getClarificationCopy } from "../../domain/journeyStepCopy";
import type { ClarificationAnswer } from "./chatTypes";
import {
  Bubble,
} from "./transcript.styles";
import {
  QuickChipsRow,
  QuickChipButton,
} from "./composer.styles";
import {
  ResponseContainer,
  FreeTextAnswer,
  VisuallyHiddenLabel,
  SkipButton,
} from "./response.styles";

const FALLBACK_REGION_SUGGESTIONS: ReadonlyArray<{
  id: string;
  label: string;
}> = [
  { id: "region-seoul", label: "서울" },
  { id: "region-jeonju", label: "전주" },
  { id: "region-gyeongju", label: "경주" },
  { id: "region-andong", label: "안동" },
  { id: "region-busan", label: "부산" },
  { id: "region-gangneung", label: "강릉" },
  { id: "region-jeju", label: "제주" },
];

export function ClarificationBlock({
  clarification,
  onAnswer,
  onQuickSend,
  onReaction,
}: {
  clarification: ExplorationTurn["response"]["clarification"];
  onAnswer?: (label: string, answer: ClarificationAnswer) => void;
  onQuickSend?: (query: string) => void;
  onReaction?: (type: JourneyReactionType) => void;
}) {
  const [freeText, setFreeText] = useState("");
  const freeTextId = useId();
  if (!clarification) {
    return (
      <ResponseContainer>
        <Bubble>{getClarificationCopy()}</Bubble>
        <QuickChipsRow aria-label="추천 지역 선택">
          {FALLBACK_REGION_SUGGESTIONS.map((region) => (
            <QuickChipButton
              key={region.id}
              type="button"
              onClick={() => onQuickSend?.(region.label)}
            >
              {region.label}
            </QuickChipButton>
          ))}
        </QuickChipsRow>
      </ResponseContainer>
    );
  }
  const submitText = () => {
    const text = freeText.trim();
    if (!text) return;
    onReaction?.("CLARIFICATION_FREE_INPUT");
    onAnswer?.(text, {
      clarificationId: clarification.id,
      slot: clarification.slot ?? null,
      optionId: null,
      choiceId: null,
      text,
    });
    setFreeText("");
  };
  const serverChoices = clarification.options?.length
    ? clarification.options
    : clarification.choices;
  const displayedChoices =
    serverChoices.length > 0
      ? serverChoices
      : clarification.reason === "REGION_MISSING"
        ? FALLBACK_REGION_SUGGESTIONS
        : [];

  return (
    <ResponseContainer>
      {clarification.preface && <Bubble>{clarification.preface}</Bubble>}
      <Bubble>{clarification.question}</Bubble>
      {displayedChoices.length > 0 ? (
        <QuickChipsRow aria-label="선택지">
          {displayedChoices.map((choice) => (
            <QuickChipButton
              key={choice.id}
              type="button"
              onClick={() => {
                onReaction?.("CLARIFICATION_CHOICE");
                onAnswer?.(choice.label, {
                  clarificationId: clarification.id,
                  slot: clarification.slot ?? null,
                  optionId: serverChoices.length > 0 ? choice.id : null,
                  choiceId: null,
                  text: choice.label,
                });
              }}
            >
              {choice.label}
            </QuickChipButton>
          ))}
        </QuickChipsRow>
      ) : null}
      {clarification.allowFreeText && (
        <FreeTextAnswer>
          <VisuallyHiddenLabel htmlFor={freeTextId}>
            명확화 답변 직접 입력
          </VisuallyHiddenLabel>
          <input
            id={freeTextId}
            name="clarificationText"
            value={freeText}
            onChange={(event) => setFreeText(event.target.value)}
            placeholder="지역이나 원하는 한옥·전통 공간 조건 입력"
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                if (event.nativeEvent.isComposing || event.keyCode === 229)
                  return;
                submitText();
              }
            }}
          />
          <button
            type="button"
            disabled={!freeText.trim()}
            onClick={submitText}
          >
            답변
          </button>
        </FreeTextAnswer>
      )}
      {clarification.allowSkip !== false && (
        <SkipButton
          type="button"
          onClick={() => {
            onReaction?.("CLARIFICATION_SKIP");
            onAnswer?.("이대로 찾아줘", {
              clarificationId: clarification.id,
              slot: clarification.slot ?? null,
              optionId: null,
              choiceId: null,
              text: "이대로 찾아줘",
              skip: true,
            });
          }}
        >
          이대로 찾아줘
        </SkipButton>
      )}
    </ResponseContainer>
  );
}
