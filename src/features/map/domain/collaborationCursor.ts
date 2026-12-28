import type { CursorState, Member } from "../collaboration/types";

/** CURSORS messages are incremental batches, not complete snapshots. */
export function mergeCursorBatch(
  current: CursorState[],
  batch: CursorState[],
  myMemberId: string | null,
  members: Member[],
): CursorState[] {
  const offlineMemberIds = new Set(
    members.filter((member) => !member.online).map((member) => member.memberId),
  );
  const merged = new Map(current.map((cursor) => [cursor.memberId, cursor]));

  if (myMemberId) merged.delete(myMemberId);

  for (const cursor of batch) {
    if (
      cursor.memberId === myMemberId ||
      offlineMemberIds.has(cursor.memberId) ||
      cursor.lat === null ||
      cursor.lng === null
    ) {
      merged.delete(cursor.memberId);
      continue;
    }
    merged.set(cursor.memberId, cursor);
  }

  return [...merged.values()];
}

export function removeMemberCursor(
  current: CursorState[],
  memberId: string,
): CursorState[] {
  const next = current.filter((cursor) => cursor.memberId !== memberId);
  return next.length === current.length ? current : next;
}
