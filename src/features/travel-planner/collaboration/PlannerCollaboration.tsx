'use client';
import { api } from './infrastructure/api';
import { Participants, type TeamProps } from './presentation/Participants';
import { Memo, type MemoProps } from './presentation/Memo';
import { useReservation } from './presentation/useReservation';

export function PlannerCollaboration(props: TeamProps) {
  return <Participants key={props.roomId + props.planId} api={api} {...props} />;
}
export function TeamMemo(props: MemoProps) {
  return <Memo key={props.stop.stopId + ':' + props.stop.memoVersion} api={api} {...props} />;
}
export function useVisitLock(planId?: string, sessionId?: string, stopId?: string) {
  return useReservation(api, planId, sessionId, stopId);
}
