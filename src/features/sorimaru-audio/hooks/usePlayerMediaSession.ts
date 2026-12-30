import { useEffect, type RefObject } from 'react';
import type { SorimaruStoryDetail } from '../domain/sorimaruStory';

const hasMediaSession = () => typeof navigator !== 'undefined' && 'mediaSession' in navigator;

export function updateMediaPosition(audio: HTMLAudioElement) {
  if (hasMediaSession() && audio.duration && !isNaN(audio.duration)) {
    try {
      navigator.mediaSession.setPositionState({
        duration: audio.duration,
        playbackRate: audio.playbackRate,
        position: audio.currentTime,
      });
    } catch {
      // Browsers can reject positions while the source is changing.
    }
  }
}

interface MediaSessionOptions {
  currentStory: SorimaruStoryDetail | null;
  isPlaying: boolean;
  setIsPlaying: (playing: boolean) => void;
  audioRef: RefObject<HTMLAudioElement | null>;
  seekTo: (seconds: number) => void;
}

export function usePlayerMediaSession({
  currentStory, isPlaying, setIsPlaying, audioRef, seekTo,
}: MediaSessionOptions) {
  useEffect(() => {
    if (!hasMediaSession() || !currentStory) return;

    navigator.mediaSession.metadata = new MediaMetadata({
      title: currentStory.title,
      artist: '온마루 문화해설사',
      album: currentStory.region.name || '온마루 소리마루',
      artwork: currentStory.imageUrl ? [{ src: currentStory.imageUrl, sizes: '512x512', type: 'image/jpeg' }] : [],
    });
  }, [currentStory]);


  useEffect(() => {
    if (!hasMediaSession()) return;
    navigator.mediaSession.playbackState = isPlaying ? 'playing' : 'paused';
  }, [isPlaying]);


  useEffect(() => {
    if (!hasMediaSession()) return;

    navigator.mediaSession.setActionHandler('play', () => setIsPlaying(true));
    navigator.mediaSession.setActionHandler('pause', () => setIsPlaying(false));
    navigator.mediaSession.setActionHandler('seekbackward', (details) => {
      const audio = audioRef.current;
      if (!audio) return;
      seekTo(Math.max(0, audio.currentTime - (details.seekOffset || 10)));
    });
    navigator.mediaSession.setActionHandler('seekforward', (details) => {
      const audio = audioRef.current;
      if (!audio) return;
      seekTo(Math.min(audio.duration || Infinity, audio.currentTime + (details.seekOffset || 10)));
    });

    return () => {
      navigator.mediaSession.setActionHandler('play', null);
      navigator.mediaSession.setActionHandler('pause', null);
      navigator.mediaSession.setActionHandler('seekbackward', null);
      navigator.mediaSession.setActionHandler('seekforward', null);
    };

  }, [setIsPlaying]);
}
