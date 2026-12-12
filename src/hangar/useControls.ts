import { useState, useRef, useEffect } from 'react';
function chime(audio: AudioContext, travel = false) {
  const t = audio.currentTime;
  const pitches = travel ? [246.94, 369.99, 493.88] : [653, 980];
  pitches.forEach((frequency, i) => {
    const t0 = t + i * (travel ? 0.075 : 0.03);
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime(0.04, t0 + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + (travel ? 0.31 : 0.1));
    oscillator.connect(gain).connect(audio.destination);
    oscillator.start(t0);
    oscillator.stop(t0 + 0.34);
  });
}

export function useControls() {
  const audio = useRef<AudioContext>();
  const [sound, setSound] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setPaused(media.matches);
    sync();
    media.addEventListener('change', sync);
    return () => {
      media.removeEventListener('change', sync);
      void audio.current?.close();
      audio.current = undefined;
    };
  }, []);
  async function toggleSound() {
    try {
      audio.current ??= new AudioContext();
      await audio.current.resume();
      if (!sound) chime(audio.current);
      setSound(!sound);
    } catch {
      setUnavailable(true);
    }
  }
  function cue(travel = false) {
    if (sound && audio.current) chime(audio.current, travel);
  }
  return { paused, sound, unavailable, toggleSound, togglePause: () => setPaused((value) => !value), cue };
}
