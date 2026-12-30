import { currentContentLanguage } from '@/shared/utils/apiLocale';
import { create } from 'zustand';
import { ScriptLine } from '@/features/sorimaru-audio/types/sorimaru.types';
import { sorimaruApiAdapter } from '@/features/sorimaru-audio/api/sorimaruApi';
import type { SorimaruRepository } from '@/features/sorimaru-audio/application/SorimaruRepository';
import type { SorimaruStoryDetail, SorimaruStorySummary } from '@/features/sorimaru-audio/domain/sorimaruStory';
import { parseScriptToLines } from '@/features/sorimaru-audio/utils/scriptParser';
import { toast } from 'sonner';
import { hasAuthenticatedUser, useAuthSessionStore } from '@/features/auth/public/session';
import { saveOdiiStory, unsaveOdiiStory } from '@/features/sorimaru-audio/api/odiiEngagementApi';
import { defaultSavedResourcesRepository } from '@/features/saved-resources';

let savedVersion = 0;
const pendingSaves = new Set<string>();
let session = 0;

interface SorimaruAudioState {
  currentStory: SorimaruStoryDetail | null;
  availableStories: SorimaruStorySummary[];
  detailById: Record<string, SorimaruStoryDetail>;
  detailStatusById: Record<string, 'loading' | 'success' | 'error'>;
  detailErrorById: Record<string, unknown>;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  activeScriptIndex: number;
  parsedScriptLines: ScriptLine[];
  selectedCategory: string;
  searchQuery: string;
  isBookmarked: boolean;
  savedStories: SorimaruStorySummary[];
  soundStatus: 'idle' | 'loading' | 'ready' | 'error';
  isPlayerExpanded: boolean;
  playbackRate: number;


  setAvailableStories: (stories: SorimaruStorySummary[]) => void;
  mergeAvailableStories: (stories: SorimaruStorySummary[]) => void;
  selectAndLoadStory: (
    summary: Pick<SorimaruStorySummary, 'storyId'>,
    intent?: 'select' | 'play',
    repository?: SorimaruRepository,
    owner?: symbol,
  ) => Promise<SorimaruStoryDetail | void>;
  cancelPendingDetailSelection: (owner: symbol) => void;
  setIsPlaying: (isPlaying: boolean) => void;
  setCurrentTime: (time: number) => void;
  setDuration: (duration: number) => void;
  setActiveScriptIndex: (index: number) => void;
  setSelectedCategory: (category: string) => void;
  setSearchQuery: (query: string) => void;
  toggleBookmark: () => void;
  hydrateSavedStories: () => Promise<void>;
  toggleSavedStory: (story: SorimaruStorySummary) => void;
  removeSavedStory: (storyId: string) => void;
  setIsPlayerExpanded: (isExpanded: boolean) => void;
  setPlaybackRate: (rate: number) => void;


  skipForward: (seconds?: number) => void;
  skipBackward: (seconds?: number) => void;
}

export const useSorimaruAudioStore = create<SorimaruAudioState>((set, get) => {
  const pendingDetails = new Map<string, Promise<SorimaruStoryDetail>>();
  let selectionGeneration = 0;
  let activeSelectionOwner: symbol | null = null;

  return ({
  currentStory: null,
  availableStories: [],
  detailById: {},
  detailStatusById: {},
  detailErrorById: {},
  isPlaying: false,
  currentTime: 0,
  duration: 300,
  activeScriptIndex: 0,
  parsedScriptLines: [],
  selectedCategory: '전체',
  searchQuery: '',
  isBookmarked: false,
  savedStories: [],
  soundStatus: 'idle',
  isPlayerExpanded: false,
  playbackRate: 1.0,

  setAvailableStories: (availableStories) => set({ availableStories }),
  mergeAvailableStories: (newStories) =>
    set((state) => {
      if (!newStories || newStories.length === 0) return state;
      const existingIds = new Set(state.availableStories.map((s) => s.storyId));
      const additions = newStories.filter((s) => !existingIds.has(s.storyId));
      if (additions.length === 0) return state;
      return { availableStories: [...state.availableStories, ...additions] };
    }),

  selectAndLoadStory: async (summary, intent = 'select', repository = sorimaruApiAdapter, owner) => {
    const storyId = summary.storyId;
    const generation = ++selectionGeneration;
    activeSelectionOwner = owner ?? null;
    const language = currentContentLanguage();
    const detailKey = language === 'ko-KR' ? storyId : language + ':' + storyId;
    let detail = get().detailById[detailKey];

    if (!detail) {
      let request = pendingDetails.get(detailKey);
      if (!request) {
        set((state) => ({
          detailStatusById: { ...state.detailStatusById, [storyId]: 'loading' },
          detailErrorById: { ...state.detailErrorById, [storyId]: undefined },
        }));
        request = repository.getStoryDetail(storyId, currentContentLanguage());
        pendingDetails.set(detailKey, request);
        void request.finally(() => {
          if (pendingDetails.get(detailKey) === request) pendingDetails.delete(detailKey);
        }).catch(() => undefined);
      }
      try {
        detail = await request;
        set((state) => ({
          detailById: { ...state.detailById, [detailKey]: detail },
          detailStatusById: { ...state.detailStatusById, [storyId]: 'success' },
          detailErrorById: { ...state.detailErrorById, [storyId]: undefined },
        }));
      } catch (error) {
        set((state) => ({
          detailStatusById: { ...state.detailStatusById, [storyId]: 'error' },
          detailErrorById: { ...state.detailErrorById, [storyId]: error },
        }));
        throw error;
      }
    }

    if (generation !== selectionGeneration) return;
    const transcriptLines: Array<{ text: string; timeSec?: number }> = [];
    for (const line of detail.transcript) {
      if (line.startTimeSeconds === undefined) {
        transcriptLines.push(...parseScriptToLines(line.text, detail.durationSeconds).map(({ text }) => ({ text })));
      } else {
        transcriptLines.push({ text: line.text, timeSec: line.startTimeSeconds });
      }
    }
    const timeStep = Math.max(1, detail.durationSeconds / transcriptLines.length);
    set({
      currentStory: detail,
      currentTime: 0,
      duration: detail.durationSeconds,
      activeScriptIndex: 0,
      parsedScriptLines: transcriptLines.map((line, index) => ({
        id: index + 1,
        timeSec: line.timeSec ?? Math.floor(index * timeStep),
        text: line.text,
      })),
      isPlaying: intent === 'play',
    });
    return detail;
  },
  cancelPendingDetailSelection: (owner) => {
    if (activeSelectionOwner !== owner) return;
    selectionGeneration += 1;
    activeSelectionOwner = null;
  },

  setIsPlaying: (isPlaying: boolean) => set({ isPlaying }),

  setCurrentTime: (time: number) => {
    const state = get();
    const currentLines = state.parsedScriptLines;
    let newScriptIdx = 0;
    for (let i = 0; i < currentLines.length; i++) {
      if (time >= currentLines[i].timeSec) {
        newScriptIdx = i;
      } else {
        break;
      }
    }
    set({ currentTime: time, activeScriptIndex: newScriptIdx });
  },

  setDuration: (duration: number) => set({ duration }),
  setActiveScriptIndex: (index: number) => set({ activeScriptIndex: index }),
  setSelectedCategory: (selectedCategory: string) => set({ selectedCategory }),
  setSearchQuery: (searchQuery: string) => set({ searchQuery }),
  toggleBookmark: () => set((state) => ({ isBookmarked: !state.isBookmarked })),
  hydrateSavedStories: async () => {
    const version = ++savedVersion;
    if (!hasAuthenticatedUser()) {
      set({ savedStories: [], soundStatus: 'idle' });
      return;
    }
    try {
      set({ soundStatus: 'loading' });
      const items = [];
      let cursor: string | undefined;
      do {
        const page = await defaultSavedResourcesRepository.listOdiiStories({ limit: 50, cursor });
        if (version !== savedVersion || !hasAuthenticatedUser()) return;
        items.push(...page.items);
        cursor = page.hasMore ? page.nextCursor ?? undefined : undefined;
      } while (cursor);
      set({ soundStatus: 'ready', savedStories: items.map((item) => ({
        storyId: item.storyId,
        title: item.title,
        audioTitle: item.title,
        category: '소리 이야기',
        region: { regionCode: '', name: '', level: '', parentRegionCode: null },
        coordinates: null,
        durationSeconds: item.durationSeconds ?? 0,
        imageUrl: null,
        linkedPlaceId: item.placeId,
        contentTags: [],
        savedByMe: true,
      })) });
    } catch {
      if (version === savedVersion) set({ soundStatus: 'error' });
    }
  },
  toggleSavedStory: (story) => {
    const saved = get().savedStories.some(item => item.storyId === story.storyId);
    void changeHeart(story.storyId, saved ? undefined : story);
  },
  removeSavedStory: (id) => { void changeHeart(id); },
  setIsPlayerExpanded: (isExpanded: boolean) => set({ isPlayerExpanded: isExpanded }),
  setPlaybackRate: (playbackRate: number) => set({ playbackRate }),

  skipForward: (seconds = 10) => {
    const state = get();
    const nextTime = Math.min(state.currentTime + seconds, state.duration);
    state.setCurrentTime(nextTime);
  },

  skipBackward: (seconds = 10) => {
    const state = get();
    const prevTime = Math.max(state.currentTime - seconds, 0);
    state.setCurrentTime(prevTime);
  },
  });
});


useAuthSessionStore.subscribe((next, previous) => {
  if (next.user?.id === previous.user?.id) return;
  session++;
  savedVersion++;
  pendingSaves.clear();
  useSorimaruAudioStore.setState({ savedStories: [], soundStatus: 'idle' });
});

async function changeHeart(id: string, story?: SorimaruStorySummary) {
  if (!hasAuthenticatedUser()) { toast.info('로그인해주세요.'); return; }
  if (pendingSaves.has(id)) return;
  pendingSaves.add(id);
  const owner = session;
  try {
    await (story ? saveOdiiStory(id) : unsaveOdiiStory(id));
    if (owner !== session) return;
    useSorimaruAudioStore.setState(({ savedStories }) => {
      const rest = savedStories.filter(item => item.storyId !== id);
      return { savedStories: story ? [{ ...story, savedByMe: true }, ...rest] : rest };
    });
    void useSorimaruAudioStore.getState().hydrateSavedStories();
  } catch {
    if (owner === session) toast.error('찜 상태를 저장하지 못했습니다.');
  } finally {
    if (owner === session) pendingSaves.delete(id);
  }
}
