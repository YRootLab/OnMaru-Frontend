// @vitest-environment jsdom
import React from 'react';
import { act, cleanup, fireEvent, render, renderHook, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import type { Collaboration } from './application/contracts';
import { Participants } from './presentation/Participants';
import { OnlineMembers } from '../presentation/OnlineMembers';
import { Join } from './presentation/Join';
import { Memo } from './presentation/Memo';
import { issued, remember } from './infrastructure/issued';
import { useReservation } from './presentation/useReservation';

const replace = vi.hoisted(() => vi.fn());
vi.mock('next/navigation', () => ({ useRouter: () => ({ replace }) }));
vi.mock('next-intl', () => ({ useLocale: () => 'ko' }));
vi.mock('@/features/auth', () => ({
  useAuth: () => ({ isLoading: false, isLoggedIn: true }),
}));

const token = 'a'.repeat(43);
function fixture(): Collaboration {
  return {
    members: vi.fn().mockResolvedValue({
      members: [{ memberId: 'me', displayName: '서연', role: 'OWNER', online: true }],
      owner: true,
    }),
    manage: vi.fn(),
    memo: vi.fn(),
    list: vi.fn().mockResolvedValue([]),
    changes: vi.fn().mockResolvedValue({ items: [], hasMore: false }),
    invite: vi.fn().mockResolvedValue({
      id: 'link',
      token,
      expiresAt: new Date(Date.now() + 60000).toISOString(),
    }),
    revoke: vi.fn().mockResolvedValue(undefined),
    join: vi.fn().mockResolvedValue({ planId: 'trip', alreadyMember: false }),
    reserve: vi.fn().mockResolvedValue(undefined),
    release: vi.fn().mockResolvedValue(undefined),
  };
}
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

it('can revoke a previous link without persisting its token or copying it again', async () => {
  vi.stubGlobal('React', React);
  const api = fixture();
  const link = await api.invite('room');
  remember('room', [link]);
  api.issued = issued;
  expect(issued('room')).toEqual([{ id: link.id, expiresAt: link.expiresAt }]);
  render(<Participants api={api} roomId="room" planId="trip" />);
  await screen.findByText('서연');
  fireEvent.click(screen.getByText('친구 초대'));
  fireEvent.click(screen.getByText(/만료 링크 해제/));
  await screen.findByText('초대 링크를 해제했어요.');
  expect(api.revoke).toHaveBeenCalledWith('room', link.id);
  remember('room', []);
});

it('opens an existing membership only after confirmation', async () => {
  vi.stubGlobal('React', React);
  const api = fixture();
  vi.mocked(api.join).mockResolvedValue({
    planId: 'trip',
    alreadyMember: true,
  });
  location.hash = 'invite=' + token;
  render(<Join api={api} />);
  fireEvent.click(await screen.findByText('참여하고 일정 열기'));
  await screen.findByText('이미 참여한 여행이에요');
  expect(replace).not.toHaveBeenCalled();
  fireEvent.click(screen.getByText('일정 열기'));
  expect(replace).toHaveBeenCalledWith('/ko/planner?planId=trip');
});

it('requires confirmation before transferring ownership', async () => {
  vi.stubGlobal('React', React);
  const api = fixture();
  vi.mocked(api.members).mockResolvedValue({
    owner: true,
    members: [{ memberId: 'friend', displayName: '동행', role: 'MEMBER', online: true }],
  });
  render(<Participants api={api} roomId="room" planId="trip" />);
  await screen.findByText('동행');
  fireEvent.click(screen.getByText('참여자 관리'));
  fireEvent.click(screen.getByText('방장 이관'));
  expect(api.manage).not.toHaveBeenCalled();
  await act(async () => fireEvent.click(screen.getByText('방장 이관')));
  expect(api.manage).toHaveBeenCalledWith('room', {
    type: 'transfer',
    memberId: 'friend',
  });
});

it('shows availability only after the selected lease clears', async () => {
  vi.stubGlobal('React', React);
  const api = fixture();
  vi.mocked(api.list).mockResolvedValueOnce([{ stopId: 'visit', holderId: 'me', expiresAt: 'later' }]);
  render(<Participants api={api} roomId="room" planId="trip" />);
  fireEvent.click(await screen.findByText('서연'));
  await screen.findByText('읽기 전용');
  fireEvent.click(screen.getByText('편집 상태 새로고침'));
  await screen.findByText(/편집을 마쳤어요/);
  expect(api.list).toHaveBeenCalledTimes(2);
});

it('sends versioned memo under lease and reuses the operation ID after response loss', async () => {
  vi.stubGlobal('React', React);
  const api = fixture(),
    refresh = vi.fn();
  vi.mocked(api.memo).mockRejectedValueOnce(Error()).mockResolvedValue(undefined);
  render(
    <Memo
      api={api}
      planId="trip"
      stop={{ stopId: 'stop', name: '전주', memoVersion: 0 }}
      proof={{ stopId: 'stop', leaseId: 'lease', sessionId: 'session' }}
      refresh={refresh}
    />,
  );
  fireEvent.change(screen.getByRole('textbox'), {
    target: { value: '일정 메모' },
  });
  fireEvent.click(screen.getByText('메모 저장'));
  await screen.findByText(/저장 여부를 확인하지/);
  expect(refresh).not.toHaveBeenCalled();
  await act(async () => {
    fireEvent.click(screen.getByText('저장 확인'));
  });
  const [first, second] = vi.mocked(api.memo).mock.calls;
  expect(first).toEqual(second);
  expect(first[2]).toMatchObject({
    sessionId: 'session',
    leaseId: 'lease',
    text: '일정 메모',
    expectedMemoVersion: 0,
  });
  expect(refresh).toHaveBeenCalledOnce();
});

it('retains the issued invitation when copy fails and revokes it on request', async () => {
  vi.stubGlobal('React', React);
  const api = fixture();
  const writeText = vi.fn().mockRejectedValueOnce(Error()).mockResolvedValue(undefined);
  Object.defineProperty(navigator, 'clipboard', {
    value: { writeText },
    configurable: true,
  });
  render(<Participants api={api} roomId="room" planId="trip" />);
  await screen.findByText('서연');
  fireEvent.click(screen.getByText('친구 초대'));
  fireEvent.click(screen.getByText('초대 링크 복사'));
  await screen.findByText(/클립보드 권한/);
  fireEvent.click(screen.getByText('초대 링크 복사'));
  await screen.findByText('초대 링크를 복사했어요.');
  expect(api.invite).toHaveBeenCalledTimes(1);
  expect(writeText).toHaveBeenCalledWith(location.origin + '/ko/planner/invite#invite=' + token);
  fireEvent.click(screen.getByText('나중에'));
  expect(replace).not.toHaveBeenCalled();
  fireEvent.click(screen.getByText('초대 링크 해제'));
  await screen.findByText('초대 링크를 해제했어요.');
  expect(api.revoke).toHaveBeenCalledWith('room', 'link');
});

it('shows only online members, puts self first and clears on disconnect', () => {
  vi.stubGlobal('React', React);
  const open = vi.fn();
  const members = ['강', '김', '이', '최', '윤'].map((displayName, i) => ({
    displayName, memberId: String(i), online: i !== 1, role: 'MEMBER' as const,
  }));
  const view = render(
    <OnlineMembers roster={{ roomId: 'room', self: '3', members }} disabled={false} open={open} />,
  );
  const button = screen.getByRole('button', { name: '동행 관리' });
  expect(button.textContent).toBe('나강이+1');
  fireEvent.click(button);
  expect(open).toHaveBeenCalledOnce();
  view.rerender(<OnlineMembers disabled={false} open={open} />);
  expect(button.textContent).toBe('동행 관리');
});

it('shows a member profile character when the server sends one', () => {
  vi.stubGlobal('React', React);
  const member = { role: 'MEMBER' as const, online: true };
  const { container } = render(
    <OnlineMembers
      roster={{ roomId: 'room', self: 'me', members: [
        { ...member, memberId: 'me', displayName: '나야' },
        { ...member, memberId: 'a', displayName: '우리', characterId: 'CHARACTER_04', backgroundId: 'BACKGROUND_03' },
      ] }}
      disabled={false}
      open={vi.fn()}
    />,
  );
  expect(container.querySelector('img')?.getAttribute('src')).toContain('character_04');
  expect(screen.getByRole('button').textContent).toBe('나');
});

it('keeps the member list without claiming zero people online when presence is unavailable', async () => {
  vi.stubGlobal('React', React);
  const api = fixture();
  render(<Participants api={api} roomId="room" planId="trip" />);
  await screen.findByText('서연');
  expect(screen.getByText('실시간 접속 상태를 확인할 수 없어요.')).toBeTruthy();
  expect(screen.queryByText(/명이 이 일정을 보고/)).toBeNull();
  expect(screen.queryByText(/오프라인/)).toBeNull();
});
it('updates the open participant panel when another editor joins or disconnects', async () => {
  vi.stubGlobal('React', React);
  const api = fixture();
  const member = {
    memberId: 'other',
    displayName: '동행',
    role: 'EDITOR',
    online: true,
  };
  const props = { api, roomId: 'room', planId: 'trip' };
  const view = render(<Participants {...props} liveMembers={[member]} />);
  await screen.findByText('친구 초대');
  expect(screen.getByText('접속 중')).toBeTruthy();
  view.rerender(<Participants {...props} liveMembers={[{ ...member, online: false }]} />);
  expect(screen.getByText('오프라인')).toBeTruthy();
  expect(screen.queryByText('접속 중')).toBeNull();
});

it('opens the creator’s own plan without consuming the invitation', async () => {
  vi.stubGlobal('React', React);
  const api = fixture();
  Object.defineProperty(navigator, 'clipboard', {
    value: { writeText: vi.fn() },
    configurable: true,
  });
  render(<Participants api={api} roomId="room" planId="trip" />);
  await screen.findByText('서연');
  fireEvent.click(screen.getByText('친구 초대'));
  fireEvent.click(screen.getByText('초대 링크 복사'));
  fireEvent.click(await screen.findByText('바로 이동'));
  expect(replace).toHaveBeenCalledWith('/ko/planner?planId=trip');
  expect(api.join).not.toHaveBeenCalled();
});

it('opens only a resolved trip after explicit acceptance', async () => {
  vi.stubGlobal('React', React);
  const api = fixture();
  location.hash = 'invite=' + token;
  render(<Join api={api} />);
  const join = await screen.findByText('참여하고 일정 열기');
  expect(api.join).not.toHaveBeenCalled();
  await act(async () => {
    fireEvent.click(join);
  });
  expect(api.join).toHaveBeenCalledWith(token);
  expect(replace).toHaveBeenCalledWith('/ko/planner?planId=trip');
});

it('renews the same proof, blocks saving on renewal failure and releases', async () => {
  vi.useFakeTimers();
  const api = fixture();
  const { result } = renderHook(() => useReservation(api, 'plan', 'session', 'visit'));
  await act(async () => {
    await vi.advanceTimersByTimeAsync(0);
  });
  const proof = result.current.leaseProofs[0];
  expect(api.reserve).toHaveBeenCalledWith('plan', proof, false);
  expect(result.current.editable).toBe(true);
  vi.mocked(api.reserve).mockRejectedValueOnce(Error());
  await act(async () => {
    await vi.advanceTimersByTimeAsync(10000);
  });
  expect(api.reserve).toHaveBeenLastCalledWith('plan', proof, true);
  expect(api.release).toHaveBeenCalledWith('plan', proof);
  expect(result.current.editable).toBe(false);
  expect(result.current.leaseProofs).toEqual([]);
});

it('keeps a conflicting visit read-only until retry succeeds and releases on unmount', async () => {
  const api = fixture();
  vi.mocked(api.reserve).mockRejectedValueOnce(Error());
  vi.mocked(api.list).mockResolvedValue([{ stopId: 'visit', holderId: 'other', expiresAt: 'later' }]);
  const { result, unmount } = renderHook(() => useReservation(api, 'plan', 'session', 'visit'));
  await act(async () => {
    await Promise.resolve();
  });
  expect(result.current.editable).toBe(false);
  expect(result.current.notice).toContain('읽기');
  await act(async () => result.current.retry());
  expect(result.current.editable).toBe(true);
  unmount();
  expect(api.release).toHaveBeenCalledOnce();
});
