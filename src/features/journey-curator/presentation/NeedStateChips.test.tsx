vi.mock('next-intl', () => ({ useLocale: () => 'ko' }));
// @vitest-environment jsdom
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import JourneyChatInterface from './JourneyChatInterface';
import type { ExplorationTurn } from '../domain/conversation';

const turn: ExplorationTurn = {
  turnId: 'turn-1',
  query: '서울에서 조용한 사찰을 찾고 싶어요',
  createdAt: '2026-12-03T00:00:00.000Z',
  runId: 'run-1',
  response: {
    status: 'COMPLETED',
    outcome: 'PROPOSAL',
    summary: '조건에 맞는 장소를 찾았어요.',
    board: {
      resources: [{ ref: { type: 'REGION', id: 'kr-11' }, title: '서울' }],
      candidates: [],
    } as never,
    proposal: null,
    clarification: null,
    error: null,
    needState: { where: ['kr-11'], what: ['concept:temple', 'concept:unknown'] },
  },
};

describe('NeedStateChips', () => {
  it('shows safe labels and lets the user edit a condition through the existing send flow', async () => {
    const onSend = vi.fn().mockResolvedValue(undefined);
    render(
      <JourneyChatInterface
        explorations={[]}
        activeExplorationId="exp-1"
        turns={[turn]}
        pendingQuery={null}
        progress={null}
        loading={false}
        loadingOlder={false}
        hasOlderTurns={false}
        error={null}
        onSelectConversation={vi.fn()}
        onLoadOlder={vi.fn()}
        onSend={onSend}
        onCancel={vi.fn().mockResolvedValue(undefined)}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: '도움이 되었어요' }));
    expect(screen.queryByRole('button', { name: '도움이 되었어요' })).toBeNull();
    expect(screen.queryByRole('button', { name: '아쉬워요' })).toBeNull();
    expect(screen.getByRole('button', { name: '답변 복사하기' })).toBeTruthy();

    expect(screen.getByText('지역: 서울')).toBeTruthy();
    expect(screen.getByText('사찰')).toBeTruthy();
    expect(document.body.textContent).not.toContain('concept:');
    expect(document.body.textContent).not.toContain('kr-11');

    fireEvent.click(screen.getByRole('button', { name: '지역: 서울 조건 수정' }));
    const input = screen.getByRole('textbox', { name: '여행 질문' }) as HTMLInputElement;
    expect(input.value).toBe('서울 말고 ');
    fireEvent.change(input, { target: { value: '서울 말고 부산으로 바꿔줘' } });
    fireEvent.click(screen.getByRole('button', { name: '보내기' }));

    await waitFor(() => expect(onSend).toHaveBeenCalledWith('서울 말고 부산으로 바꿔줘'));
  });
});
