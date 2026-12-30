vi.mock('next-intl', () => ({ useLocale: () => 'ko' }));
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import JourneyChatInterface, {
  extractPlaces,
  findPlaces,
} from "./JourneyChatInterface";
import {
  applyStageFrame,
  createProgress,
  type JourneyProgress,
} from "../domain/journeyProgress";

describe("JourneyChatInterface", () => {
  it("extracts PLACE resources from a proposal board when the turn board is empty", () => {
    const place = {
      ref: { type: "PLACE", id: "place-gyeongbokgung" },
      title: "경복궁",
      category: "궁궐",
      regionRef: { type: "REGION", id: "kr-11" },
      summary: "조선의 정궁",
      image: null,
      location: null,
      sourceRefs: [],
      unavailableFields: [],
    };
    const turn = {
      turnId: "turn-1",
      query: "서울 경복궁과 같은 궁궐이나 한옥 추천해줘",
      createdAt: "2026-11-25T00:00:00Z",
      runId: "run-1",
      response: {
        status: "COMPLETED",
        outcome: "PROPOSAL",
        summary: null,
        board: null,
        proposal: {
          id: "proposal-1",
          baseVersion: 1,
          expiresAt: "2026-11-26T00:00:00Z",
          keptRefs: [],
          addedRefs: [place.ref],
          removedRefs: [],
          board: { resources: [place], candidates: [] },
          unknowns: [],
        },
        clarification: null,
        error: null,
      },
    };

    expect(extractPlaces(turn as never).map((p) => p.title)).toEqual([
      "경복궁",
    ]);
  });

    it("keeps a photo-less place editorial and without presenting a temporary character as the place photo", () => {
    const place = {
      ref: { type: "PLACE", id: "place-gyeongbokgung" },
      title: "경복궁",
      category: "궁궐",
      regionRef: { type: "REGION", id: "kr-11" },
      summary: null,
      image: null,
      location: null,
      sourceRefs: [],
      unavailableFields: [],
    };
    const markup = renderToStaticMarkup(
      <JourneyChatInterface
        explorations={[]}
        activeExplorationId="exp-1"
        turns={
          [
            {
              turnId: "turn-1",
              query: "서울 경복궁 추천해줘",
              createdAt: "2026-11-25T00:00:00Z",
              runId: "run-1",
              response: {
                status: "COMPLETED",
                outcome: "PROPOSAL",
                summary: "요약",
                board: { resources: [place], candidates: [] },
                proposal: null,
                clarification: null,
                error: null,
              },
            },
          ] as never
        }
        pendingQuery={null}
        progress={null}
        loading={false}
        loadingOlder={false}
        hasOlderTurns={false}
        error={null}
        onSelectConversation={vi.fn()}
        onLoadOlder={vi.fn()}
        onSend={async () => undefined}
        onCancel={async () => undefined}
      />,
    );

    expect(markup).toContain("경복궁");
    expect(markup).not.toContain("사진 없이 먼저 읽어보는 장소 이야기");
    expect(markup).not.toContain('src="/images/hanok/hanok-main.png"');
  });

  it("renders proposal place cards in the assistant response", () => {
    const place = {
      ref: { type: "PLACE", id: "place-gyeongbokgung" },
      title: "경복궁",
      category: "궁궐",
      regionRef: { type: "REGION", id: "kr-11" },
      summary: "조선의 정궁",
      image: null,
      location: null,
      sourceRefs: [],
      unavailableFields: [],
    };
    const markup = renderToStaticMarkup(
      <JourneyChatInterface
        explorations={[]}
        activeExplorationId="exp-1"
        turns={
          [
            {
              turnId: "turn-1",
              query: "서울 경복궁 추천해줘",
              createdAt: "2026-11-25T00:00:00Z",
              runId: "run-1",
              response: {
                status: "COMPLETED",
                outcome: "PROPOSAL",
                summary: "서울 궁궐 코스를 준비했어요.",
                board: null,
                proposal: {
                  id: "proposal-1",
                  baseVersion: 1,
                  expiresAt: "2026-11-26T00:00:00Z",
                  keptRefs: [],
                  addedRefs: [place.ref],
                  removedRefs: [],
                  board: { resources: [place], candidates: [] },
                  unknowns: [],
                },
                clarification: null,
                error: null,
              },
            },
          ] as never
        }
        pendingQuery={null}
        progress={null}
        loading={false}
        loadingOlder={false}
        hasOlderTurns={false}
        error={null}
        onSelectConversation={vi.fn()}
        onLoadOlder={vi.fn()}
        onSend={async () => undefined}
        onCancel={async () => undefined}
      />,
    );

    expect(markup).toContain('aria-label="추천 장소"');
    expect(markup).toContain("경복궁");
    expect(markup).toContain("서울 궁궐 코스를 준비했어요.");
  });

  it("uses the Bento plan ID for fallback place IDs without inventing coordinates", () => {
    const createBentoBoard = (id: string) => ({
      id,
      title: "같은 제목의 여정",
      querySummary: "같은 조건의 여정",
      hanokCard: {
        title: "한옥",
        location: "주소",
        architecturalPoint: "건축 특징",
      },
      routeCard: {
        stops: [
          {
            name: "첫 번째 정류장",
            category: "명소",
            description: "설명",
            time: "10:00",
          },
        ],
      },
    });

    const firstPlanPlaces = findPlaces(createBentoBoard("plan-alpha") as never);
    const secondPlanPlaces = findPlaces(createBentoBoard("plan-beta") as never);

    expect(
      firstPlanPlaces.map((place: { ref: { id: string } }) => place.ref.id),
    ).toEqual(["place-plan-alpha-hanok", "place-plan-alpha-stop-1"]);
    expect(
      secondPlanPlaces.map((place: { ref: { id: string } }) => place.ref.id),
    ).toEqual(["place-plan-beta-hanok", "place-plan-beta-stop-1"]);
    expect(
      firstPlanPlaces.every(
        (place: { location: unknown }) => place.location === null,
      ),
    ).toBe(true);
  });

  it.each([true, false])("allows drafting during history restore or recommendation (restore=%s)", (restore) => {
    const markup = renderToStaticMarkup(
      <JourneyChatInterface
        explorations={[]} activeExplorationId="last" turns={[]}
        pendingQuery={restore ? null : "서울 산책"} progress={null}
        loading={restore} loadingOlder={false} hasOlderTurns={false} error={null}
        onSelectConversation={vi.fn()} onLoadOlder={vi.fn()}
        onSend={async () => undefined} onCancel={async () => undefined}
      />,
    );
    expect(markup).toContain(restore ? "지난 여정을 펼치고 있어요" : "온이와 친구들이 골목을 둘러보고 있어요");
    expect(markup).toContain("다음 질문 미리 쓰기");
    expect(markup.match(/<input[^>]*aria-label="여행 질문"[^>]*>/)?.[0]).not.toContain("disabled");
  });

  it("presents a focused conversation canvas for a new journey", () => {
    const markup = renderToStaticMarkup(
      <JourneyChatInterface
        explorations={[]}
        activeExplorationId={null}
        turns={[]}
        pendingQuery={null}
        progress={null}
        loading={false}
        loadingOlder={false}
        hasOlderTurns={false}
        error={null}
        onSelectConversation={vi.fn()}
        onLoadOlder={vi.fn()}
        onSend={async () => undefined}
        onCancel={async () => undefined}
      />,
    );

    expect(markup).toContain("여행을 같이 짜볼까요?");
    expect(markup).toContain('data-chat-surface="conversation"');
    expect(markup).toContain('data-message-role="assistant"');
    expect(markup).not.toContain("AI 여정 대화");
  });

  describe("answer states and progress", () => {
    const turn = (response: Record<string, unknown>) => ({
      turnId: "turn-1",
      query: "서울 궁궐 추천해줘",
      createdAt: "2026-11-25T00:00:00Z",
      runId: "run-1",
      response: {
        status: "COMPLETED",
        outcome: null,
        summary: null,
        board: null,
        proposal: null,
        clarification: null,
        error: null,
        ...response,
      },
    });

    const renderChat = (options: {
      turns?: unknown[];
      progress?: JourneyProgress | null;
      pendingQuery?: string | null;
      credits?: {
        remainingMonthlyCredits: number;
        nextResetDate: string;
      } | null;
      creditsUnavailable?: boolean;
    }) =>
      renderToStaticMarkup(
        <JourneyChatInterface
          explorations={[]}
          activeExplorationId="exp-1"
          turns={(options.turns ?? []) as never}
          pendingQuery={options.pendingQuery ?? null}
          progress={options.progress ?? null}
          loading={false}
          loadingOlder={false}
          hasOlderTurns={false}
          error={null}
          onSelectConversation={vi.fn()}
          onLoadOlder={vi.fn()}
          onSend={async () => undefined}
          onCancel={async () => undefined}
          onToggleProgress={vi.fn()}
          credits={options.credits}
          creditsUnavailable={options.creditsUnavailable}
        />,
      );

    const runningProgress = (status: "QUEUED" | "RUNNING") => {
      const base = createProgress({ runId: "run-1", now: Date.now(), status });
      return applyStageFrame(
        base,
        { runId: "run-1", sequence: 1, stage: "RETRIEVING", status },
        Date.now(),
      );
    };

    it("shows the step timeline and a cancel button only while the run is RUNNING", () => {
      const markup = renderChat({
        pendingQuery: "서울 궁궐 추천해줘",
        progress: runningProgress("RUNNING"),
      });
      expect(markup).toContain("장소 찾기 중");
      expect(markup).toContain(">취소</button>");
    });

    it("disables sending immediately after a question is submitted, before the run starts", () => {
      const markup = renderChat({ pendingQuery: "서울 한옥 추천해줘" });
      expect(markup).toContain("온이와 친구들이 골목을 둘러보고 있어요");
      expect(markup).toMatch(/<button[^>]*disabled=""[^>]*>보내기<\/button>/);
      expect(markup).not.toMatch(/<input[^>]*aria-label="여행 질문"[^>]*disabled=""/);
    });

    it("shows the remaining credit badge and disables the composer at zero", () => {
      const markup = renderChat({
        credits: { remainingMonthlyCredits: 0, nextResetDate: "2027-01-01" },
      });
      expect(markup).toContain("이번 달 추천 횟수를 모두 사용했어요");
      expect(markup).toContain('disabled=""');
    });

    it("does not treat an unavailable credit service as an exhausted balance", () => {
      const markup = renderChat({ creditsUnavailable: true });
      expect(markup).toContain("추천 횟수를 확인할 수 없어요");
      expect(markup).not.toContain("모두 사용했어요");
    });

    it("does not offer cancel while the run is still queued", () => {
      const markup = renderChat({
        pendingQuery: "서울 궁궐 추천해줘",
        progress: runningProgress("QUEUED"),
      });
      expect(markup).not.toContain(">취소</button>");
    });

    it("explains a no-results completion instead of a generic summary", () => {
      const markup = renderChat({ turns: [turn({ outcome: "NO_RESULTS" })] });
      expect(markup).toContain(
        "조건에 맞는 장소를 찾지 못했어요. 조건을 넓히거나 바꿔 보세요.",
      );
    });

    it("never shows the generic summary when a completed answer is empty", () => {
      const markup = renderChat({
        turns: [turn({ outcome: "INITIAL_BOARD" })],
      });
      expect(markup).toContain(
        "추천 여정을 정리했어요. 아래 장소를 둘러보세요.",
      );
      expect(markup).not.toContain("맞춤 한옥 여정 코스를 준비했어요");
    });

    it("asks the clarification question with its choices as chips", () => {
      const markup = renderChat({
        turns: [
          turn({
            outcome: "CLARIFICATION_REQUIRED",
            clarification: {
              id: "clar-1",
              reason: "REGION_MISSING",
              question: "어느 지역으로 떠나 볼까요?",
              choices: [{ id: "c-seoul", label: "서울", regionCode: "kr-11" }],
              allowFreeText: true,
            },
          }),
        ],
      });
      expect(markup).toContain("어느 지역으로 떠나 볼까요?");
      expect(markup).toContain("서울");
    });

    it("renders free-text and the contract skip action for clarification", () => {
      const markup = renderChat({
        turns: [
          turn({
            outcome: "CLARIFICATION_REQUIRED",
            clarification: {
              id: "clar-1",
              reason: "REGION_MISSING",
              question: "어느 지역?",
              choices: [],
              allowFreeText: true,
              allowSkip: true,
            },
          }),
        ],
      });
      expect(markup).toContain("명확화 답변 직접 입력");
      expect(markup).toContain("이대로 찾아줘");
    });

    it("renders reported unverified conditions and evidence sources after the story", () => {
      const place = {
        ref: { type: "PLACE", id: "p1" },
        title: "한옥",
        category: "한옥",
        regionRef: { type: "REGION", id: "r1" },
        summary: null,
        image: null,
        location: null,
        sourceRefs: [],
        unavailableFields: [],
      };
      const markup = renderChat({
        turns: [
          { ...turn({
            board: {
              resources: [
                place,
                { ref: { type: "REGION", id: "r1" }, title: "서울" },
              ],
              candidates: [
                { placeRef: place.ref, reason: "조용함", evidenceRefs: ["e1"] },
              ],
              evidence: [
                {
                  id: "e1",
                  kind: "PROVIDER_FIELD",
                  sourceName: "서울시 문화포털",
                  sourceUrl: null,
                  sourceRevision: null,
                  summary: "설명",
                  asOf: null,
                },
              ],
            },
            unverifiedConditionsStatus: "REPORTED",
            unverifiedConditions: ["반려동물 동반 여부"],
          }), runId: null },
        ],
      });
      expect(markup).toContain("확인되지 않은 조건");
      expect(markup).toContain("반려동물 동반 여부");
      expect(markup).toContain("서울시 문화포털");
    });

    it("uses the rate-limit copy for a RATE_LIMITED failure", () => {
      const markup = renderChat({
        turns: [
          turn({
            status: "FAILED",
            error: { code: "RATE_LIMITED", requestId: "req-1" },
          }),
        ],
      });
      expect(markup).toContain("잠시 뒤에 다시 시도해 주세요.");
    });
  });

  describe("place card fields", () => {
    const renderWithBoard = (resources: unknown[], runId: string | null = null, query = "서울 궁궐 추천해줘") =>
      renderToStaticMarkup(
        <JourneyChatInterface
          explorations={[]}
          activeExplorationId="exp-1"
          turns={
            [
              {
                turnId: "turn-1",
                query,
                createdAt: "2026-11-26T00:00:00Z",
                runId,
                response: {
                  status: "COMPLETED",
                  outcome: "INITIAL_BOARD",
                  summary: "요약",
                  board: { resources, candidates: [] },
                  proposal: null,
                  clarification: null,
                  error: null,
                },
              },
            ] as never
          }
          pendingQuery={null}
          progress={null}
          loading={false}
          loadingOlder={false}
          hasOlderTurns={false}
          error={null}
          onSelectConversation={vi.fn()}
          onLoadOlder={vi.fn()}
          onSend={async () => undefined}
          onCancel={async () => undefined}
        />,
      );

    const place = (overrides: Record<string, unknown> = {}) => ({
      ref: { type: "PLACE", id: "place-gyeongbokgung" },
      title: "경복궁",
      category: "궁궐",
      regionRef: { type: "REGION", id: "kr-11" },
      summary: null,
      image: null,
      location: null,
      sourceRefs: [],
      unavailableFields: [],
      ...overrides,
    });

    it("shows the region title from the RegionResource instead of the raw region code", () => {
      const markup = renderWithBoard([
        place(),
        { ref: { type: "REGION", id: "kr-11" }, title: "서울" },
      ]);
      expect(markup).toContain("서울");
      expect(markup).not.toContain("kr-11");
    });

    it("hides the region item when no RegionResource title is available", () => {
      const markup = renderWithBoard([place()]);
      expect(markup).not.toContain("kr-11");
    });

    it("shows an explicit count difference and keeps the source description visible", () => {
      const summary = "궁궐을 따라 천천히 걸어보세요. ".repeat(10).trim();
      const markup = renderWithBoard([place({ summary })], null, "서울 궁궐 추천좀 4곳");
      expect(markup).toContain("요청하신 4곳 중 1곳");
      expect(markup).toContain(summary);
      expect(markup).not.toContain("<summary>장소 소개");
      expect(renderWithBoard([place()], null, "2박 3일 여행")).not.toContain("요청하신");
    });

    it("does not infer the requested region from the first address", () => {
      const markup = renderWithBoard([place({ address: "강원특별자치도 강릉시 진리해변길 143" })], null, "한옥 조용한 곳 가고싶어.");
      expect(markup).toContain("말씀하신 분위기에 맞는 곳");
      expect(markup).not.toContain("강원에서");
      expect(markup).toContain("진리해변길 143");
    });

    it("holds incomplete chapters when the turn has a curation stream", () => {
      const markup = renderWithBoard([place({ address: "서울 종로구 사직로 161" })], "run-1");
      expect(markup).toContain("첫 번째 장소를 소개할게요");
      expect(markup).not.toContain("서울 종로구 사직로 161");
      expect(markup).not.toContain("도움이 되었어요");
      expect(markup).not.toContain("답변 복사하기");
    });

    it("keeps unique backend highlights without AI curation", () => {
      const markup = renderWithBoard([place({ highlights: ["마당 산책", "마당 산책 ", "누마루"] })]);
      expect(markup.match(/마당 산책/g)).toHaveLength(1);
      expect(markup).toContain("누마루");
    });

    it("waits for the photo to load before crediting it", () => {
      const markup = renderWithBoard([place({ image: { url: "/photo.webp", sourceName: "사진 제공처" } })]);
      expect(markup).toContain("/photo.webp");
      expect(markup).not.toContain("사진 제공처");
      expect(markup).toContain("도움이 되었어요");
    });

    it("shows the address when the place has one", () => {
      const markup = renderWithBoard([
        place({ address: "서울 종로구 사직로 161" }),
      ]);
      expect(markup).toContain("서울 종로구 사직로 161");
    });
  });

  it("uses the reason-specific copy for a no-results turn", () => {
    const markup = renderToStaticMarkup(
      <JourneyChatInterface
        explorations={[]}
        activeExplorationId="exp-1"
        turns={
          [
            {
              turnId: "turn-1",
              query: "제주 추천",
              createdAt: "2026-11-26T00:00:00Z",
              runId: "run-1",
              response: {
                status: "COMPLETED",
                outcome: "NO_RESULTS",
                degradedReason: "NO_RELEVANT_CANDIDATES",
                summary: null,
                board: null,
                proposal: null,
                clarification: null,
                error: null,
              },
            },
          ] as never
        }
        pendingQuery={null}
        progress={null}
        loading={false}
        loadingOlder={false}
        hasOlderTurns={false}
        error={null}
        onSelectConversation={vi.fn()}
        onLoadOlder={vi.fn()}
        onSend={async () => undefined}
        onCancel={async () => undefined}
      />,
    );
    expect(markup).toContain("조건을 조정해 보세요.");
  });

  describe("turn degradedReason and candidate reasons (BE contract)", () => {
    const baseTurn = (response: Record<string, unknown>) => ({
      turnId: "turn-1",
      query: "서울 궁궐 추천해줘",
      createdAt: "2026-11-26T00:00:00Z",
      runId: null,
      response: {
        status: "COMPLETED",
        outcome: "INITIAL_BOARD",
        summary: "요약",
        board: null,
        proposal: null,
        clarification: null,
        error: null,
        ...response,
      },
    });
    const renderTurns = (turns: unknown[]) =>
      renderToStaticMarkup(
        <JourneyChatInterface
          explorations={[]}
          activeExplorationId="exp-1"
          turns={turns as never}
          pendingQuery={null}
          progress={null}
          loading={false}
          loadingOlder={false}
          hasOlderTurns={false}
          error={null}
          onSelectConversation={vi.fn()}
          onLoadOlder={vi.fn()}
          onSend={async () => undefined}
          onCancel={async () => undefined}
        />,
      );

    it("reads the 0-result reason from degradedReason and ignores other degradedReason values", () => {
      const noCandidates = renderTurns([
        baseTurn({ outcome: "NO_RESULTS", degradedReason: "NO_CANDIDATES" }),
      ]);
      expect(noCandidates).toContain("지역이나 검색어를 넓혀 보세요.");
      const quota = renderTurns([
        baseTurn({
          outcome: "NO_RESULTS",
          degradedReason: "AI_QUOTA_EXCEEDED",
        }),
      ]);
      expect(quota).toContain("조건에 맞는 장소를 찾지 못했어요.");
    });

    it("keeps failed and cancelled turns as failures even when a reason is present", () => {
      const failed = renderTurns([
        baseTurn({
          status: "FAILED",
          outcome: "NO_RESULTS",
          degradedReason: "NO_CANDIDATES",
          error: { code: "X", requestId: "r" },
        }),
      ]);
      expect(failed).toContain("여행지 추천을 마치지 못했어요");
      expect(failed).toContain("문의용 요청 번호");
      expect(failed).not.toContain("지역이나 검색어를 넓혀 보세요.");
      const cancelled = renderTurns([
        baseTurn({ status: "CANCELLED", degradedReason: "NO_CANDIDATES" }),
      ]);
      expect(cancelled).toContain("추천을 멈췄어요.");
    });

    it("shows the recommendation reason of a candidate place", () => {
      const place = {
        ref: { type: "PLACE", id: "place-gyeongbokgung" },
        title: "경복궁",
        category: "궁궐",
        regionRef: { type: "REGION", id: "kr-11" },
        summary: null,
        image: null,
        location: null,
        sourceRefs: [],
        unavailableFields: [],
      };
      const markup = renderTurns([
        baseTurn({
          board: {
            resources: [
              place,
              { ref: { type: "REGION", id: "kr-11" }, title: "서울" },
            ],
            candidates: [
              {
                placeRef: { type: "PLACE", id: "place-gyeongbokgung" },
                reason: "조선 왕궁의 대표 궁궐이라서요",
                evidenceRefs: [],
                relationRefs: [],
                constraintChecks: [],
              },
            ],
            legs: [],
            relations: [],
            evidence: [],
            title: "",
            querySummary: "",
            regionRef: { type: "REGION", id: "kr-11" },
          },
        }),
      ]);
      expect(markup).toContain("조선 왕궁의 대표 궁궐이라서요");
    });

    it("shows no reason line when a candidate reason is null", () => {
      const place = {
        ref: { type: "PLACE", id: "place-gyeongbokgung" },
        title: "경복궁",
        category: "궁궐",
        regionRef: { type: "REGION", id: "kr-11" },
        summary: null,
        image: null,
        location: null,
        sourceRefs: [],
        unavailableFields: [],
      };
      const markup = renderTurns([
        baseTurn({
          board: {
            resources: [place],
            candidates: [
              {
                placeRef: { type: "PLACE", id: "place-gyeongbokgung" },
                reason: null,
                evidenceRefs: [],
                relationRefs: [],
                constraintChecks: [],
              },
            ],
            legs: [],
            relations: [],
            evidence: [],
            title: "",
            querySummary: "",
            regionRef: { type: "REGION", id: "kr-11" },
          },
        }),
      ]);
      expect(markup).toContain("경복궁");
      expect(markup).not.toContain(">null<");
    });
  });

  it("never shows place cards for a NO_RESULTS turn, even when the board carries places", () => {
    const place = {
      ref: { type: "PLACE", id: "place-stale" },
      title: "잔여 장소",
      category: "명소",
      regionRef: { type: "REGION", id: "kr-11" },
      summary: null,
      image: null,
      location: null,
      sourceRefs: [],
      unavailableFields: [],
    };
    const markup = renderToStaticMarkup(
      <JourneyChatInterface
        explorations={[]}
        activeExplorationId="exp-1"
        turns={
          [
            {
              turnId: "t",
              query: "추천",
              createdAt: "2026-11-26T00:00:00Z",
              runId: "r",
              response: {
                status: "COMPLETED",
                outcome: "NO_RESULTS",
                degradedReason: null,
                summary: null,
                board: { resources: [place], candidates: [] },
                proposal: null,
                clarification: null,
                error: null,
              },
            },
          ] as never
        }
        pendingQuery={null}
        progress={null}
        loading={false}
        loadingOlder={false}
        hasOlderTurns={false}
        error={null}
        onSelectConversation={vi.fn()}
        onLoadOlder={vi.fn()}
        onSend={async () => undefined}
        onCancel={async () => undefined}
      />,
    );
    expect(markup).not.toContain("잔여 장소");
    expect(markup).not.toContain('aria-label="추천 장소"');
    expect(markup).toContain("조건을 넓히거나 바꿔 보세요.");
    expect(markup).not.toContain("여행지 추천을 마치지 못했어요");
  });

  it("keeps suggested quick chips aligned with backend AI supported scope without blocked keywords", () => {
    const render = (activeExplorationId: string | null) => renderToStaticMarkup(
      <JourneyChatInterface
        explorations={[]}
        activeExplorationId={activeExplorationId}
        turns={[]}
        pendingQuery={null}
        progress={null}
        loading={false}
        loadingOlder={false}
        hasOlderTurns={false}
        error={null}
        onSelectConversation={vi.fn()}
        onLoadOlder={vi.fn()}
        onSend={async () => undefined}
        onCancel={async () => undefined}
      />,
    );

    // 빈 시작 화면에는 예시 질문만 두고 입력창 칩은 숨긴다.
    expect(render(null)).not.toContain("근처 전통시장도 함께 넣어줘");
    const markup = render("exp-1");
    expect(markup).toContain("근처 전통시장도 함께 넣어줘");
    expect(markup).toContain("도보로 걷기 편한 동선으로 바꿔줘");
    expect(markup).not.toContain("역사 해설이 있는 명소 위주로 볼래");
    expect(markup).not.toContain("주변 맛집도 함께 알려줘");
    expect(markup).not.toContain("대중교통으로 가기 편해?");
  });

  it("renders backend uppercase DefaultPlanAuthorityGate concept codes in NeedState chips", () => {
    const markup = renderToStaticMarkup(
      <JourneyChatInterface
        explorations={[]}
        activeExplorationId="exp-1"
        turns={
          [
            {
              turnId: "turn-1",
              query: "전주 한옥과 전통시장 코스",
              createdAt: "2026-12-03T00:00:00Z",
              runId: "run-1",
              response: {
                status: "COMPLETED",
                outcome: "PROPOSAL",
                summary: "전주 코스를 준비했어요.",
                board: {
                  resources: [
                    {
                      ref: { type: "REGION", id: "kr-45-jeonju" },
                      title: "전주",
                    },
                  ],
                  candidates: [],
                },
                proposal: null,
                clarification: null,
                error: null,
                needState: {
                  where: ["kr-45-jeonju"],
                  what: ["HANOK", "TRADITIONAL_MARKET", "WALKABLE"],
                },
              },
            },
          ] as never
        }
        pendingQuery={null}
        progress={null}
        loading={false}
        loadingOlder={false}
        hasOlderTurns={false}
        error={null}
        onSelectConversation={vi.fn()}
        onLoadOlder={vi.fn()}
        onSend={async () => undefined}
        onCancel={async () => undefined}
      />,
    );

    expect(markup).toContain("지역: 전주");
    expect(markup).toContain("한옥");
    expect(markup).toContain("전통시장");
    expect(markup).toContain("걷기 좋은 길");
  });
});

describe("creditNoticeText", () => {
  it("shows daily and monthly remaining together", async () => {
    const { creditNoticeText } = await import("./JourneyChatInterface");
    expect(creditNoticeText({ remainingMonthlyCredits: 11, monthlyLimit: 20, nextResetDate: "2027-01-01", dailyLimit: 5, remainingDailyCredits: 2 }))
      .toBe("오늘 2/5회 · 이번 달 11/20회 남음");
    expect(creditNoticeText({ remainingMonthlyCredits: 11, monthlyLimit: 20, nextResetDate: "2027-01-01", dailyLimit: 5, remainingDailyCredits: 0, dailyResetAt: null }))
      .toBe("오늘 추천 5회를 모두 썼어요 · 내일부터 다시 이용할 수 있어요");
    expect(creditNoticeText({ remainingMonthlyCredits: 11, monthlyLimit: 20, nextResetDate: "2027-01-01" }))
      .toBe("이번 달 11/20회 남음 · 2027-01-01 초기화");
  });
});
