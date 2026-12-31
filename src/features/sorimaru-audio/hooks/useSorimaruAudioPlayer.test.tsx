// @vitest-environment jsdom

import { act, cleanup, fireEvent, render, renderHook, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { LocalMiniPlayer } from '@/private/core-ui/sorimaru/LocalMiniPlayer';
import { useSorimaruAudioStore } from '../store/useSorimaruAudioStore';
import { useSorimaruAudioPlayer } from './useSorimaruAudioPlayer';

const tracking = vi.hoisted(() => ({
  record: vi.fn(async () => undefined),
  listener: { current: { prepare: vi.fn(async () => {}), report: vi.fn() } },
}));
vi.mock('../api/odiiEngagementApi', () => ({ recordOdiiPlay: tracking.record }));
vi.mock('@/features/stamp/presentation/useStampListening', () => ({
  useStampListening: (_id: string, enabled: boolean) => enabled ? tracking.listener : { current: null },
}));
vi.mock('@/private/core-ui/sorimaru/SorimaruRoadview', () => ({ SorimaruRoadview: () => null }));
vi.mock('@/private/core-ui/sorimaru/PlayerTranscriptPanel', () => ({ PlayerTranscriptPanel: () => null }));
vi.mock('@/shared/hooks/useIsAppleDevice', () => ({ useIsAppleDevice: () => true }));

class FakeAudio extends EventTarget {
  src = '';
  currentTime = 0;
  duration = 90;
  paused = true;
  ended = false;
  playbackRate = 1;
  play = vi.fn(async () => { this.paused = false; });
  pause = vi.fn(() => { this.paused = true; });
  load = vi.fn();
  removeAttribute = vi.fn();
}

let audio: FakeAudio;
const actions = new Map<string, MediaSessionActionHandler | null>();
const position = vi.fn();

beforeEach(() => {
  audio = new FakeAudio();
  vi.stubGlobal('Audio', class { constructor() { return audio; } });
  vi.stubGlobal('MediaMetadata', class {});
  Object.defineProperty(navigator, 'mediaSession', { configurable: true, value: {
    setActionHandler: (name: string, handler: MediaSessionActionHandler | null) => actions.set(name, handler),
    setPositionState: position,
  } });
  useSorimaruAudioStore.setState({
    currentStory: {
      storyId: 's1', title: 'First', category: 'Story', audioTitle: 'Audio', transcript: [],
      audioUrl: 'https://example.test/audio.mp3', imageUrl: '/image.jpg', durationSeconds: 90,
      coordinates: null, linkedPlaceId: null, contentTags: [], savedByMe: false,
      region: { name: 'Seoul', regionCode: '11', level: 'city', parentRegionCode: null },
    },
    isPlaying: true,
  });
});

afterEach(() => {
  cleanup();
  Reflect.deleteProperty(navigator, 'mediaSession');
  actions.clear();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
  useSorimaruAudioStore.setState(useSorimaruAudioStore.getInitialState(), true);
});

it('keeps a single playback and reward session through panel changes, pause, seek and completion', async () => {
  const view = render(<LocalMiniPlayer />);
  await act(async () => {});
  expect(audio.play).toHaveBeenCalledTimes(1);
  expect(tracking.listener.current.prepare).toHaveBeenCalledWith('s1', 0);
  fireEvent.click(screen.getByText('대본 보기'));
  expect(document.body.dataset.sorimaruPlayerOpen).toBe('true');
  fireEvent.click(screen.getByRole('button', { name: '재생 속도 1배' }));
  expect(audio.playbackRate).toBe(1.25);
  act(() => {
    audio.currentTime = 20;
    audio.dispatchEvent(new Event('timeupdate'));
    actions.get('pause')?.({ action: 'pause' });
  });
  expect(position).toHaveBeenCalledWith({ duration: 90, playbackRate: 1.25, position: 20 });
  act(() => {
    actions.get('seekbackward')?.({ action: 'seekbackward' });
    audio.dispatchEvent(new Event('timeupdate'));
  });
  expect(audio.currentTime).toBe(10);
  await act(async () => { actions.get('play')?.({ action: 'play' }); });
  expect(tracking.record).toHaveBeenCalledExactlyOnceWith('s1');
  act(() => {
    audio.currentTime = 90;
    audio.ended = true;
    audio.dispatchEvent(new Event('ended'));
  });
  expect(useSorimaruAudioStore.getState()).toMatchObject({ currentTime: 0, isPlaying: false });
  view.unmount();
  audio.dispatchEvent(new Event('ended'));
  expect(tracking.listener.current.report.mock.calls).toEqual([[20], [90, true]]);
  expect([...actions.values()]).toEqual([null, null, null, null]);
  expect(document.body.dataset.sorimaruPlayerOpen).toBeUndefined();
  expect(audio.removeAttribute).toHaveBeenCalledWith('src');
});

it('cancels playback when unmounted while reward preparation is pending', async () => {
  let finish!: () => void;
  tracking.listener.current.prepare.mockImplementationOnce(() => new Promise<void>(resolve => { finish = resolve; }));
  const view = renderHook(() => useSorimaruAudioPlayer(true));
  view.unmount();
  await act(async () => { finish(); });
  expect(audio.play).not.toHaveBeenCalled();
});

vi.mock('next-intl', async () => {
  const intl = await vi.importActual<typeof import('next-intl')>('next-intl');
  const messages = (await import('../../../../messages/ko.json')).default;
  return { ...intl, useLocale: () => 'ko', useTranslations: (namespace: keyof typeof messages) =>
    intl.createTranslator({ locale: 'ko', messages, namespace }) };
});
