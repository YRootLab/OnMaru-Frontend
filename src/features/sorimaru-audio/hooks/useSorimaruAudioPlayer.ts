import { useEffect, useRef } from 'react';
import { useSorimaruAudioStore } from '@/features/sorimaru-audio/store/useSorimaruAudioStore';
import { recordOdiiPlay } from '@/features/sorimaru-audio/api/odiiEngagementApi';
import { useStampListening } from '@/features/stamp/presentation/useStampListening';
import { subscribeToAudio } from '../infrastructure/audioEvents';
import { updateMediaPosition, usePlayerMediaSession } from './usePlayerMediaSession';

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

    const unsubscribe = subscribeToAudio(audio, {
      setCurrentTime, setDuration, setIsPlaying, updateMediaPosition,
      report: (position, ended) => {
        const tracker = listening.current;
        if (ended) void tracker?.report(position, true);
        else void tracker?.report(position);
      },
    });

    return () => {
      unsubscribe();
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

  usePlayerMediaSession({ currentStory, isPlaying, setIsPlaying, audioRef, seekTo });

  return {
    audioRef,
    analyserRef,
    seekTo,
  };
}
