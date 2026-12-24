import { useEffect, useRef } from "react";

// Continuous looping Christmas music-box carol ("We Wish You a Merry Christmas" + "Jingle Bells" bridge)
// with gentle warm accompaniment chords and no pause/stop/start button.
interface NoteEvent {
  freq: number;
  ms: number;
  bass?: number;
}

const HOLIDAY_MELODY: NoteEvent[] = [
  // "We Wish You a Merry Christmas"
  { freq: 392.0, ms: 340, bass: 196.0 }, // G4
  { freq: 523.25, ms: 340, bass: 261.63 }, // C5
  { freq: 523.25, ms: 180 },
  { freq: 587.33, ms: 180 }, // D5
  { freq: 523.25, ms: 180 },
  { freq: 493.88, ms: 180 }, // B4
  { freq: 440.0, ms: 340, bass: 220.0 }, // A4
  { freq: 440.0, ms: 340 },
  { freq: 440.0, ms: 340 },
  { freq: 587.33, ms: 340, bass: 293.66 }, // D5
  { freq: 587.33, ms: 180 },
  { freq: 659.25, ms: 180 }, // E5
  { freq: 587.33, ms: 180 },
  { freq: 523.25, ms: 180 },
  { freq: 493.88, ms: 340, bass: 246.94 }, // B4
  { freq: 392.0, ms: 340, bass: 196.0 }, // G4
  { freq: 392.0, ms: 340 },
  { freq: 659.25, ms: 340, bass: 261.63 }, // E5
  { freq: 659.25, ms: 180 },
  { freq: 698.46, ms: 180 }, // F5
  { freq: 659.25, ms: 180 },
  { freq: 587.33, ms: 180 },
  { freq: 523.25, ms: 340, bass: 220.0 }, // C5
  { freq: 440.0, ms: 340 }, // A4
  { freq: 392.0, ms: 180, bass: 196.0 }, // G4
  { freq: 392.0, ms: 180 },
  { freq: 440.0, ms: 340, bass: 220.0 }, // A4
  { freq: 587.33, ms: 340, bass: 196.0 }, // D5
  { freq: 493.88, ms: 340, bass: 246.94 }, // B4
  { freq: 523.25, ms: 720, bass: 261.63 }, // C5

  // "Jingle Bells" chorus phrase
  { freq: 659.25, ms: 260, bass: 261.63 }, // E5
  { freq: 659.25, ms: 260 },
  { freq: 659.25, ms: 500, bass: 261.63 },
  { freq: 659.25, ms: 260, bass: 261.63 },
  { freq: 659.25, ms: 260 },
  { freq: 659.25, ms: 500, bass: 261.63 },
  { freq: 659.25, ms: 260, bass: 261.63 },
  { freq: 783.99, ms: 260 }, // G5
  { freq: 523.25, ms: 360, bass: 196.0 }, // C5
  { freq: 587.33, ms: 200 }, // D5
  { freq: 659.25, ms: 760, bass: 261.63 }, // E5

  { freq: 698.46, ms: 260, bass: 174.61 }, // F5
  { freq: 698.46, ms: 260 },
  { freq: 698.46, ms: 360, bass: 174.61 },
  { freq: 698.46, ms: 200 },
  { freq: 698.46, ms: 260, bass: 261.63 },
  { freq: 659.25, ms: 260 }, // E5
  { freq: 659.25, ms: 260 },
  { freq: 659.25, ms: 180 },
  { freq: 659.25, ms: 180 },
  { freq: 587.33, ms: 260, bass: 196.0 }, // D5
  { freq: 587.33, ms: 260 },
  { freq: 659.25, ms: 260 },
  { freq: 587.33, ms: 500, bass: 196.0 },
  { freq: 783.99, ms: 560, bass: 196.0 }, // G5
];

export function MusicPlayer() {
  const audioCtxRef = useRef<AudioContext | null>(null);
  const timerRef = useRef<number | null>(null);
  const startedRef = useRef(false);

  useEffect(() => {
    let disposed = false;

    const getOrCreateContext = (): AudioContext | null => {
      if (audioCtxRef.current && audioCtxRef.current.state === "closed") {
        audioCtxRef.current = null;
      }
      if (!audioCtxRef.current) {
        const AudioContextClass =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioContextClass) return null;
        audioCtxRef.current = new AudioContextClass();
      }
      return audioCtxRef.current;
    };

    const playNote = (ctx: AudioContext, event: NoteEvent, time: number) => {
      // Master bell melody (music box / celesta)
      const oscMain = ctx.createOscillator();
      const oscBell = ctx.createOscillator();
      const melodyGain = ctx.createGain();
      const bellGain = ctx.createGain();

      oscMain.type = "triangle";
      oscMain.frequency.setValueAtTime(event.freq, time);
      oscBell.type = "sine";
      oscBell.frequency.setValueAtTime(event.freq * 2, time);

      bellGain.gain.setValueAtTime(0.28, time);
      melodyGain.gain.setValueAtTime(0.0001, time);
      melodyGain.gain.linearRampToValueAtTime(0.22, time + 0.02);
      melodyGain.gain.exponentialRampToValueAtTime(0.0001, time + 1.25);

      oscMain.connect(melodyGain);
      oscBell.connect(bellGain);
      bellGain.connect(melodyGain);
      melodyGain.connect(ctx.destination);

      oscMain.start(time);
      oscBell.start(time);
      oscMain.stop(time + 1.3);
      oscBell.stop(time + 1.3);

      // Warm accompaniment bass chime on accented beats
      if (event.bass) {
        const bassOsc = ctx.createOscillator();
        const bassGain = ctx.createGain();
        bassOsc.type = "sine";
        bassOsc.frequency.setValueAtTime(event.bass, time);
        bassGain.gain.setValueAtTime(0.0001, time);
        bassGain.gain.linearRampToValueAtTime(0.11, time + 0.04);
        bassGain.gain.exponentialRampToValueAtTime(0.0001, time + 1.6);
        bassOsc.connect(bassGain);
        bassGain.connect(ctx.destination);
        bassOsc.start(time);
        bassOsc.stop(time + 1.65);
      }
    };

    const cleanupListeners = () => {
      window.removeEventListener("pointerdown", tryStart, true);
      window.removeEventListener("pointerup", tryStart, true);
      window.removeEventListener("click", tryStart, true);
      window.removeEventListener("touchstart", tryStart, true);
      window.removeEventListener("keydown", tryStart, true);
    };

    const beginMelodyLoop = (ctx: AudioContext) => {
      if (disposed || startedRef.current) return;
      startedRef.current = true;
      cleanupListeners();

      let idx = 0;
      const tick = () => {
        if (disposed || !audioCtxRef.current || audioCtxRef.current.state !== "running") {
          startedRef.current = false;
          return;
        }
        const event = HOLIDAY_MELODY[idx];
        playNote(ctx, event, ctx.currentTime);
        idx = (idx + 1) % HOLIDAY_MELODY.length;
        timerRef.current = window.setTimeout(tick, event.ms);
      };

      tick();
    };

    function tryStart() {
      if (disposed || startedRef.current) return;
      const ctx = getOrCreateContext();
      if (!ctx) return;

      if (ctx.state === "running") {
        beginMelodyLoop(ctx);
        return;
      }

      ctx
        .resume()
        .then(() => {
          if (!disposed && ctx.state === "running") {
            beginMelodyLoop(ctx);
          }
        })
        .catch(() => {
          // Keep listeners active until next user gesture
        });
    }

    // Attempt autoplay immediately
    tryStart();

    // Unlock smoothly on the very first user gesture anywhere on the page
    window.addEventListener("pointerdown", tryStart, { capture: true, passive: true });
    window.addEventListener("pointerup", tryStart, { capture: true, passive: true });
    window.addEventListener("click", tryStart, { capture: true, passive: true });
    window.addEventListener("touchstart", tryStart, { capture: true, passive: true });
    window.addEventListener("keydown", tryStart, { capture: true, passive: true });

    return () => {
      disposed = true;
      startedRef.current = false;
      cleanupListeners();
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      if (audioCtxRef.current) {
        const oldCtx = audioCtxRef.current;
        audioCtxRef.current = null;
        oldCtx.close().catch(() => {});
      }
    };
  }, []);

  return null;
}
