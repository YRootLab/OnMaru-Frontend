import type { StampCollectionView, StampRewardProgress } from '../domain/models';
import { stampBookRewards } from '../domain/rewardRules';
import { getRegionGoalDescription } from './regionGoalCopy';
import { getStampDisplayOrder } from './stampArtwork';

function regionGoal({ summary, stamps }: StampCollectionView) {
  const requiredRegionCount = summary.requiredRegionCount || 5;
  const remaining = Math.max(requiredRegionCount - summary.visitedRegionCount, 0);
  const collected = (id: string) => stamps.some(stamp => stamp.id === id && stamp.collected);
  const description = remaining === 3 && collected('stamp_bukchon') && collected('stamp_eunpyeong')
    ? '북촌과 은평은 같은 서울 권역이에요.\n새 권역 세 곳을 더 찾아보세요.'
    : getRegionGoalDescription(remaining, requiredRegionCount);
  return { requiredRegionCount, description };
}

function giftLead(progress: StampRewardProgress | null, rewards: ReturnType<typeof stampBookRewards>) {
  if (!progress) return '함께한 날의 선물 확인하기 ›';
  const { remainingDays, next } = rewards;
  const detail = !remainingDays ? '방문 선물 확인하기'
    : remainingDays === 1 && next?.requiredDays === 30 ? '첫 선물까지 하루'
    : `다음 선물까지 ${remainingDays}일`;
  return `함께한 날 ${progress.visitDays}일 · ${detail} ›`;
}

function conditionAction({ next, applied }: ReturnType<typeof stampBookRewards>, nightCollected: boolean) {
  if (next?.state === 'AVAILABLE') return { target: 'gifts', label: `${next.requiredDays}일 선물 받기` } as const;
  if (applied) return { target: 'gifts', label: '눈웃음온이 프로필 적용 완료' } as const;
  if (nightCollected) return { target: 'areas', label: '다음 한옥 찾기' } as const;
  return { target: 'night', label: '달빛 야행인 획득 조건 보기' } as const;
}

export function stampBookModel(collection: StampCollectionView, progress: StampRewardProgress | null) {
  const stamps = collection.stamps.slice().sort((a, b) => getStampDisplayOrder(a.id) - getStampDisplayOrder(b.id));
  const nightStamp = stamps.find(stamp => stamp.id === 'stamp_night_hanok') ?? null;
  const rewards = stampBookRewards(progress);
  return {
    summary: collection.summary,
    stamps,
    nightStamp,
    goal: regionGoal(collection),
    applied: rewards.applied,
    cover: rewards.cover,
    giftLead: giftLead(progress, rewards),
    giftRatio: rewards.ratio,
    showApplied: rewards.applied && rewards.next?.state !== 'AVAILABLE',
    condition: conditionAction(rewards, Boolean(nightStamp?.collected)),
  };
}

export type StampBookModel = ReturnType<typeof stampBookModel>;
