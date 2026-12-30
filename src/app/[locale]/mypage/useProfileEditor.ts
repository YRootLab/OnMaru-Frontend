import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { isOnmaruApiError } from '@/shared/api/errors';

type Profile = { displayName: string; characterId?: string; backgroundId?: string };

interface ProfileActions<T> {
  checkNicknameAvailability: (name: string) => Promise<{ available: boolean }>;
  updateMyProfile: (input: Profile) => Promise<T>;
  applyProfile: (profile: T) => void;
  login: () => void;
}

export function useProfileEditor<T>(
  user: Profile | null | undefined,
  { checkNicknameAvailability, updateMyProfile, applyProfile, login }: ProfileActions<T>,
) {
  const [editingProfile, setEditingProfile] = useState(false);
  const [draftName, setDraftName] = useState('');
  const [draftCharacter, setDraftCharacter] = useState('');
  const [draftBackground, setDraftBackground] = useState('');
  const [profileSaving, setProfileSaving] = useState(false);
  const [isCheckingNickname, setIsCheckingNickname] = useState(false);
  const [nicknameAvailable, setNicknameAvailable] = useState<boolean | null>(null);
  const [nicknameFeedback, setNicknameFeedback] = useState<{ text: string; isError: boolean } | null>(null);

  useEffect(() => {
    if (!editingProfile) return;
    const trimmed = draftName.trim();
    const currentName = user?.displayName?.trim() || '';

    // 본인 닉네임과 동일한 경우
    if (trimmed === currentName) {
      setIsCheckingNickname(false);
      setNicknameAvailable(true);
      setNicknameFeedback(null);
      return;
    }

    const len = Array.from(trimmed).length;
    if (len === 0) {
      setIsCheckingNickname(false);
      setNicknameAvailable(null);
      setNicknameFeedback(null);
      return;
    }

    if (len < 2 || len > 20) {
      setIsCheckingNickname(false);
      setNicknameAvailable(false);
      setNicknameFeedback({
        text: '닉네임은 2자 이상 20자 이하로 입력해 주세요.',
        isError: true,
      });
      return;
    }

    setIsCheckingNickname(true);
    setNicknameFeedback(null);
    let cancelled = false;

    const timer = setTimeout(async () => {
      try {
        const res = await checkNicknameAvailability(trimmed);
        if (cancelled) return;
        setIsCheckingNickname(false);
        if (res.available) {
          setNicknameAvailable(true);
          setNicknameFeedback({
            text: '사용 가능한 닉네임입니다.',
            isError: false,
          });
        } else {
          setNicknameAvailable(false);
          setNicknameFeedback({
            text: '이미 사용 중인 닉네임입니다.',
            isError: true,
          });
        }
      } catch (err) {
        if (cancelled) return;
        setIsCheckingNickname(false);
        if (isOnmaruApiError(err)) {
          if (err.status === 400 || err.code === 'VALIDATION_ERROR') {
            setNicknameAvailable(false);
            setNicknameFeedback({
              text: '닉네임 형식이 올바르지 않습니다. (2~20자)',
              isError: true,
            });
            return;
          }
          if (err.status === 401 || err.code === 'AUTH_REQUIRED') {
            setNicknameAvailable(false);
            setNicknameFeedback({
              text: '로그인 세션이 만료되었습니다.',
              isError: true,
            });
            return;
          }
        }
        setNicknameAvailable(null);
      }
    }, 300);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [draftName, editingProfile, user?.displayName, checkNicknameAvailability]);

  function startEditing() {
    if (!user) return;
    setDraftName(user.displayName || '');
    setDraftCharacter(user.characterId || 'CHARACTER_01');
    setDraftBackground(user.backgroundId || 'BACKGROUND_01');
    setNicknameAvailable(true);
    setNicknameFeedback(null);
    setIsCheckingNickname(false);
    setEditingProfile(true);
  }

  async function saveProfile() {
    if (
      !(draftName.trim().length >= 2 && draftName.trim().length <= 20) ||
      nicknameAvailable === false ||
      isCheckingNickname
    ) {
      return;
    }
    setProfileSaving(true);
    try {
      const updated = await updateMyProfile({
        displayName: draftName.trim(),
        characterId: draftCharacter || undefined,
        backgroundId: draftBackground || undefined,
      });
      applyProfile(updated);
      toast.success('프로필을 변경했어요.');
      setEditingProfile(false);
    } catch (err) {
      console.error('[MyPage] 프로필 변경 실패:', err);
      if (isOnmaruApiError(err)) {
        if (err.status === 409 || err.code === 'NICKNAME_DUPLICATED') {
          setNicknameAvailable(false);
          setNicknameFeedback({
            text: '이미 사용 중인 닉네임입니다. 다른 닉네임을 입력해 주세요.',
            isError: true,
          });
          toast.error('이미 사용 중인 닉네임입니다.');
          return;
        }
        if (err.status === 400 || err.code === 'VALIDATION_ERROR') {
          toast.error('닉네임 형식이 올바르지 않습니다. (2~20자)');
          return;
        }
        if (err.status === 401 || err.code === 'AUTH_REQUIRED') {
          toast.error('로그인 세션이 만료되었습니다. 다시 로그인해 주세요.');
          login();
          return;
        }
        if (err.status === 403 || err.code === 'CSRF_INVALID') {
          toast.error('보안 검증에 실패했습니다. 다시 시도해 주세요.');
          return;
        }
      }
      toast.error('프로필 변경에 실패했어요. 잠시 후 다시 시도해주세요.');
    } finally {
      setProfileSaving(false);
    }
  }

  return {
    editingProfile, startEditing, cancelEditing: () => setEditingProfile(false), saveProfile,
    draftName, setDraftName, draftCharacter, setDraftCharacter, draftBackground, setDraftBackground,
    profileSaving, isCheckingNickname, nicknameAvailable, nicknameFeedback,
  };
}

export type ProfileEditor = ReturnType<typeof useProfileEditor>;
