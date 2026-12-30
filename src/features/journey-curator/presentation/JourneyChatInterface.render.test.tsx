vi.mock('next-intl', () => ({ useLocale: () => 'ko' }));
// @vitest-environment jsdom
import { afterEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { ExplorationTurn } from "../domain/conversation";
import * as answers from "./chat/answerModel";
import JourneyChatInterface from "./JourneyChatInterface";

vi.mock("@/features/auth/public/session", () => ({ useAuthSessionStore: Object.assign(() => false, { subscribe: () => () => {} }) }));
vi.mock("@/features/map/public/stores", () => ({ useBookmarkSync: () => {} }));

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

it("keeps completed answers out of draft edits and still submits the current query", () => {
  const build = vi.spyOn(answers, "buildAnswerModel");
  const turns = Array.from({ length: 5 }, (_, i): ExplorationTurn => ({
    turnId: String(i), query: "여행 " + i, createdAt: "", runId: null,
    response: {
      status: "COMPLETED", outcome: "PROPOSAL", summary: "추천 " + i,
      needState: i === 0 ? { where: [], what: ["HANOK"] } : null,
      board: null, proposal: null, clarification: null, error: null,
    },
  }));
  const send = vi.fn().mockResolvedValue(true);
  render(
    <JourneyChatInterface
      explorations={[]} activeExplorationId="trip" turns={turns}
      pendingQuery={null} progress={null} loading={false} loadingOlder={false}
      hasOlderTurns={false} error={null} onSelectConversation={vi.fn()}
      onLoadOlder={vi.fn()} onSend={send} onCancel={vi.fn()}
    />,
  );
  expect(build).toHaveBeenCalledTimes(5);
  build.mockClear();
  const input = screen.getByLabelText("여행 질문");
  for (const value of ["서", "서울", "서울 ", "서울 한", "서울 한옥"]) {
    fireEvent.change(input, { target: { value } });
  }
  expect(build).toHaveBeenCalledTimes(0);
  fireEvent.click(screen.getByRole("button", { name: "보내기" }));
  expect(send).toHaveBeenCalledWith("서울 한옥");
  fireEvent.click(screen.getByLabelText("한옥 조건 수정"));
  expect((input as HTMLInputElement).value).toBe("한옥 말고 ");
  expect(document.activeElement).toBe(input);
});
