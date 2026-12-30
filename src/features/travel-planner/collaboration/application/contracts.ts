export type Proof = { stopId: string; sessionId: string; leaseId: string };
export type Lease = { stopId: string; holderId: string; expiresAt: string };
export type Invitation = { id: string; token: string; expiresAt: string };
export type Member = { memberId: string; displayName: string; online: boolean; role: string };
export type Management = { type: 'leave' | 'close' } | { type: 'remove' | 'transfer'; memberId: string };
export type MemoInput = {
  opId: string;
  expectedMemoVersion: number;
  text: string | null;
  sessionId: string;
  leaseId: string;
};
export type Change = { revision: number; actorId: string; createdAt: string; changedDayIds: string[] };
export interface Collaboration {
  issued?(room: string): Pick<Invitation, 'id' | 'expiresAt'>[];
  members(room: string): Promise<{ members: Member[]; owner: boolean }>;
  manage(room: string, action: Management): Promise<void>;
  memo(plan: string, stop: string, body: MemoInput): Promise<void>;
  list(plan: string): Promise<Lease[]>;
  changes(plan: string, after: number): Promise<{ items: Change[]; hasMore: boolean }>;
  invite(room: string): Promise<Invitation>;
  revoke(room: string, id: string): Promise<void>;
  join(token: string): Promise<{ planId: string; alreadyMember: boolean }>;
  reserve(plan: string, proof: Proof, renew: boolean): Promise<void>;
  release(plan: string, proof: Proof): Promise<void>;
}

export function validToken(token: unknown): token is string {
  return typeof token === 'string' && /^[A-Za-z0-9_-]{43,64}$/.test(token);
}
