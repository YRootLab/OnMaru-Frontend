import type { JourneyReactionType } from '../domain/journeyReaction';
import type { ConversationRepository } from './conversationRepository';

export type JourneyReactionInput = {
  explorationId: string;
  turnId: string;
  type: JourneyReactionType;
};

export type JourneyReactionReporter = {
  /** UI를 막지 않고 큐에 넣는다. 짧은 간격의 반응은 한 번에 전송된다. */
  report(input: JourneyReactionInput): void;
  /** 큐에 쌓인 반응을 즉시 보내고, 전송이 끝나면 resolve된다. */
  flush(): Promise<void>;
  /** 대기 중인 타이머를 정리하고 남은 반응을 보낸다. */
  dispose(): void;
};

type ReactionRepository = Pick<ConversationRepository, 'recordTurnReaction'>;

export function createJourneyReactionReporter(options: {
  repository: ReactionRepository;
  flushDelayMs?: number;
  createEventId?: () => string;
}): JourneyReactionReporter {
  const flushDelayMs = options.flushDelayMs ?? 1500;
  const createEventId = options.createEventId ?? (() => crypto.randomUUID());
  const queue: Array<JourneyReactionInput & { eventId: string }> = [];
  let timer: ReturnType<typeof setTimeout> | null = null;
  let chain: Promise<void> = Promise.resolve();

  const clearTimer = () => {
    if (timer !== null) {
      clearTimeout(timer);
      timer = null;
    }
  };

  const flush = (): Promise<void> => {
    clearTimer();
    const batch = queue.splice(0);
    // 반응 전송 실패는 무시한다(issue #475: 실패해도 UI를 막지 않는다). 전송은 순서대로 이어진다.
    chain = chain.then(async () => {
      for (const item of batch) {
        try {
          await options.repository.recordTurnReaction({
            explorationId: item.explorationId,
            turnId: item.turnId,
            eventId: item.eventId,
            type: item.type,
          });
        } catch {
          // 의도적으로 삼킨다. 분석용 이벤트이므로 사용자 흐름에 영향을 주지 않는다.
        }
      }
    });
    return chain;
  };

  return {
    report(input) {
      queue.push({ ...input, eventId: createEventId() });
      if (timer === null) {
        timer = setTimeout(() => {
          timer = null;
          void flush();
        }, flushDelayMs);
      }
    },
    flush,
    dispose() {
      clearTimer();
      void flush();
    },
  };
}
