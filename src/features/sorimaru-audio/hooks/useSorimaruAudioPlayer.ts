import { useEffect, useRef } from 'react';
import { useSorimaruAudioStore } from '@/features/sorimaru-audio/store/useSorimaruAudioStore';
import { recordOdiiPlay } from '@/features/sorimaru-audio/api/odiiEngagementApi';
import { useStampListening } from '@/features/stamp/presentation/useStampListening';

const hasMediaSession = () => typeof navigator !== 'undefined' && 'mediaSession' in navigator;

export function useSorimaruAudioPlayer(trackStampRewards = false) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const recordedStoryRef = useRef<string | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);

  const currentStory = useSorimaruAudioStore((s) => s.currentStory);
  const listening = useStampListening(currentStory?.storyId, trackStampRewards);
  const isPlaying = useSorimaruAudioStore((s) => s.isPlaying);
  const setIsPlaying = useSorimaruAudioStore((s) => s.setIsPlaying);
  const setCurrentTime = useSorimaruAudioStore((s) => s.setCurrentTime);
  const setDuration = useSorimaruAudioStore((s) => s.setDuration);


  useEffect(() => {
    if (!audioRef.current && typeof window !== 'undefined') {
      const audio = new Audio();
      audioRef.current = audio;
    }

    const audio = audioRef.current;
    if (!audio) return;

    const handleTimeUpdate = () => {
      setCurrentTime(audio.currentTime);
      if (!audio.paused && !audio.ended) void listening.current?.report(audio.currentTime);
      if (hasMediaSession() && audio.duration && !isNaN(audio.duration)) {
        try {
          navigator.mediaSession.setPositionState({
            duration: audio.duration,
            playbackRate: audio.playbackRate,
            position: audio.currentTime,
          });
        } catch {

        }
      }
    };

    const handleLoadedMetadata = () => {
      if (audio.duration && !isNaN(audio.duration)) {
        setDuration(audio.duration);
      }
    };

    const handleEnded = () => {
      void listening.current?.report(audio.currentTime, true);
      setIsPlaying(false);
      setCurrentTime(0);
    };

    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.addEventListener('ended', handleEnded);

    return () => {
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('ended', handleEnded);
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
      setIsPlaying(false);
      audioContextRef.current?.close().catch(() => undefined);
      audioContextRef.current = null;
      analyserRef.current = null;
    };
  }, [listening, setCurrentTime, setDuration, setIsPlaying]);


  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (!currentStory?.audioUrl) {
      audio.pause();
      audio.removeAttribute('src');
      return;
    }

    if (audio.src !== currentStory.audioUrl) {
      audio.src = currentStory.audioUrl;
      audio.load();
    }
  }, [currentStory?.audioUrl]);

  useEffect(() => {
    const storyId = currentStory?.storyId;
    if (!isPlaying || !storyId || recordedStoryRef.current === storyId) return;
    recordedStoryRef.current = storyId;
    void recordOdiiPlay(storyId).catch(() => undefined);
  }, [currentStory?.storyId, isPlaying]);


  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    let cancelled = false;
    if (isPlaying && currentStory?.audioUrl) {
      audioContextRef.current?.resume().catch(() => undefined);
      const start = async () => {
        if (audio.ended) audio.currentTime = 0;
        await listening.current?.prepare(currentStory.storyId, audio.currentTime);
        if (!cancelled) await audio.play();
      };
      void start().catch(() => { if (!cancelled) setIsPlaying(false); });
    } else {
      audio.pause();
    }
    return () => { cancelled = true; };
  }, [currentStory?.audioUrl, currentStory?.storyId, isPlaying, listening, setIsPlaying]);


  const playbackRate = useSorimaruAudioStore((s) => s.playbackRate);
  useEffect(() => {
    const audio = audioRef.current;
    if (audio) {
      audio.playbackRate = playbackRate;
    }
  }, [playbackRate]);


  const seekTo = (seconds: number) => {
    const audio = audioRef.current;
    if (audio) {
      audio.currentTime = seconds;
      setCurrentTime(seconds);
    }
  };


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

  return {
    audioRef,
    analyserRef,
    seekTo,
  };
}
