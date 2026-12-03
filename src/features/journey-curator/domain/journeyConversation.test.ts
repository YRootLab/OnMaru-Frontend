import { describe, expect, it } from 'vitest';
import {
  composeClarificationFollowUpQuery,
  getJourneyStageMessage,
  normalizeClarificationAnswer,
} from './journeyConversation';

describe('getJourneyStageMessage', () => {
  it('uses the public v1.3 copy for evidence selection and generation', () => {
    expect(getJourneyStageMessage('SELECTING_EVIDENCE')).toBe('관련 정보를 비교해 근거를 고르고 있어요.');
    expect(getJourneyStageMessage('GENERATING')).toBe('찾은 정보를 바탕으로 여정을 정리하고 있어요.');
  });

  it('keeps an unsupported stage in a safe generic progress state', () => {
    expect(getJourneyStageMessage('FUTURE_STAGE')).toBe('여정을 준비하고 있어요.');
  });
});

describe('composeClarificationFollowUpQuery', () => {
  it('combines the initial theme query when replying to an unresolved clarification turn', () => {
    const query = composeClarificationFollowUpQuery({
      query: '대전에서 말이야',
      hasConfirmedBoard: false,
      turns: [
        {
          query: '숲과 정원이 어우러져 고즈넉하게 머물기 좋은 한옥 숙소 여정',
          response: {
            status: 'COMPLETED',
            outcome: 'CLARIFICATION_REQUIRED',
            summary: null,
            board: null,
            proposal: null,
            clarification: null,
            error: null,
          },
        },
      ],
    });

    expect(query).toBe('숲과 정원이 어우러져 고즈넉하게 머물기 좋은 한옥 숙소 여정 (대전에서 말이야)');
  });

  it('keeps follow-up queries unchanged once a board or proposal already exists', () => {
    const query = composeClarificationFollowUpQuery({
      query: '근처 전통시장도 함께 넣어줘',
      hasConfirmedBoard: true,
      turns: [
        {
          query: '전주 한옥마을 여행',
          response: {
            status: 'COMPLETED',
            outcome: 'INITIAL_BOARD',
            summary: '요약',
            board: null,
            proposal: null,
            clarification: null,
            error: null,
          },
        },
      ],
    });

    expect(query).toBe('근처 전통시장도 함께 넣어줘');
  });
});

describe('normalizeClarificationAnswer', () => {
  it('enforces choiceId=null and non-empty text for backend ExplorationController compatibility', () => {
    const answer = normalizeClarificationAnswer({
      latestRun: {
        status: 'COMPLETED',
        outcome: 'CLARIFICATION_REQUIRED',
        clarification: {
          id: 'region',
          reason: 'REGION_MISSING',
          question: '어느 지역을 둘러보고 싶으신가요?',
          choices: [{ id: 'c-jeonju', label: '전주', regionCode: 'kr-45-jeonju' }],
          allowFreeText: true,
        },
      },
      answer: {
        clarificationId: 'region',
        optionId: 'c-jeonju',
        choiceId: 'c-jeonju',
        text: null,
      },
      fallbackText: '전주',
    });

    expect(answer).toEqual({
      clarificationId: 'region',
      optionId: 'c-jeonju',
      choiceId: null,
      text: '전주',
    });
  });

  it('omits clarificationAnswer when clarificationId is stale or round limit is reached', () => {
    expect(
      normalizeClarificationAnswer({
        latestRun: {
          status: 'COMPLETED',
          outcome: 'CLARIFICATION_REQUIRED',
          clarification: {
            id: 'current-id',
            reason: 'REGION_MISSING',
            question: '어느 지역?',
            choices: [],
            allowFreeText: true,
          },
        },
        answer: { clarificationId: 'stale-id', choiceId: null, text: '서울' },
        fallbackText: '서울',
      }),
    ).toBeUndefined();

    expect(
      normalizeClarificationAnswer({
        latestRun: {
          status: 'COMPLETED',
          outcome: 'CLARIFICATION_REQUIRED',
          clarification: {
            id: 'current-id',
            reason: 'SEMANTIC_LOSS',
            question: '조건을 알려주세요',
            choices: [],
            allowFreeText: true,
            round: 3,
            maxRounds: 3,
          },
        },
        fallbackText: '서울 한옥',
      }),
    ).toBeUndefined();
  });
});
