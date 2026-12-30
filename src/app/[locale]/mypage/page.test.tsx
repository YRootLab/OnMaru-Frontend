// @vitest-environment jsdom

import React from 'react';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { defaultSavedResourcesRepository as savedApi } from '@/features/saved-resources';
import MyPage from './page';
import { defaultMemberRepository } from '@/features/auth/public/member';
import { useAuthSessionStore } from '@/features/auth/public/session';
import { toast } from 'sonner';

vi.mock('next/navigation', async (importOriginal) => {
  const actual = await importOriginal<typeof import('next/navigation')>();
  return {
    ...actual,
    useRouter: () => ({
      push: vi.fn(),
      replace: vi.fn(),
    }),
  };
});

vi.mock('@/i18n/navigation', () => ({
  Link: ({ href, children, ...props }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) => (
    <a href={href} {...props}>{children}</a>
  ),
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
  }),
}));

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

vi.mock('@/features/auth', () => ({
  useAuth: () => ({
    user: {
      id: 'member-1',
      displayName: '길손',
      characterId: 'CHARACTER_01',
      backgroundId: 'BACKGROUND_01',
    },
    isLoading: false,
    isLoggedIn: true,
    logout: vi.fn(),
    deleteAccount: vi.fn(),
  }),
}));

vi.mock('@/design-system/components', () => ({
  ThemeModeSwitch: () => <div data-testid="theme-mode-switch" />,
}));

vi.mock('@/design-system/ThemeProvider', () => ({
  useOnmaruTheme: () => ({
    theme: {
      colors: {
        bg: { app: '#fff', card: '#f5f5f4', surface: '#ffffff' },
        text: { primary: '#111', secondary: '#666', muted: '#999', inverse: '#fff' },
        action: { primary: '#d4af37' },
      },
      borderRadius: { full: '9999px' },
    },
  }),
}));

vi.mock('@/features/journey-curator/api/journeyThreadsApi', () => ({
  defaultJourneyThreadsRepository: {
    listThreads: vi.fn().mockResolvedValue({ items: [] }),
  },
}));

vi.mock('@/features/visit-review/api/visitReviewApi', () => ({
  defaultVisitReviewRepository: {
    listReviews: vi.fn().mockResolvedValue({ items: [] }),
  },
}));

describe('MyPage 닉네임 수정 및 검증 연동 (OnMaru-backend#640)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    sessionStorage.setItem('onmaru_session_hint', '1');
    useAuthSessionStore.setState({ user: { id: 'member-1', displayName: '길손' } });
    const empty = { items: [], nextCursor: null, hasMore: false };
    vi.spyOn(savedApi, 'listPlaces').mockResolvedValue(empty);
    vi.spyOn(savedApi, 'listOdiiStories').mockResolvedValue(empty);
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: vi.fn().mockImplementation((query) => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    });
  });

  afterEach(() => {
    cleanup();
    sessionStorage.removeItem('onmaru_session_hint');
    useAuthSessionStore.getState().clear();
    vi.restoreAllMocks();
  });

  it('기록 필터를 바꿔도 프로필 초안은 유지하고 선택한 목록만 표시한다', async () => {
    render(<MyPage />);
    openProfileEdit();
    const input = screen.getByDisplayValue('길손');
    fireEvent.change(input, { target: { value: '여행길' } });
    fireEvent.click(screen.getByText('북마크', { selector: 'button' }));
    expect(screen.queryByText('마음에 담은 소리')).toBeNull();
    expect(await screen.findByText('다시 가고 싶은 장소에서 저장을 눌러 보세요.')).toBeTruthy();
    expect(screen.getByDisplayValue('여행길')).toBe(input);
    fireEvent.click(screen.getByText('전체', { selector: 'button' }));
    expect(await screen.findByText('다음 여행에 꺼내 볼 장소와 소리')).toBeTruthy();
    expect(screen.queryByText('북마크한 장소')).toBeNull();
  });

  it('소리와 장소 조회가 함께 실패하면 한 번에 다시 불러온다', async () => {
    vi.mocked(savedApi.listOdiiStories).mockRejectedValueOnce(new Error());
    vi.mocked(savedApi.listPlaces).mockRejectedValueOnce(new Error());
    render(<MyPage />);
    await screen.findByText(/담은 소리와 북마크 목록/);
    fireEvent.click(screen.getByText('다시 시도'));
    expect(await screen.findByText('다음 여행에 꺼내 볼 장소와 소리')).toBeTruthy();
  });

  it('소리 조회 실패를 빈 목록으로 표시하지 않고 재시도하면 해설로 연결한다', async () => {
    vi.mocked(savedApi.listOdiiStories).mockRejectedValueOnce(new Error()).mockResolvedValueOnce({
      items: [{ title: '함라 한옥마을', storyId: 'story1', resourceId: 'story1', resourceType: 'ODII_STORY',
        placeId: null, durationSeconds: 96, spotId: 'spot1', savedByMe: true, savedAt: '2026-12-30T00:00:00Z' }],
      nextCursor: null, hasMore: false,
    });
    render(<MyPage />);
    const retry = await screen.findByText('다시 시도');
    expect(screen.queryByText('다음 여행에 꺼내 볼 장소와 소리')).toBeNull();
    fireEvent.click(retry);
    expect((await screen.findByText('함라 한옥마을')).closest('a')?.getAttribute('href')).toBe('/sorimaru?stid=story1');
  });

  it('전체에서는 세 장소만 보이고 제목을 누르면 네 번째 장소까지 열린다', async () => {
    vi.mocked(savedApi.listPlaces).mockResolvedValue({
      items: ['서울이야기', '가봉반과', '전주 향교', '선운재'].map(name => ({
        name, placeId: name, resourceId: name, resourceType: 'PLACE' as const, savedByMe: true as const,
        category: '한옥', regionName: null, thumbnailUrl: null, savedAt: '2026-12-30T00:00:00Z',
      })),
      nextCursor: null, hasMore: false,
    });
    render(<MyPage />);
    expect(await screen.findByText('전주 향교')).toBeTruthy();
    expect(screen.queryByText('선운재')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: '북마크한 장소 전체 보기' }));
    expect(screen.getByText('선운재')).toBeTruthy();
  });

  function openProfileEdit() {
    const editBtn = screen.getByRole('button', { name: /프로필 변경/i });
    fireEvent.click(editBtn);
  }

  it('사용 가능한 새로운 닉네임 입력 시 확인 피드백이 표시되고 정상 저장된다', async () => {
    const checkSpy = vi
      .spyOn(defaultMemberRepository, 'checkNicknameAvailability')
      .mockResolvedValue({ available: true });
    const updateSpy = vi
      .spyOn(defaultMemberRepository, 'updateMyProfile')
      .mockResolvedValue({
        id: 'member-1',
        displayName: '새로운이름',
        characterId: 'CHARACTER_01',
        backgroundId: 'BACKGROUND_01',
      });
    const applyProfileSpy = vi.spyOn(useAuthSessionStore.getState(), 'applyProfile');

    render(<MyPage />);
    openProfileEdit();

    const input = screen.getByPlaceholderText('2~20자 닉네임');
    fireEvent.change(input, { target: { value: '새로운이름' } });

    await waitFor(() => {
      expect(checkSpy).toHaveBeenCalledWith('새로운이름');
    });

    expect(await screen.findByText('사용 가능한 닉네임입니다.')).toBeDefined();

    const saveBtn = screen.getByRole('button', { name: '저장' });
    expect((saveBtn as HTMLButtonElement).disabled).toBe(false);
    fireEvent.click(saveBtn);

    await waitFor(() => {
      expect(updateSpy).toHaveBeenCalledWith({
        displayName: '새로운이름',
        characterId: 'CHARACTER_01',
        backgroundId: 'BACKGROUND_01',
      });
      expect(applyProfileSpy).toHaveBeenCalled();
      expect(toast.success).toHaveBeenCalledWith('프로필을 변경했어요.');
    });
  });

  it('이미 사용 중인 닉네임(available: false) 입력 시 저장 버튼이 비활성화되고 안내 메시지를 표시한다', async () => {
    vi.spyOn(defaultMemberRepository, 'checkNicknameAvailability').mockResolvedValue({
      available: false,
    });
    const updateSpy = vi.spyOn(defaultMemberRepository, 'updateMyProfile');

    render(<MyPage />);
    openProfileEdit();

    const input = screen.getByPlaceholderText('2~20자 닉네임');
    fireEvent.change(input, { target: { value: '중복된이름' } });

    expect(await screen.findByText('이미 사용 중인 닉네임입니다.')).toBeDefined();

    const saveBtn = screen.getByRole('button', { name: '저장' });
    expect((saveBtn as HTMLButtonElement).disabled).toBe(true);
    fireEvent.click(saveBtn);

    expect(updateSpy).not.toHaveBeenCalled();
  });

  it('PATCH 409 NICKNAME_DUPLICATED 발생 시 저장을 성공 처리하지 않고 편집 폼을 유지한다', async () => {
    vi.spyOn(defaultMemberRepository, 'checkNicknameAvailability').mockResolvedValue({
      available: true,
    });
    vi.spyOn(defaultMemberRepository, 'updateMyProfile').mockRejectedValue({
      status: 409,
      code: 'NICKNAME_DUPLICATED',
      message: 'Nickname is already in use.',
    });

    render(<MyPage />);
    openProfileEdit();

    const input = screen.getByPlaceholderText('2~20자 닉네임');
    fireEvent.change(input, { target: { value: '경쟁중복이름' } });

    await screen.findByText('사용 가능한 닉네임입니다.');

    const saveBtn = screen.getByRole('button', { name: '저장' });
    fireEvent.click(saveBtn);

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith('이미 사용 중인 닉네임입니다.');
    });

    // 편집 모드가 닫히지 않고 여전히 열려 있어야 함
    expect(screen.getByPlaceholderText('2~20자 닉네임')).toBeDefined();
    expect(await screen.findByText('이미 사용 중인 닉네임입니다. 다른 닉네임을 입력해 주세요.')).toBeDefined();
  });
});
