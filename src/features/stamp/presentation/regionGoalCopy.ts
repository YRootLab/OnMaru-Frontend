export function getRegionGoalDescription(
  remainingRegions: number,
  requiredRegionCount: number,
): string {
  if (remainingRegions > 0) {
    return `서로 다른 권역의 한옥을 찾아보세요.\n새 권역 ${remainingRegions}곳을 더 방문하면 돼요.`;
  }

  return `${requiredRegionCount}개 권역 방문을 모두 달성했어요.\n팔도어보 획득 여부를 확인해 보세요.`;
}
