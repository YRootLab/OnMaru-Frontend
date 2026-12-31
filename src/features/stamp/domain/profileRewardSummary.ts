import type { StampRewardCode, StampRewardProgress } from './models';
import { stampBookRewards } from './rewardRules';

const names: Record<StampRewardCode, string> = {
  smile_profile: '눈웃음온이 프로필',
  hanok_cover: '한옥마을 수결첩 표지',
  travel_postcard: '온이의 풍류 여행 엽서',
};

export function profileRewardSummary(progress: StampRewardProgress) {
  const { next, ratio, remainingDays } = stampBookRewards(progress);
  return {
    days: progress.visitDays,
    today: progress.creditedToday,
    next,
    ratio,
    remainingDays,
    name: next ? names[next.code] : '모든 선물을 모았어요',
    detail: !next ? '함께한 날은 계속 쌓여요' : next.state === 'AVAILABLE'
      ? '지금 받을 수 있어요' : `${remainingDays}일 더 함께하면 만나요`,
  };
}
