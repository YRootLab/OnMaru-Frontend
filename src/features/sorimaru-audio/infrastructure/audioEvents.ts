interface AudioEvents {
  setCurrentTime: (seconds: number) => void;
  setDuration: (seconds: number) => void;
  setIsPlaying: (playing: boolean) => void;
  report: (position: number, ended?: boolean) => void;
  updateMediaPosition: (audio: HTMLAudioElement) => void;
}

export function subscribeToAudio(audio: HTMLAudioElement, events: AudioEvents) {
  const { setCurrentTime, setDuration, setIsPlaying, report, updateMediaPosition } = events;
  const handleTimeUpdate = () => {
    setCurrentTime(audio.currentTime);
    if (!audio.paused && !audio.ended) report(audio.currentTime);
    updateMediaPosition(audio);
  };

  const handleLoadedMetadata = () => {
    if (audio.duration && !isNaN(audio.duration)) {
      setDuration(audio.duration);
    }
  };

  const handleEnded = () => {
    report(audio.currentTime, true);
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
  };
}
