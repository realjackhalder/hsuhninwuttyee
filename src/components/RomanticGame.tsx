import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { triggerConfetti } from "../utils/confetti";
import { getAnniversaryDays } from "../utils/anniversary";

// Web Audio sound synthesizer for cute game sounds
function playSound(type: "catch" | "match" | "flip" | "win" | "miss") {
  try {
    const ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    const now = ctx.currentTime;
    if (type === "catch") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(523.25, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.15);
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);
      osc.start(now);
      osc.stop(now + 0.16);
    } else if (type === "match") {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(440, now);
      osc.frequency.setValueAtTime(554.37, now + 0.08);
      osc.frequency.setValueAtTime(659.25, now + 0.16);
      gain.gain.setValueAtTime(0.25, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
      osc.start(now);
      osc.stop(now + 0.32);
    } else if (type === "flip") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(350, now);
      osc.frequency.exponentialRampToValueAtTime(450, now + 0.06);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.07);
      osc.start(now);
      osc.stop(now + 0.08);
    } else if (type === "win") {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, idx) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.connect(g);
        g.connect(ctx.destination);
        o.frequency.setValueAtTime(freq, now + idx * 0.1);
        g.gain.setValueAtTime(0.2, now + idx * 0.1);
        g.gain.exponentialRampToValueAtTime(0.01, now + idx * 0.1 + 0.25);
        o.start(now + idx * 0.1);
        o.stop(now + idx * 0.1 + 0.26);
      });
    } else if (type === "miss") {
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(260, now);
      osc.frequency.exponentialRampToValueAtTime(180, now + 0.2);
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.22);
      osc.start(now);
      osc.stop(now + 0.25);
    }
  } catch {
    // Ignore audio failures if browser blocks autoplay
  }
}

// ─────────────────────────────────────────────────────────────
// GAME 1: Catch My Heart Game
// ─────────────────────────────────────────────────────────────
interface FallingItem {
  id: number;
  x: number;
  y: number;
  speed: number;
  icon: string;
  points: number;
  label: string;
}

const LOVE_ITEMS = [
  { icon: "💖", points: 10, label: "True Love!" },
  { icon: "🌹", points: 15, label: "Red Rose!" },
  { icon: "💍", points: 30, label: "Forever Ring!" },
  { icon: "💌", points: 20, label: "Love Letter!" },
  { icon: "🍓", points: 15, label: "Sweet Berry!" },
  { icon: "✨", points: 25, label: "Pure Magic!" },
  { icon: "🧸", points: 20, label: "Warm Cuddle!" },
];

const getRomanticCompliments = (days: number) => [
  "Nya Nya is the cutest! 💖",
  "Jack loves Nya Nya to the moon & back! 🌙",
  `${days} days and falling for you more! 🌸`,
  "My favorite smile in the whole universe! ✨",
  "You make my heart skip a beat! 💓",
  "Forever yours, Nya Nya! 💍",
];

export function CatchHeartGame({ days: propDays }: { days?: number }) {
  const days = propDays ?? getAnniversaryDays();
  const compliments = useMemo(() => getRomanticCompliments(days), [days]);
  const complimentsRef = useRef(compliments);

  useEffect(() => {
    complimentsRef.current = compliments;
  }, [compliments]);

  const [isPlaying, setIsPlaying] = useState(false);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(() => {
    return parseInt(localStorage.getItem("nya_nya_game_highscore") || "0", 10);
  });
  const [timeLeft, setTimeLeft] = useState(30);
  const [basketX, setBasketX] = useState(50);
  const [fallingItems, setFallingItems] = useState<FallingItem[]>([]);
  const [floatingMessage, setFloatingMessage] = useState<string | null>(null);
  const [gameOver, setGameOver] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const basketXRef = useRef(50);
  const scoreRef = useRef(0);
  const highScoreRef = useRef(highScore);
  const itemsRef = useRef<FallingItem[]>([]);
  const animFrameRef = useRef<number | null>(null);
  const lastSpawnRef = useRef<number>(0);
  const nextIdRef = useRef<number>(1);
  const isDraggingRef = useRef(false);
  const holdIntervalRef = useRef<number | null>(null);

  useEffect(() => {
    highScoreRef.current = highScore;
  }, [highScore]);

  const updateBasketPosition = useCallback((clientX: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    if (rect.width <= 0) return;
    const percent = ((clientX - rect.left) / rect.width) * 100;
    const clamped = Math.max(8, Math.min(92, percent));
    basketXRef.current = clamped;
    setBasketX(clamped);
  }, []);

  const moveBasketStep = useCallback((deltaPercent: number) => {
    const nextVal = Math.max(8, Math.min(92, basketXRef.current + deltaPercent));
    basketXRef.current = nextVal;
    setBasketX(nextVal);
  }, []);

  useEffect(() => {
    if (!isPlaying) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" || e.key === "a") {
        moveBasketStep(-7);
      } else if (e.key === "ArrowRight" || e.key === "d") {
        moveBasketStep(7);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isPlaying, moveBasketStep]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isPlaying) return;
    isDraggingRef.current = true;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    updateBasketPosition(e.clientX);
    e.preventDefault();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isPlaying) return;
    if (isDraggingRef.current || e.pointerType === "mouse") {
      updateBasketPosition(e.clientX);
    }
    if (isDraggingRef.current) e.preventDefault();
  };

  const handlePointerUp = () => {
    isDraggingRef.current = false;
  };

  const startHold = useCallback(
    (dir: -1 | 1) => {
      if (holdIntervalRef.current) window.clearInterval(holdIntervalRef.current);
      moveBasketStep(dir * 10);
      holdIntervalRef.current = window.setInterval(() => moveBasketStep(dir * 6), 55);
      try { navigator.vibrate?.(10); } catch {}
    },
    [moveBasketStep]
  );

  const stopHold = useCallback(() => {
    if (holdIntervalRef.current) {
      window.clearInterval(holdIntervalRef.current);
      holdIntervalRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      if (holdIntervalRef.current) window.clearInterval(holdIntervalRef.current);
    };
  }, []);

  const startGame = () => {
    scoreRef.current = 0;
    setScore(0);
    setTimeLeft(30);
    setGameOver(false);
    itemsRef.current = [];
    setFallingItems([]);
    lastSpawnRef.current = 0;
    basketXRef.current = 50;
    setBasketX(50);
    setIsPlaying(true);
    setFloatingMessage("Catch as many hearts as you can, Nya Nya! 💖");
  };

  useEffect(() => {
    if (!isPlaying) return;
    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          itemsRef.current = [];
          setFallingItems([]);
          setIsPlaying(false);
          setGameOver(true);
          playSound("win");
          triggerConfetti();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [isPlaying]);

  useEffect(() => {
    if (!isPlaying) {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      return;
    }

    const loop = (timestamp: number) => {
      if (timestamp - lastSpawnRef.current > 420) {
        lastSpawnRef.current = timestamp;
        const randomItem = LOVE_ITEMS[Math.floor(Math.random() * LOVE_ITEMS.length)];
        itemsRef.current.push({
          id: nextIdRef.current++,
          x: 10 + Math.random() * 80,
          y: -5,
          speed: 0.75 + Math.random() * 0.45,
          icon: randomItem.icon,
          points: randomItem.points,
          label: randomItem.label,
        });
      }

      const currentBasket = basketXRef.current;
      const basketLeft = currentBasket - 12;
      const basketRight = currentBasket + 12;

      const remaining: FallingItem[] = [];

      for (const item of itemsRef.current) {
        item.y += item.speed;

        if (item.y >= 78 && item.y <= 92 && item.x >= basketLeft && item.x <= basketRight) {
          playSound("catch");
          const updatedScore = scoreRef.current + item.points;
          scoreRef.current = updatedScore;
          setScore(updatedScore);
          if (updatedScore > highScoreRef.current) {
            highScoreRef.current = updatedScore;
            setHighScore(updatedScore);
            localStorage.setItem("nya_nya_game_highscore", String(updatedScore));
          }
          if (Math.random() > 0.45) {
            const list = complimentsRef.current;
            const compliment = list[Math.floor(Math.random() * list.length)];
            setFloatingMessage(compliment);
          }
          continue;
        }

        if (item.y <= 100) {
          remaining.push(item);
        }
      }

      itemsRef.current = remaining;
      setFallingItems([...remaining]);

      animFrameRef.current = requestAnimationFrame(loop);
    };

    animFrameRef.current = requestAnimationFrame(loop);
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [isPlaying]);

  return (
    <div className="game-card">
      <div className="game-header">
        <span className="game-badge">🎮 NYA NYA&apos;S ROMANTIC ARCADE</span>
        <h2 className="game-title">Catch My Heart 💖</h2>
        <p className="game-subtitle">
          Slide the heart basket to catch all the love falling from the sky!
        </p>
      </div>

      <div className="game-stats-bar">
        <div className="stat-pill score-pill">
          <span className="stat-label">Score</span>
          <span className="stat-val">{score}</span>
        </div>
        <div className="stat-pill time-pill">
          <span className="stat-label">Time</span>
          <span className="stat-val">{timeLeft}s</span>
        </div>
        <div className="stat-pill high-pill">
          <span className="stat-label">Best</span>
          <span className="stat-val">{highScore}</span>
        </div>
      </div>

      {floatingMessage && (
        <div className="floating-love-message">{floatingMessage}</div>
      )}

      <div
        ref={containerRef}
        className="game-canvas-area"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
        onPointerCancel={handlePointerUp}
        style={{ touchAction: "none" }}
      >
        {!isPlaying && !gameOver && (
          <div className="game-overlay start-overlay">
            <div className="overlay-heart-icon" aria-hidden="true">🌸</div>
            <h3>Ready, Nya Nya?</h3>
            <p>Catch hearts, roses, rings & strawberries!</p>
            <button type="button" className="play-start-btn" onClick={startGame}>
              Start Catching Love 💕
            </button>
            <p className="tip-note">💡 Drag your finger smoothly across or use the buttons below!</p>
          </div>
        )}

        {gameOver && (
          <div className="game-overlay end-overlay">
            <div className="overlay-heart-icon" aria-hidden="true">🏆💖</div>
            <h3>Game Over! You&apos;re Amazing!</h3>
            <p className="final-score-text">
              Nya Nya caught <strong>{score}</strong> points of love!
            </p>
            <p className="love-reward-text">
              &ldquo;You caught all my love, but the truth is — my heart was always yours, Nya Nya! ❤️&rdquo;
            </p>
            <button type="button" className="play-start-btn" onClick={startGame}>
              Play Again 🔄
            </button>
          </div>
        )}

        {isPlaying &&
          fallingItems.map((item) => (
            <div
              key={item.id}
              className="falling-game-item"
              style={{
                left: `${item.x}%`,
                top: `${item.y}%`,
              }}
            >
              <span>{item.icon}</span>
            </div>
          ))}

        <div
          className="game-basket"
          style={{
            left: `${basketX}%`,
            transition: "none",
          }}
        >
          <div className="basket-glow" />
          <div className="basket-body" aria-hidden="true">🧺💖</div>
          <span className="basket-tag">Nya Nya</span>
        </div>
      </div>

      {isPlaying && (
        <div className="mobile-touch-controls" aria-label="Touch Controls">
          <button
            type="button"
            className="touch-ctrl-btn"
            aria-label="Slide basket left"
            onPointerDown={(e) => {
              e.preventDefault();
              startHold(-1);
            }}
            onPointerUp={stopHold}
            onPointerLeave={stopHold}
            onPointerCancel={stopHold}
          >
            ◀ Slide Left
          </button>
          <div className="touch-drag-hint">👆 or drag finger</div>
          <button
            type="button"
            className="touch-ctrl-btn"
            aria-label="Slide basket right"
            onPointerDown={(e) => {
              e.preventDefault();
              startHold(1);
            }}
            onPointerUp={stopHold}
            onPointerLeave={stopHold}
            onPointerCancel={stopHold}
          >
            Slide Right ▶
          </button>
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// GAME 2: Couple Photo Memory Match Game (With 20 Move Limit!)
// ─────────────────────────────────────────────────────────────
interface CardItem {
  id: number;
  pairId: number;
  image?: string;
  emoji?: string;
  isFlipped: boolean;
  isMatched: boolean;
}

const MEMORY_PHOTOS = [
  "/pics/IMG_NewMemory_Filmstrip_Kiss.jpeg",
  "/pics/IMG_NewMemory_Elevator_Love.jpeg",
  "/pics/IMG_0569.jpeg",
  "/pics/IMG_0570.jpeg",
  "/pics/IMG_0606.jpeg",
  "/pics/IMG_0630.jpeg",
];

const MAX_MEMORY_MOVES = 20;

function createShuffledCards(): CardItem[] {
  const newCards: CardItem[] = [];
  MEMORY_PHOTOS.forEach((photo, i) => {
    newCards.push({
      id: i * 2,
      pairId: i,
      image: photo,
      isFlipped: false,
      isMatched: false,
    });
    newCards.push({
      id: i * 2 + 1,
      pairId: i,
      image: photo,
      isFlipped: false,
      isMatched: false,
    });
  });

  for (let i = newCards.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newCards[i], newCards[j]] = [newCards[j], newCards[i]];
  }
  return newCards;
}

export function PhotoMemoryGame({ onWin }: { onWin?: () => void }) {
  const [cards, setCards] = useState<CardItem[]>(createShuffledCards);
  const [flippedIndices, setFlippedIndices] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [matchedPairs, setMatchedPairs] = useState(0);
  const [isLocked, setIsLocked] = useState(false);
  const [hasWon, setHasWon] = useState(false);
  const [hasLost, setHasLost] = useState(false);

  const initGame = useCallback(() => {
    setCards(createShuffledCards());
    setFlippedIndices([]);
    setMoves(0);
    setMatchedPairs(0);
    setIsLocked(false);
    setHasWon(false);
    setHasLost(false);
  }, []);

  const handleCardClick = (index: number) => {
    if (isLocked || hasWon || hasLost || moves >= MAX_MEMORY_MOVES) return;
    const card = cards[index];
    if (card.isFlipped || card.isMatched) return;

    playSound("flip");

    const newCards = cards.map((c, i) => (i === index ? { ...c, isFlipped: true } : c));
    const newFlipped = [...flippedIndices, index];

    setCards(newCards);
    setFlippedIndices(newFlipped);

    if (newFlipped.length === 2) {
      const nextMoves = moves + 1;
      setMoves(nextMoves);
      setIsLocked(true);

      const [firstIdx, secondIdx] = newFlipped;
      const firstCard = newCards[firstIdx];
      const secondCard = newCards[secondIdx];

      if (firstCard.pairId === secondCard.pairId) {
        playSound("match");
        const matchedCards = newCards.map((c, i) =>
          i === firstIdx || i === secondIdx ? { ...c, isMatched: true } : c
        );
        setCards(matchedCards);
        setFlippedIndices([]);
        setIsLocked(false);
        const newMatched = matchedPairs + 1;
        setMatchedPairs(newMatched);

        if (newMatched === MEMORY_PHOTOS.length) {
          setHasWon(true);
          playSound("win");
          triggerConfetti();
          onWin?.();
        } else if (nextMoves >= MAX_MEMORY_MOVES) {
          setHasLost(true);
          playSound("miss");
        }
      } else {
        setTimeout(() => {
          setCards((prev) =>
            prev.map((c, i) =>
              i === firstIdx || i === secondIdx ? { ...c, isFlipped: false } : c
            )
          );
          setFlippedIndices([]);
          setIsLocked(false);
          if (nextMoves >= MAX_MEMORY_MOVES) {
            setHasLost(true);
            playSound("miss");
          }
        }, 850);
      }
    }
  };

  const movesLeft = Math.max(0, MAX_MEMORY_MOVES - moves);
  const isMoveWarning = moves >= 15;

  return (
    <div className="game-card">
      <div className="game-header">
        <span className="game-badge">🧩 SWEET MEMORY MATCH</span>
        <h2 className="game-title">Our Romantic Moments 💕</h2>
        <p className="game-subtitle">
          Find matching photo pairs of our sweetest memories within 20 moves.
        </p>
      </div>

      <div className="game-stats-bar">
        <div className={`stat-pill ${isMoveWarning ? "stat-warning-pill" : ""}`}>
          <span className="stat-label">Moves</span>
          <span className="stat-val">
            {moves} / {MAX_MEMORY_MOVES}
          </span>
        </div>
        <div className="stat-pill">
          <span className="stat-label">Left</span>
          <span className="stat-val">{movesLeft}</span>
        </div>
        <div className="stat-pill highlight-pill">
          <span className="stat-label">Pairs</span>
          <span className="stat-val">
            {matchedPairs} / {MEMORY_PHOTOS.length}
          </span>
        </div>
        <button type="button" className="reset-mini-btn" onClick={initGame} title="Restart Game">
          🔄 Restart
        </button>
      </div>

      {hasWon && (
        <div className="memory-win-banner">
          <div className="win-icon">💍💖🌸</div>
          <h3>You Completed Our Memory Puzzle, Nya Nya!</h3>
          <p>Every single photo is proof of how much I cherish you.</p>
          <button type="button" className="play-start-btn" onClick={initGame}>
            Play Again 🔄
          </button>
        </div>
      )}

      {hasLost && !hasWon && (
        <div className="memory-lose-banner">
          <div className="lose-icon">🥺💔</div>
          <h3>Out of Moves! ({MAX_MEMORY_MOVES}/{MAX_MEMORY_MOVES})</h3>
          <p>
            Don&apos;t be sad, my love! Every sweet moment with you is still safe in my heart.
          </p>
          <button type="button" className="play-start-btn" onClick={initGame}>
            Try Again 🔄
          </button>
        </div>
      )}

      <div className="memory-cards-grid">
        {cards.map((card, idx) => (
          <div
            key={card.id}
            className={`memory-card ${card.isFlipped ? "flipped" : ""} ${
              card.isMatched ? "matched" : ""
            }`}
            onClick={() => handleCardClick(idx)}
            role="button"
            tabIndex={0}
            aria-label={`Memory card ${idx + 1}`}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                handleCardClick(idx);
              }
            }}
          >
            <div className="memory-card-inner">
              <div className="memory-card-front">
                <span className="card-mystery-icon">💝</span>
                <span className="card-corner-sparkle">✨</span>
              </div>
              <div className="memory-card-back">
                {card.image && (
                  <img
                    src={card.image}
                    alt="Our Memory"
                    className="memory-card-img"
                    loading="lazy"
                  />
                )}
                {card.isMatched && <div className="matched-badge">❤️</div>}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Combined Romantic Game Center Component
// ─────────────────────────────────────────────────────────────
export function RomanticGameCenter({ onCelebrate, days }: { onCelebrate?: () => void; days?: number }) {
  const [activeGame, setActiveGame] = useState<"catch" | "memory">("catch");

  return (
    <div className="romantic-game-center">
      <div className="game-mode-nav" role="tablist" aria-label="Choose a game">
        <button
          type="button"
          role="tab"
          aria-selected={activeGame === "catch"}
          className={`game-mode-pill ${activeGame === "catch" ? "active" : ""}`}
          onClick={() => setActiveGame("catch")}
        >
          <span aria-hidden="true">🎯</span> Catch Falling Hearts
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeGame === "memory"}
          className={`game-mode-pill ${activeGame === "memory" ? "active" : ""}`}
          onClick={() => setActiveGame("memory")}
        >
          <span aria-hidden="true">🧩</span> Photo Memory Match
        </button>
      </div>

      {activeGame === "catch" && <CatchHeartGame days={days} />}
      {activeGame === "memory" && <PhotoMemoryGame onWin={onCelebrate} />}
    </div>
  );
}
