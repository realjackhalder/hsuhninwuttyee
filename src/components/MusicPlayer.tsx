import { useEffect, useRef, useState } from "react";

interface MusicPlayerProps {
  compact?: boolean;
}

export function MusicPlayer({ compact = false }: MusicPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const timerRef = useRef<number | null>(null);

  // Romantic chord progression in F Major / D Minor: F, C, Dm, Bb (arpeggios)
  const notes = [
    [174.61, 220.0, 261.63, 349.23, 440.0],
    [130.81, 164.81, 196.0, 261.63, 329.63],
    [146.83, 174.61, 220.0, 293.66, 349.23],
    [116.54, 146.83, 174.61, 233.08, 293.66],
  ];

  const playChime = (freq: number, time: number) => {
    if (!audioCtxRef.current) return;
    const ctx = audioCtxRef.current;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, time);

    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.exponentialRampToValueAtTime(0.08, time + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 2.5);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(time);
    osc.stop(time + 2.5);
  };

  const startMusic = () => {
    if (!audioCtxRef.current) {
      const AudioContextClass =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      audioCtxRef.current = new AudioContextClass();
    }
    if (audioCtxRef.current.state === "suspended") {
      audioCtxRef.current.resume();
    }

    setIsPlaying(true);

    let chordIndex = 0;
    let noteIndex = 0;

    const playNext = () => {
      if (!audioCtxRef.current) return;
      const now = audioCtxRef.current.currentTime;
      const currentChord = notes[chordIndex];

      playChime(currentChord[noteIndex], now);

      noteIndex++;
      if (noteIndex >= currentChord.length) {
        noteIndex = 0;
        chordIndex = (chordIndex + 1) % notes.length;
      }

      timerRef.current = window.setTimeout(playNext, 420);
    };

    playNext();
  };

  const stopMusic = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setIsPlaying(false);
  };

  const toggleMusic = () => {
    if (isPlaying) {
      stopMusic();
    } else {
      startMusic();
    }
  };

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      if (audioCtxRef.current) audioCtxRef.current.close();
    };
  }, []);

  return (
    <button
      type="button"
      className={`music-btn ${compact ? "compact" : ""} ${isPlaying ? "playing" : ""}`}
      onClick={toggleMusic}
      title={isPlaying ? "Mute Romantic Music" : "Play Romantic Music"}
      aria-label={isPlaying ? "Mute romantic background music" : "Play romantic background music"}
      aria-pressed={isPlaying}
    >
      <span className="music-icon" aria-hidden="true">
        {isPlaying ? "🎵" : "🎶"}
      </span>
      <span className="music-text">
        {compact ? (isPlaying ? "Playing" : "Music") : isPlaying ? "Playing" : "Play Music"}
      </span>
      {isPlaying && (
        <div className="equalizer-bars" aria-hidden="true">
          <span className="bar bar-1"></span>
          <span className="bar bar-2"></span>
          <span className="bar bar-3"></span>
        </div>
      )}
    </button>
  );
}
