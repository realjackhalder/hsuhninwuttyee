import { useState, useEffect, useRef, useMemo } from "react";
import { triggerConfetti } from "../utils/confetti";
import { getAnniversaryDays, getNextAnniversaryCountdown } from "../utils/anniversary";
import {
  loadGiftRushBest,
  saveGiftRushBest,
  loadSlideBestMoves,
  saveSlideBestMoves,
  loadQuizBestScore,
  saveQuizBestScore,
} from "../utils/storage";

// Crisp Web Audio holiday SFX
function playSfx(type: "pop" | "combo" | "coal" | "slide" | "correct" | "wrong" | "win") {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    const now = ctx.currentTime;

    if (type === "pop") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.11);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.13);
      osc.start(now);
      osc.stop(now + 0.14);
    } else if (type === "combo") {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(660, now);
      osc.frequency.setValueAtTime(880, now + 0.06);
      osc.frequency.setValueAtTime(1100, now + 0.12);
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.22);
      osc.start(now);
      osc.stop(now + 0.24);
    } else if (type === "coal") {
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(190, now);
      osc.frequency.exponentialRampToValueAtTime(110, now + 0.2);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.22);
      osc.start(now);
      osc.stop(now + 0.24);
    } else if (type === "slide") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.exponentialRampToValueAtTime(460, now + 0.06);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.07);
      osc.start(now);
      osc.stop(now + 0.08);
    } else if (type === "correct") {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(523.25, now);
      osc.frequency.setValueAtTime(659.25, now + 0.07);
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.24);
      osc.start(now);
      osc.stop(now + 0.26);
    } else if (type === "wrong") {
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(240, now);
      osc.frequency.exponentialRampToValueAtTime(180, now + 0.18);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.2);
      osc.start(now);
      osc.stop(now + 0.22);
    } else if (type === "win") {
      [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = "triangle";
        o.connect(g);
        g.connect(ctx.destination);
        o.frequency.setValueAtTime(freq, now + i * 0.09);
        g.gain.setValueAtTime(0.18, now + i * 0.09);
        g.gain.exponentialRampToValueAtTime(0.01, now + i * 0.09 + 0.28);
        o.start(now + i * 0.09);
        o.stop(now + i * 0.09 + 0.3);
      });
    }
  } catch {
    // Ignore audio errors if blocked
  }
}

// ═════════════════════════════════════════════════════════════
// GAME 1: Santa's Gift Pop (3×3 Fast Festive Arcade Tapper)
// ═════════════════════════════════════════════════════════════
interface SlotItem {
  id: number;
  icon: string;
  points: number;
  isCoal?: boolean;
  label: string;
}

const GIFT_POOL: Array<Omit<SlotItem, "id">> = [
  { icon: "🎁", points: 10, label: "Gift!" },
  { icon: "🎄", points: 15, label: "Tree!" },
  { icon: "🔔", points: 15, label: "Bell!" },
  { icon: "⭐", points: 25, label: "Star!" },
  { icon: "💖", points: 20, label: "Love!" },
  { icon: "🎅", points: 30, label: "Santa!" },
  { icon: "🪨", points: -10, isCoal: true, label: "Coal!" },
];

export function SantaGiftPopGame() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [best, setBest] = useState<number>(loadGiftRushBest);
  const [timeLeft, setTimeLeft] = useState(30);
  const [combo, setCombo] = useState(0);
  const [slots, setSlots] = useState<Array<SlotItem | null>>(() => Array(9).fill(null));
  const [popText, setPopText] = useState<{ text: string; isCoal?: boolean; id: number } | null>(null);

  const scoreRef = useRef(0);
  const bestRef = useRef(best);
  const comboRef = useRef(0);
  const nextIdRef = useRef(1);

  useEffect(() => {
    bestRef.current = best;
  }, [best]);

  const startGame = () => {
    scoreRef.current = 0;
    comboRef.current = 0;
    setScore(0);
    setCombo(0);
    setTimeLeft(30);
    setGameOver(false);
    setPopText(null);
    setSlots(Array(9).fill(null));
    setIsPlaying(true);
  };

  // Timer
  useEffect(() => {
    if (!isPlaying) return;
    const t = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(t);
          setIsPlaying(false);
          setGameOver(true);
          setSlots(Array(9).fill(null));
          playSfx("win");
          triggerConfetti();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [isPlaying]);

  // Spawner
  useEffect(() => {
    if (!isPlaying) return;
    const spawn = () => {
      setSlots((prev) => {
        const next = [...prev];
        // Clear at most one random older item to keep grid lively
        const activeIndices = next.map((v, i) => (v ? i : -1)).filter((i) => i >= 0);
        if (activeIndices.length >= 3) {
          const dropIdx = activeIndices[Math.floor(Math.random() * activeIndices.length)];
          next[dropIdx] = null;
        }
        const emptyIndices = next.map((v, i) => (v ? -1 : i)).filter((i) => i >= 0);
        if (emptyIndices.length > 0) {
          const targetIdx = emptyIndices[Math.floor(Math.random() * emptyIndices.length)];
          const template = GIFT_POOL[Math.floor(Math.random() * GIFT_POOL.length)];
          next[targetIdx] = { ...template, id: nextIdRef.current++ };
        }
        return next;
      });
    };
    spawn();
    const interval = window.setInterval(spawn, 620);
    return () => clearInterval(interval);
  }, [isPlaying]);

  const handleTapSlot = (idx: number) => {
    if (!isPlaying) return;
    const item = slots[idx];
    if (!item) return;

    setSlots((prev) => {
      const next = [...prev];
      next[idx] = null;
      return next;
    });

    if (item.isCoal) {
      playSfx("coal");
      try { navigator.vibrate?.(40); } catch {}
      comboRef.current = 0;
      setCombo(0);
      const nextScore = Math.max(0, scoreRef.current + item.points);
      scoreRef.current = nextScore;
      setScore(nextScore);
      setPopText({ text: "Oops, Coal! -10", isCoal: true, id: item.id });
    } else {
      const nextCombo = comboRef.current + 1;
      comboRef.current = nextCombo;
      setCombo(nextCombo);
      const multiplier = nextCombo >= 8 ? 3 : nextCombo >= 4 ? 2 : 1;
      const gained = item.points * multiplier;
      playSfx(multiplier > 1 ? "combo" : "pop");
      try { navigator.vibrate?.(12); } catch {}
      const nextScore = scoreRef.current + gained;
      scoreRef.current = nextScore;
      setScore(nextScore);
      if (nextScore > bestRef.current) {
        bestRef.current = nextScore;
        setBest(nextScore);
        saveGiftRushBest(nextScore);
      }
      setPopText({
        text: multiplier > 1 ? `+${gained} (${multiplier}x Combo! 🔥)` : `+${gained} ${item.label}`,
        id: item.id,
      });
    }
  };

  return (
    <div className="game-card glass-surface">
      <div className="game-header">
        <span className="game-badge">🎁 NEW CHRISTMAS ARCADE</span>
        <h2 className="game-title">Santa&apos;s Gift Pop</h2>
        <p className="game-subtitle">
          Tap gifts, stars, and Santa as they pop up — dodge the naughty coal!
        </p>
      </div>

      <div className="game-stats-bar">
        <div className="stat-pill">
          <span className="stat-label">Score</span>
          <span className="stat-val">{score}</span>
        </div>
        <div className="stat-pill">
          <span className="stat-label">Combo</span>
          <span className="stat-val">{combo}x</span>
        </div>
        <div className={`stat-pill ${timeLeft <= 6 && isPlaying ? "stat-warning-pill" : ""}`}>
          <span className="stat-label">Time</span>
          <span className="stat-val">{timeLeft}s</span>
        </div>
        <div className="stat-pill high-pill">
          <span className="stat-label">Best</span>
          <span className="stat-val">{best}</span>
        </div>
      </div>

      {popText && (
        <div key={popText.id} className={`floating-love-message ${popText.isCoal ? "coal-msg" : ""}`}>
          {popText.text}
        </div>
      )}

      <div className="gift-pop-arena">
        {!isPlaying && !gameOver && (
          <div className="game-overlay">
            <div className="overlay-heart-icon" aria-hidden="true">🎅🎁</div>
            <h3>Ready, Suzy?</h3>
            <p>Chain taps for 2x &amp; 3x combos — skip the coal chunks!</p>
            <button type="button" className="play-start-btn" onClick={startGame}>
              Start Gift Pop 🎄
            </button>
          </div>
        )}

        {gameOver && (
          <div className="game-overlay">
            <div className="overlay-heart-icon" aria-hidden="true">🏆🎄</div>
            <h3>Awesome Job, Suzy!</h3>
            <p className="final-score-text">
              You scored <strong>{score}</strong> holiday points! (Best: {best})
            </p>
            <p className="love-reward-text">
              &ldquo;Santa says you deserve unlimited hugs &amp; presents! 💖&rdquo;
            </p>
            <button type="button" className="play-start-btn" onClick={startGame}>
              Play Again 🔄
            </button>
          </div>
        )}

        <div className="gift-pop-grid">
          {slots.map((item, idx) => (
            <button
              key={idx}
              type="button"
              className={`gift-slot ${item ? "has-item" : ""} ${item?.isCoal ? "is-coal" : ""}`}
              onPointerDown={(e) => {
                if (!item) return;
                e.preventDefault();
                handleTapSlot(idx);
              }}
              aria-label={item ? item.label : "Empty snow window"}
            >
              {item ? (
                <span className="gift-slot-icon">{item.icon}</span>
              ) : (
                <span className="gift-slot-empty" aria-hidden="true">❄</span>
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

// ═════════════════════════════════════════════════════════════
// GAME 2: Couple Photo Slide Puzzle (3×3 Solvable Sliding Tiles)
// ═════════════════════════════════════════════════════════════
const SLIDE_IMAGES = [
  { id: "filmstrip", label: "Filmstrip Kiss", src: "/pics/IMG_NewMemory_Filmstrip_Kiss.jpeg" },
  { id: "elevator", label: "Elevator Love", src: "/pics/IMG_NewMemory_Elevator_Love.jpeg" },
  { id: "smile", label: "Favorite Smile", src: "/pics/IMG_0569.jpeg" },
];

const SOLVED = [0, 1, 2, 3, 4, 5, 6, 7, 8]; // 8 represents the empty snow slot

function getAdjacentIndices(emptyIdx: number): number[] {
  const row = Math.floor(emptyIdx / 3);
  const col = emptyIdx % 3;
  const neighbors: number[] = [];
  if (row > 0) neighbors.push(emptyIdx - 3);
  if (row < 2) neighbors.push(emptyIdx + 3);
  if (col > 0) neighbors.push(emptyIdx - 1);
  if (col < 2) neighbors.push(emptyIdx + 1);
  return neighbors;
}

function createSolvableBoard(): number[] {
  // Shuffle by making random legal moves so the board is guaranteed 100% solvable
  const board = [...SOLVED];
  let emptyIdx = 8;
  let lastEmpty = -1;
  for (let i = 0; i < 42; i++) {
    const neighbors = getAdjacentIndices(emptyIdx).filter((n) => n !== lastEmpty);
    const pick = neighbors[Math.floor(Math.random() * neighbors.length)];
    [board[emptyIdx], board[pick]] = [board[pick], board[emptyIdx]];
    lastEmpty = emptyIdx;
    emptyIdx = pick;
  }
  return board;
}

export function PhotoSlidePuzzleGame({ onWin }: { onWin?: () => void }) {
  const [selectedPhotoId, setSelectedPhotoId] = useState(SLIDE_IMAGES[0].id);
  const [board, setBoard] = useState<number[]>(createSolvableBoard);
  const [moves, setMoves] = useState(0);
  const [bestMap, setBestMap] = useState<Record<string, number>>(loadSlideBestMoves);
  const [showPreview, setShowPreview] = useState(false);

  const selectedPhoto = SLIDE_IMAGES.find((p) => p.id === selectedPhotoId) ?? SLIDE_IMAGES[0];
  const isSolved = board.every((tile, idx) => tile === SOLVED[idx]);
  const currentBest = bestMap[selectedPhotoId];

  const handleShuffle = (photoId = selectedPhotoId) => {
    setSelectedPhotoId(photoId);
    setBoard(createSolvableBoard());
    setMoves(0);
    setShowPreview(false);
  };

  const handleTileClick = (index: number) => {
    if (isSolved) return;
    const emptyIdx = board.indexOf(8);
    if (!getAdjacentIndices(emptyIdx).includes(index)) return;

    playSfx("slide");
    const next = [...board];
    [next[emptyIdx], next[index]] = [next[index], next[emptyIdx]];
    const nextMoves = moves + 1;
    setBoard(next);
    setMoves(nextMoves);

    if (next.every((tile, i) => tile === SOLVED[i])) {
      playSfx("win");
      triggerConfetti();
      onWin?.();
      if (!currentBest || nextMoves < currentBest) {
        const updated = { ...bestMap, [selectedPhotoId]: nextMoves };
        setBestMap(updated);
        saveSlideBestMoves(updated);
      }
    }
  };

  return (
    <div className="game-card glass-surface">
      <div className="game-header">
        <span className="game-badge">🧩 NEW SLIDING PUZZLE</span>
        <h2 className="game-title">Winter Photo Slide</h2>
        <p className="game-subtitle">
          Tap any tile beside the snow space to rebuild our favorite photo!
        </p>
      </div>

      <div className="slide-photo-picker" role="group" aria-label="Choose puzzle photo">
        {SLIDE_IMAGES.map((img) => (
          <button
            key={img.id}
            type="button"
            className={`filter-btn ${selectedPhotoId === img.id ? "active" : ""}`}
            onClick={() => handleShuffle(img.id)}
          >
            {img.label}
          </button>
        ))}
      </div>

      <div className="game-stats-bar">
        <div className="stat-pill">
          <span className="stat-label">Moves</span>
          <span className="stat-val">{moves}</span>
        </div>
        <div className="stat-pill high-pill">
          <span className="stat-label">Best</span>
          <span className="stat-val">{currentBest ?? "—"}</span>
        </div>
        <button
          type="button"
          className="reset-mini-btn"
          onClick={() => setShowPreview((p) => !p)}
        >
          {showPreview ? "Hide Photo" : "👁 Peek"}
        </button>
        <button type="button" className="reset-mini-btn" onClick={() => handleShuffle()}>
          🔀 Shuffle
        </button>
      </div>

      {isSolved && (
        <div className="memory-win-banner">
          <div className="win-icon">🎄💖✨</div>
          <h3>You Solved Our Memory, Suzy!</h3>
          <p>Completed in <strong>{moves}</strong> moves — every piece fits just like us!</p>
          <button type="button" className="play-start-btn" onClick={() => handleShuffle()}>
            Play Again 🔄
          </button>
        </div>
      )}

      <div className="slide-board-wrap">
        {showPreview ? (
          <div className="slide-preview-card">
            <img src={selectedPhoto.src} alt={selectedPhoto.label} className="slide-preview-img" />
          </div>
        ) : (
          <div className="slide-board">
            {board.map((tileValue, idx) => {
              const isEmpty = tileValue === 8;
              const targetRow = Math.floor(tileValue / 3);
              const targetCol = tileValue % 3;
              const isCorrect = tileValue === idx;

              return (
                <button
                  key={idx}
                  type="button"
                  disabled={isEmpty}
                  className={`slide-tile ${isEmpty ? "is-empty" : ""} ${isCorrect && !isEmpty ? "is-aligned" : ""}`}
                  onClick={() => handleTileClick(idx)}
                  aria-label={isEmpty ? "Empty snow tile" : `Slide tile ${tileValue + 1}`}
                  style={
                    isEmpty
                      ? undefined
                      : {
                          backgroundImage: `url(${selectedPhoto.src})`,
                          backgroundSize: "300% 300%",
                          backgroundPosition: `${targetCol * 50}% ${targetRow * 50}%`,
                        }
                  }
                >
                  {isEmpty ? <span className="empty-snow-icon">❄️</span> : <span className="tile-num">{tileValue + 1}</span>}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

// ═════════════════════════════════════════════════════════════
// GAME 3: Holiday Love Quiz (Personalized for Suzy!)
// ═════════════════════════════════════════════════════════════
interface QuizQuestion {
  prompt: string;
  options: string[];
  correctIdx: number;
  sweetNote: string;
}

export function HolidayLoveQuiz({ onWin, days: propDays }: { onWin?: () => void; days?: number }) {
  const days = propDays ?? getAnniversaryDays();
  const nextAnniv = getNextAnniversaryCountdown();

  const questions: QuizQuestion[] = useMemo(
    () => [
      {
        prompt: "What special day did our love story officially begin?",
        options: ["February 14, 2025", "April 14, 2025", "December 25, 2025", "March 1, 2025"],
        correctIdx: 1,
        sweetNote: "April 14, 2025 — the day my world started glowing! ✨",
      },
      {
        prompt: "What milestone anniversary are we counting down to next?",
        options: ["1st Year", `${nextAnniv.ordinal} Year (${nextAnniv.dateLabel})`, "5th Year", "100th Day"],
        correctIdx: 1,
        sweetNote: `Only ${nextAnniv.daysLeft} days until our ${nextAnniv.ordinal} year together! 💍`,
      },
      {
        prompt: "Who is the prettiest & sweetest girl this Christmas?",
        options: ["Rudolph", "A snowman", "Suzy! (Always 💖)", "Jack in a Santa hat"],
        correctIdx: 2,
        sweetNote: "Zero competition — always Suzy! 🎅💕",
      },
      {
        prompt: "How many sparkling days have we loved each other so far?",
        options: ["100 days", `${days} days`, "365 days", "50 days"],
        correctIdx: 1,
        sweetNote: `${days} days down and forever to go! 🎄`,
      },
      {
        prompt: "What is the best gift Jack wants under the Christmas tree?",
        options: ["A new watch", "Infinite hugs & kisses from Suzy", "A giant reindeer", "Snow boots"],
        correctIdx: 1,
        sweetNote: "You're already the greatest gift ever, Suzy! 🎁❤️",
      },
    ],
    [days, nextAnniv.ordinal, nextAnniv.dateLabel, nextAnniv.daysLeft]
  );

  const [step, setStep] = useState(0);
  const [score, setScore] = useState(0);
  const [best, setBest] = useState<number>(loadQuizBestScore);
  const [picked, setPicked] = useState<number | null>(null);
  const [finished, setFinished] = useState(false);

  const currentQ = questions[step];

  const handlePick = (optionIdx: number) => {
    if (picked !== null) return;
    setPicked(optionIdx);
    const isRight = optionIdx === currentQ.correctIdx;
    if (isRight) {
      playSfx("correct");
      const nextScore = score + 1;
      setScore(nextScore);
      if (nextScore > best) {
        setBest(nextScore);
        saveQuizBestScore(nextScore);
      }
    } else {
      playSfx("wrong");
    }
  };

  const handleNext = () => {
    if (step + 1 >= questions.length) {
      setFinished(true);
      playSfx("win");
      triggerConfetti();
      onWin?.();
    } else {
      setStep((s) => s + 1);
      setPicked(null);
    }
  };

  const restart = () => {
    setStep(0);
    setScore(0);
    setPicked(null);
    setFinished(false);
  };

  return (
    <div className="game-card glass-surface">
      <div className="game-header">
        <span className="game-badge">🎄 NEW HOLIDAY QUIZ</span>
        <h2 className="game-title">Suzy&apos;s Christmas Quiz</h2>
        <p className="game-subtitle">
          Five cozy questions about our love story and Christmas!
        </p>
      </div>

      <div className="game-stats-bar">
        <div className="stat-pill">
          <span className="stat-label">Question</span>
          <span className="stat-val">{finished ? questions.length : step + 1} / {questions.length}</span>
        </div>
        <div className="stat-pill">
          <span className="stat-label">Score</span>
          <span className="stat-val">{score}</span>
        </div>
        <div className="stat-pill high-pill">
          <span className="stat-label">Best</span>
          <span className="stat-val">{best} / {questions.length}</span>
        </div>
      </div>

      {!finished ? (
        <div className="quiz-card-body">
          <h3 className="quiz-question-text">{currentQ.prompt}</h3>
          <div className="quiz-options-grid">
            {currentQ.options.map((opt, idx) => {
              const isSelected = picked === idx;
              const isCorrect = idx === currentQ.correctIdx;
              const stateClass =
                picked === null
                  ? ""
                  : isCorrect
                  ? "correct"
                  : isSelected
                  ? "wrong"
                  : "dimmed";
              return (
                <button
                  key={idx}
                  type="button"
                  className={`quiz-option-btn ${stateClass}`}
                  onClick={() => handlePick(idx)}
                  disabled={picked !== null}
                >
                  <span>{opt}</span>
                  {picked !== null && isCorrect && <span aria-hidden="true">✅</span>}
                </button>
              );
            })}
          </div>

          {picked !== null && (
            <div className="quiz-feedback">
              <p>{currentQ.sweetNote}</p>
              <button type="button" className="play-start-btn" onClick={handleNext}>
                {step + 1 >= questions.length ? "See My Reward 🎁" : "Next Question →"}
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="memory-win-banner">
          <div className="win-icon">🎅🎁💖</div>
          <h3>
            You Scored {score} / {questions.length}, Suzy!
          </h3>
          <p>
            Official Christmas Gift Voucher unlocked: <strong>Unlimited warm hugs, dessert dates &amp; forehead kisses!</strong>
          </p>
          <button type="button" className="play-start-btn" onClick={restart}>
            Play Quiz Again 🔄
          </button>
        </div>
      )}
    </div>
  );
}

// ═════════════════════════════════════════════════════════════
// Combined Holiday Arcade Center (3 Brand-New Games)
// ═════════════════════════════════════════════════════════════
export function RomanticGameCenter({ onCelebrate, days }: { onCelebrate?: () => void; days?: number }) {
  const [activeGame, setActiveGame] = useState<"giftpop" | "slide" | "quiz">("giftpop");

  return (
    <div className="romantic-game-center">
      <div className="game-mode-nav" role="tablist" aria-label="Choose a Christmas game">
        <button
          type="button"
          role="tab"
          aria-selected={activeGame === "giftpop"}
          className={`game-mode-pill ${activeGame === "giftpop" ? "active" : ""}`}
          onClick={() => setActiveGame("giftpop")}
        >
          <span aria-hidden="true">🎁</span> Gift Pop
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeGame === "slide"}
          className={`game-mode-pill ${activeGame === "slide" ? "active" : ""}`}
          onClick={() => setActiveGame("slide")}
        >
          <span aria-hidden="true">🧩</span> Photo Slide
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeGame === "quiz"}
          className={`game-mode-pill ${activeGame === "quiz" ? "active" : ""}`}
          onClick={() => setActiveGame("quiz")}
        >
          <span aria-hidden="true">🎄</span> Love Quiz
        </button>
      </div>

      {activeGame === "giftpop" && <SantaGiftPopGame />}
      {activeGame === "slide" && <PhotoSlidePuzzleGame onWin={onCelebrate} />}
      {activeGame === "quiz" && <HolidayLoveQuiz onWin={onCelebrate} days={days} />}
    </div>
  );
}
