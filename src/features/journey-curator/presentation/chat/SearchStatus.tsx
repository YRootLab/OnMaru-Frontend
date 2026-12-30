import { useLocale } from "next-intl";
import type { ChatProps } from "./chatTypes";
import HanokMarketScene from "../HanokMarketScene";
import JourneyProgressTimeline from "../JourneyProgressTimeline";
import {
  Trail,
  SearchingCard,
  SearchingHint,
  SearchingTitle,
  SearchingTimelineArea,
} from "./transcript.styles";

type SearchProps = Pick<ChatProps, "progress" | "onToggleProgress"> & {
  restoring: boolean;
  activeProgress: ChatProps["progress"];
};

export function SearchStatus({ restoring, activeProgress, progress, onToggleProgress }: SearchProps) {
  const english = useLocale() === "en";
  const timeline = restoring ? null : activeProgress;
  return (
    <SearchingCard data-finished={false}>
      <div className="scene">
        <HanokMarketScene finished={false} stage={timeline?.steps.find((step) => step.state === "active")?.stage} />
      </div>
      <div className="status">
        <Trail aria-hidden="true" viewBox="0 0 120 24">
          <path d="M4 18 Q30 -3 58 12 T111 9" fill="none" stroke="currentColor" strokeDasharray="2 5" strokeLinecap="round" />
          {[ [13,13], [32,6], [52,9], [71,17], [90,17], [109,10] ].map(([x,y], i) => (
            <g key={x} transform={`translate(${x} ${y}) rotate(${i % 2 ? 65 : 105})`}>
              <g style={{ animationDelay: `${i * 320}ms` }}>
                <ellipse rx="3" ry="2.3" cy="1.5" />
                <circle cx="-3" cy="-1.6" r="1.1" /><circle cy="-3" r="1.2" /><circle cx="3" cy="-1.6" r="1.1" />
              </g>
            </g>
          ))}
        </Trail>
        <SearchingTitle>
          <span>{english ? (restoring ? "Opening your previous trip" : "Oni is exploring places for your trip") : (restoring ? "지난 여정을 펼치고 있어요" : "온이와 친구들이 골목을 둘러보고 있어요")}</span>
        </SearchingTitle>
        {timeline ? (
          <SearchingTimelineArea>
            <JourneyProgressTimeline progress={timeline} onToggle={onToggleProgress} />
          </SearchingTimelineArea>
        ) : (
          <SearchingHint role="status">
            {english ? (restoring ? "Getting your conversation ready." : progress?.finished ? "Opening your recommendations." : "Reading your travel preferences.") : (restoring ? "대화를 이어갈 수 있게 준비하고 있어요." : progress?.finished ? "추천 내용을 펼치고 있어요." : "말씀하신 여행 조건을 읽고 있어요.")}
          </SearchingHint>
        )}
      </div>
    </SearchingCard>
  );
}
