import { useCallback, useEffect, useRef, useState } from "react";
import { loadGardenBest, saveGardenBest } from "../utils/storage";
import { HeartIcon, LightsGarland, PuppyDoll, SuzyDoll } from "./Decor";

/* ─────────────────────────────────────────────────────────────
   Suzy's Flower Garden — the one and only game.
   Tap a flower (or any patch of snow) and the puppy runs there.
   Pick every flower, then the puppy carries the bouquet to Suzy.
   ───────────────────────────────────────────────────────────── */

const FLOWER_ICONS = ["🌷", "🌹", "🌼", "🌸", "🌻", "🌺", "🌷", "🌼"];

const FLOWER_NOTES = [
  "Every Christmas with you is my favorite one.",
  "You make ordinary days feel like magic.",
  "Your laugh is my favorite sound in the whole world.",
  "Even the puppies are jealous of how sweet you are.",
  "I love your sleepy eyes and your warm hands.",
  "Thank you for choosing me, every single day.",
  "Here's to another year of us, hand in hand.",
  "I love you, Suzy — Merry Christmas & Happy New Year!",
];

const TOTAL = FLOWER_ICONS.length;
const SUZY_SPOT = { x: 86, y: 84 };
const RUN_MS = 620;

interface Flower {
  id: number;
  icon: string;
  x: number; // percent of stage width
  y: number; // percent of stage height
  picked: boolean;
}

function makeFlowers(): Flower[] {
  const spots: Array<{ x: number; y: number }> = [];
  let guard = 0;
  while (spots.length < TOTAL && guard < 600) {
    guard += 1;
    const x = 8 + Math.random() * 80;
    const y = 30 + Math.random() * 50;
    const nearSuzy = x > 72 && y > 66;
    const crowded = spots.some((s) => Math.hypot((s.x - x) * 1.4, s.y - y) < 17);
    if (!nearSuzy && !crowded) spots.push({ x, y });
  }
  // Fallback grid if the random placement could not find room (tiny screens)
  while (spots.length < TOTAL) {
    const i = spots.length;
    spots.push({ x: 12 + (i % 4) * 22, y: 38 + Math.floor(i / 4) * 26 });
  }
  return spots.map((s, id) => ({ id, icon: FLOWER_ICONS[id], x: s.x, y: s.y, picked: false }));
}

export function FlowerPuppyGame({ onWin }: { onWin?: () => void }) {
  const [flowers, setFlowers] = useState<Flower[]>(makeFlowers);
  const [puppy, setPuppy] = useState({ x: 18, y: 78, facing: 1 as 1 | -1 });
  const [running, setRunning] = useState(false);
  const [moves, setMoves] = useState(0);
  const [pickedCount, setPickedCount] = useState(0);
  const [note, setNote] = useState("Tap a flower and the puppy will fetch it for Suzy. 🐾");
  const [done, setDone] = useState(false);
  const [best, setBest] = useState<number>(loadGardenBest);
  const [pops, setPops] = useState<Array<{ id: number; x: number; y: number; icon: string }>>([]);

  const busyRef = useRef(false);
  const timers = useRef<number[]>([]);
  const popId = useRef(0);

  const later = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timers.current.push(id);
  }, []);

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach((id) => window.clearTimeout(id));
  }, []);

  const runTo = useCallback((x: number, y: number, after?: () => void) => {
    setPuppy((p) => ({ x, y, facing: x < p.x - 0.5 ? -1 : x > p.x + 0.5 ? 1 : p.facing }));
    setRunning(true);
    later(() => {
      setRunning(false);
      after?.();
    }, RUN_MS);
  }, [later]);

  const finish = useCallback(
    (finalMoves: number) => {
      setNote("The puppy is delivering the whole bouquet to Suzy… 💐");
      runTo(SUZY_SPOT.x - 12, SUZY_SPOT.y, () => {
        setDone(true);
        setNote("Bouquet delivered! Merry Christmas & Happy New Year, Suzy! 🎄🎆");
        busyRef.current = false;
        onWin?.();
        if (!best || finalMoves < best) {
          setBest(finalMoves);
          saveGardenBest(finalMoves);
        }
      });
    },
    [best, onWin, runTo]
  );

  const handleFlower = (flower: Flower) => {
    if (busyRef.current || flower.picked || done) return;
    busyRef.current = true;
    const nextMoves = moves + 1;
    setMoves(nextMoves);
    runTo(flower.x, flower.y + 4, () => {
      const nextCount = pickedCount + 1;
      setFlowers((list) => list.map((f) => (f.id === flower.id ? { ...f, picked: true } : f)));
      setPickedCount(nextCount);
      setNote(FLOWER_NOTES[pickedCount % FLOWER_NOTES.length]);
      const id = (popId.current += 1);
      setPops((p) => [...p, { id, x: flower.x, y: flower.y, icon: flower.icon }]);
      later(() => setPops((p) => p.filter((q) => q.id !== id)), 900);
      if (nextCount === TOTAL) {
        finish(nextMoves);
      } else {
        busyRef.current = false;
      }
    });
  };

  const handleGround = (e: React.PointerEvent<HTMLDivElement>) => {
    if (busyRef.current || done) return;
    if ((e.target as HTMLElement).closest("button")) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.min(92, Math.max(6, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.min(90, Math.max(32, ((e.clientY - rect.top) / rect.height) * 100));
    busyRef.current = true;
    setMoves((m) => m + 1);
    runTo(x, y, () => {
      busyRef.current = false;
    });
  };

  const restart = () => {
    timers.current.forEach((id) => window.clearTimeout(id));
    timers.current = [];
    busyRef.current = false;
    setFlowers(makeFlowers());
    setPuppy({ x: 18, y: 78, facing: 1 });
    setRunning(false);
    setMoves(0);
    setPickedCount(0);
    setDone(false);
    setPops([]);
    setNote("Tap a flower and the puppy will fetch it for Suzy. 🐾");
  };

  const bouquet = flowers.filter((f) => f.picked);

  return (
    <section className="game card card--candy" aria-label="Suzy's flower garden game">
      <header className="sec-head">
        <span className="eyebrow">🐶 The one and only game</span>
        <h2 className="sec-title">
          Suzy&apos;s <span className="script">Flower Garden</span>
        </h2>
        <p className="sec-sub">
          Help the Christmas puppy pick all {TOTAL} flowers and bring the bouquet to Suzy.
        </p>
      </header>

      <div className="game-hud">
        <div className="hud-pill">
          <span>Flowers</span>
          <b>
            {pickedCount}/{TOTAL}
          </b>
        </div>
        <div className="hud-pill">
          <span>Moves</span>
          <b>{moves}</b>
        </div>
        <div className="hud-pill">
          <span>Best</span>
          <b>{best || "—"}</b>
        </div>
        <button type="button" className="btn btn--ghost btn--sm" onClick={restart}>
          🔄 New garden
        </button>
      </div>

      <p className="game-note" aria-live="polite">
        {note}
      </p>

      <div className="garden-stage" onPointerDown={handleGround}>
        <div className="garden-sky" aria-hidden="true">
          <LightsGarland count={10} />
          <span className="garden-moon" />
        </div>
        <div className="garden-hill" aria-hidden="true" />

        {flowers.map((f) => (
          <button
            key={f.id}
            type="button"
            className={`flower ${f.picked ? "is-picked" : ""}`}
            style={{ left: `${f.x}%`, top: `${f.y}%`, animationDelay: `${(f.id * 0.31) % 2}s` }}
            onClick={() => handleFlower(f)}
            disabled={f.picked || done}
            aria-label={f.picked ? "Picked flower" : `Pick flower ${f.id + 1}`}
          >
            <span className="flower-icon">{f.icon}</span>
            <span className="flower-stem" aria-hidden="true" />
          </button>
        ))}

        {pops.map((p) => (
          <span key={p.id} className="flower-pop" style={{ left: `${p.x}%`, top: `${p.y}%` }} aria-hidden="true">
            +1 {p.icon}
          </span>
        ))}

        <div className="garden-suzy" style={{ left: `${SUZY_SPOT.x}%`, top: `${SUZY_SPOT.y}%` }}>
          <SuzyDoll size={82} />
          {done && (
            <span className="suzy-heart">
              <HeartIcon size={28} variant="filled" beat />
            </span>
          )}
        </div>

        <div
          className={`puppy ${running ? "is-running" : ""}`}
          style={{ left: `${puppy.x}%`, top: `${puppy.y}%`, transitionDuration: `${RUN_MS}ms` }}
        >
          <div className="puppy-flip" style={{ transform: `scaleX(${puppy.facing})` }}>
            <PuppyDoll size={74} className="puppy-doll" />
          </div>
          {done && <span className="puppy-bouquet">💐</span>}
        </div>
      </div>

      <div className="bouquet-bar" aria-label="Your bouquet">
        <span className="bouquet-label">Bouquet for Suzy</span>
        <span className="bouquet-flowers">
          {bouquet.length === 0 && <em>empty so far…</em>}
          {bouquet.map((f) => (
            <span key={f.id} className="bouquet-flower">
              {f.icon}
            </span>
          ))}
        </span>
      </div>

      {done && (
        <div className="game-win" role="status">
          <h3>
            💐 Bouquet delivered! <HeartIcon size={24} beat />
          </h3>
          <p>
            Suzy got all {TOTAL} flowers in {moves} moves. Merry Christmas &amp; Happy New Year — I love you! 🎄🎆
          </p>
          <button type="button" className="btn btn--gold" onClick={restart}>
            Play again 🐾
          </button>
        </div>
      )}
    </section>
  );
}
