import { useLocale } from "next-intl";
import { motion, useReducedMotion } from "framer-motion";
import type { CurationPlace, CurationReview } from "../../curationSource";
import type { chapterText } from "./storyModel";
import {
  WhyLabel,
  Why,
} from "./chapter.styles";
import {
  EditorialLabel,
  EditorialLead,
  EditorialText,
  Deep,
  DeepMain,
  DeepAside,
  VisitGuide,
  WhyBlock,
  ExperienceList,
  TasteTitle,
  VibeRow,
  Note,
  Reviews,
  Recommendation,
  Ink,
} from "./editorial.styles";

/** 본문 속 핵심 구절을 형광 밑줄로 감싼다. 겹치거나 없는 구절은 무시한다. */
export function withHighlights(text: string, phrases: string[] | undefined): React.ReactNode {
  if (!phrases?.length || !text) return text;
  const ranges: Array<[number, number]> = [];
  for (const phrase of phrases) {
    if (!phrase?.trim()) continue;
    const at = text.indexOf(phrase.trim());
    if (at < 0) continue;
    const end = at + phrase.trim().length;
    if (ranges.some(([a, b]) => at < b && end > a)) continue;
    ranges.push([at, end]);
  }
  if (!ranges.length) return text;
  ranges.sort((x, y) => x[0] - y[0]);
  const out: React.ReactNode[] = [];
  let cursor = 0;
  ranges.forEach(([a, b], i) => {
    if (a > cursor) out.push(text.slice(cursor, a));
    out.push(<Mark key={i}>{text.slice(a, b)}</Mark>);
    cursor = b;
  });
  if (cursor < text.length) out.push(text.slice(cursor));
  return out;
}

function Mark({ children }: { children: string }) {
  const reduce = useReducedMotion();
  return (
    <Ink initial={reduce ? false : { backgroundSize: "0% 100%" }}
      whileInView={{ backgroundSize: "100% 100%" }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: reduce ? 0 : 0.55, ease: "easeOut" }}>
      {children}
    </Ink>
  );
}

type EditorialProps = {
  curated?: CurationPlace;
  text: ReturnType<typeof chapterText>;
  reduce: boolean | null;
};

export function PlaceRecommendation({ curated, text, reduce, reason }: EditorialProps & { reason: string | null }) {
  const english = useLocale() === "en";
  const { highlights, phrases } = text;
  if (!curated?.tasteTitle && !curated?.whyForYou && !reason && !highlights.length && !curated?.bestFor) return null;
  return (
    <Recommendation aria-label={english ? "Why this place" : "장소 추천 이유"} data-arrival={!reduce && Boolean(curated)}>
      {curated?.tasteTitle ? (
        <motion.div data-title>
          <TasteTitle>{withHighlights(curated.tasteTitle, phrases)}</TasteTitle>
          {curated.vibeTags.length > 0 && (
            <VibeRow>
              {curated.vibeTags.map((t) => (
                <span key={t}>{t}</span>
              ))}
            </VibeRow>
          )}
        </motion.div>
      ) : null}
      {(curated?.whyForYou || reason) && (
        <WhyBlock data-reason>
          <WhyLabel>{english ? "Why it fits your trip" : "이 여정에 어울리는 이유"}</WhyLabel>
          <Why>{withHighlights(curated?.whyForYou || reason || "", phrases)}</Why>
        </WhyBlock>
      )}
      {(highlights.length > 0 || curated?.bestFor) && (
        <motion.div>
          <Note>
            {highlights.length > 0 && (
              <div>
                <strong>{english ? "What makes it special" : "여기만의 포인트"}</strong>
                {highlights.map(text => (
                  <p key={text} data-highlight>{withHighlights(text, curated?.keyPhrases)}</p>
                ))}
              </div>
            )}
            {curated?.bestFor && (
              <div>
                <strong>{english ? "Best for" : "이런 분께 추천해요"}</strong>
                <p>{withHighlights(curated.bestFor, phrases)}</p>
              </div>
            )}
          </Note>
        </motion.div>
      )}
    </Recommendation>
  );
}

export function ChapterEditorial({
  curated, text, reduce, reviews, placeId,
}: EditorialProps & { reviews?: CurationReview[]; placeId: string }) {
  const english = useLocale() === "en";
  const { phrases, hasGuide, hasDeepStory, hasDeepAside } = text;
  if (!hasDeepStory && !hasDeepAside) return null;
  return (
    <Deep data-arrival={!reduce} $split={hasDeepStory && hasDeepAside}>
      {hasDeepStory && <DeepMain>
        {curated?.editorialLead && (
          <EditorialLead>{withHighlights(curated.editorialLead, phrases)}</EditorialLead>
        )}
        {curated?.storyParagraphs?.map((paragraph, paragraphIndex) => (
          <EditorialText key={`${placeId}-story-${paragraphIndex}`}>{withHighlights(paragraph, phrases)}</EditorialText>
        ))}
        {curated?.narrative && (
          <motion.div>
            <EditorialLabel>{english ? "Time spent here" : "이 장소에서 보내는 시간"}</EditorialLabel>
            <EditorialText>{withHighlights(curated.narrative, phrases)}</EditorialText>
          </motion.div>
        )}
      </DeepMain>}
      {hasDeepAside && <DeepAside>
        {hasGuide && (
          <VisitGuide aria-label={english ? "Visit guide" : "방문 안내"}>
            {([
              [english ? "Experiences to consider" : "이곳에서 즐길 거리", curated?.experienceMoments],
              [english ? "Before you visit" : "방문 전 참고하세요", curated?.practicalTips],
              [english ? "Explore nearby" : "함께 둘러볼 곳", curated?.nearbySuggestions],
            ] as const).map(([label, items]) => items?.length ? (
              <div key={label}>
                <EditorialLabel>{label}</EditorialLabel>
                <ExperienceList>{items.map((item) => <li key={item}>{withHighlights(item, phrases)}</li>)}</ExperienceList>
              </div>
            ) : null)}
          </VisitGuide>
        )}
        {reviews && reviews.length > 0 && (
          <Reviews>
            <strong>{english ? "Visitor blogs (original language)" : "다녀온 분들의 블로그 후기"}</strong>
            {reviews.map((r) => (
              <a
                key={r.url}
                href={r.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span className="t">{r.title}</span>
                {r.snippet && <span className="s">{r.snippet}</span>}
                <span className="m">
                  {[
                    r.author,
                    r.date &&
                      `${r.date.slice(0, 4)}.${r.date.slice(4, 6)}.${r.date.slice(6, 8)}`,
                  ]
                    .filter(Boolean)
                    .join(" · ")}{" "}
                  · 네이버 블로그 ↗
                </span>
              </a>
            ))}
          </Reviews>
        )}
        {curated?.sources && curated.sources.length > 0 && (
          <Reviews aria-label="이 설명에 참고한 검색 출처">
            <strong>{english ? "Sources" : "이 설명에 참고한 출처"}</strong>
            {curated.sources.map((source) => (
              <a key={source.url} href={source.url} target="_blank" rel="noopener noreferrer">
                <span className="t">{source.title || source.url}</span>
                <span className="m">Google 검색 출처 ↗</span>
              </a>
            ))}
            {curated.searchEntryPoint && (
              <iframe
                title="Google 검색 추천"
                srcDoc={curated.searchEntryPoint}
                sandbox="allow-popups allow-popups-to-escape-sandbox"
                style={{ width: "100%", height: 72, border: 0, marginTop: 8 }}
              />
            )}
          </Reviews>
        )}
      </DeepAside>}
    </Deep>
  );
}
