import { useState, useRef, useCallback, useEffect } from "react";
import { getAnniversaryDays } from "../utils/anniversary";

interface LoveQuestionProps {
  onYesCelebrate?: () => void;
  days?: number;
}

function CuteLoveSticker({ step, celebrated }: { step: number; celebrated: boolean }) {
  const mood = celebrated ? "celebrate" : step === 0 ? "happy" : step === 1 ? "plead" : step === 2 ? "shy" : step === 3 ? "cry" : "tease";

  return (
    <div className={`gif-sticker-box mood-${mood}`} aria-hidden="true">
      <svg viewBox="0 0 140 140" className="cute-heart-svg" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="heartGlow" cx="45%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#ff9bb4" />
            <stop offset="55%" stopColor="#de5377" />
            <stop offset="100%" stopColor="#b42d52" />
          </radialGradient>
          <radialGradient id="celebrateGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fce2d4" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#fce8ee" stopOpacity="0" />
          </radialGradient>
        </defs>

        <circle cx="70" cy="70" r="62" fill="url(#celebrateGlow)" />

        {/* Little floating accent hearts */}
        <path
          d="M24 38c0-4 3.5-7 7-4 3.5-3 7 0 7 4 0 5-7 10-7 10s-7-5-7-10z"
          fill="#ef8ba4"
          className="sticker-float-a"
        />
        <path
          d="M106 34c0-3.5 3-6 6-3.5 3-2.5 6 0 6 3.5 0 4.5-6 8.5-6 8.5s-6-4-6-8.5z"
          fill="#d89b7c"
          className="sticker-float-b"
        />
        {celebrated && (
          <path
            d="M63 19c0-4 3.5-7 7-4 3.5-3 7 0 7 4 0 5-7 10-7 10s-7-5-7-10z"
            fill="#e6557b"
            className="sticker-float-a"
          />
        )}

        {/* Main Kawaii Heart Character */}
        <path
          d="M70 116C70 116 22 86 22 52C22 34 36 23 51 23C60 23 66 28 70 35C74 28 80 23 89 23C104 23 118 34 118 52C118 86 70 116 70 116Z"
          fill="url(#heartGlow)"
          stroke="#ffffff"
          strokeWidth="3"
        />

        {/* Soft Highlight */}
        <ellipse cx="44" cy="42" rx="9" ry="5" transform="rotate(-28 44 42)" fill="#ffffff" fillOpacity="0.4" />

        {/* Blushing Cheeks */}
        <ellipse cx="46" cy="68" rx="8" ry="4.5" fill="#ffd2de" fillOpacity="0.72" />
        <ellipse cx="94" cy="68" rx="8" ry="4.5" fill="#ffd2de" fillOpacity="0.72" />

        {/* Eyes based on mood */}
        {mood === "celebrate" ? (
          <>
            <path d="M47 59 Q53 52 59 59" stroke="#280f18" strokeWidth="3.2" strokeLinecap="round" />
            <path d="M81 59 Q87 52 93 59" stroke="#280f18" strokeWidth="3.2" strokeLinecap="round" />
          </>
        ) : mood === "tease" ? (
          <>
            <path d="M47 59 Q53 52 59 59" stroke="#280f18" strokeWidth="3.2" strokeLinecap="round" />
            <circle cx="87" cy="58" r="4.5" fill="#280f18" />
            <circle cx="88.5" cy="56.5" r="1.5" fill="#ffffff" />
          </>
        ) : (
          <>
            <circle cx="53" cy="58" r={mood === "plead" || mood === "cry" ? 5.2 : 4.5} fill="#280f18" />
            <circle cx="54.6" cy="56.4" r="1.7" fill="#ffffff" />
            <circle cx="87" cy="58" r={mood === "plead" || mood === "cry" ? 5.2 : 4.5} fill="#280f18" />
            <circle cx="88.6" cy="56.4" r="1.7" fill="#ffffff" />
            {mood === "cry" && (
              <>
                <circle cx="51" cy="65" r="2.2" fill="#d9f0ff" />
                <circle cx="89" cy="65" r="2.2" fill="#d9f0ff" />
              </>
            )}
          </>
        )}

        {/* Mouth based on mood */}
        {mood === "celebrate" ? (
          <path d="M60 72 Q70 84 80 72 Z" fill="#fff5f7" stroke="#280f18" strokeWidth="2.5" strokeLinejoin="round" />
        ) : mood === "happy" || mood === "tease" ? (
          <path d="M61 73 Q70 81 79 73" stroke="#280f18" strokeWidth="3" strokeLinecap="round" />
        ) : mood === "plead" || mood === "shy" ? (
          <path d="M64 75 Q70 72 76 75" stroke="#280f18" strokeWidth="2.8" strokeLinecap="round" />
        ) : (
          <path d="M63 78 Q70 71 77 78" stroke="#280f18" strokeWidth="2.8" strokeLinecap="round" />
        )}
      </svg>
    </div>
  );
}

export function LoveQuestion({ onYesCelebrate, days: propDays }: LoveQuestionProps) {
  const days = propDays ?? getAnniversaryDays();
  const [noStep, setNoStep] = useState(0);
  const [noPos, setNoPos] = useState<{ top: number; left: number } | null>(null);
  const [hasSaidYes, setHasSaidYes] = useState(false);
  const noBtnRef = useRef<HTMLButtonElement | null>(null);
  const rowRef = useRef<HTMLDivElement | null>(null);

  const noMessages = [
    "No 🙈",
    "Are you sure? 🥺",
    `Think of our ${days} days! 💔`,
    "My heart will cry! 😭",
    "Catch me if you can! 🏃‍♀️💨",
    "Hehe you missed! 😝",
    "Nope! Say YES! 🥰",
    "Forever YES only! 💖",
  ];

  const subTexts = [
    "My sweet Nya Nya, you are my whole world 💕",
    "Are you really sure, my love? Look into my heart 🥺",
    `Every one of our ${days} beautiful days is written in my soul ✨`,
    "Don't break this heart that beats only for you, Nya Nya 💔",
    "Even the No button is too shy to stay! It keeps running! 🏃‍♀️💨",
    "See? Destiny itself wants you to say YES! 💘",
    "Your YES is my favorite word in the whole universe, my love 🥰",
    "I love you more than all the stars, my precious Nya Nya 🌙💖",
  ];

  const headlineTexts = [
    "Nya Nya, do you love me? 💖",
    "Eh? Think again, my love! 🥺",
    "Really? Remember our cuddles? 😣",
    "Please don't break my heart! 💔😭",
    "Hehe you can't catch NO! 😝💨",
    "Just say YES, my forever! 💘",
  ];

  const yesLabels = [
    "Yes! I love you! 💕",
    "Yes, my love! 💖",
    "YES! Forever yours! 💍💖",
    "YESSS! I love you most! 😘💘",
  ];

  const getYesLabel = () => {
    if (noStep === 0) return yesLabels[0];
    if (noStep === 1) return yesLabels[1];
    if (noStep === 2) return yesLabels[2];
    return yesLabels[3];
  };

  const computeSafeSpot = useCallback(() => {
    const row = rowRef.current;
    const btn = noBtnRef.current;
    if (!row || !btn) {
      return { top: 45, left: 65 };
    }
    const rowW = row.clientWidth;
    const rowH = row.clientHeight;
    const halfW = Math.min(btn.offsetWidth / 2 + 10, rowW * 0.35);
    const halfH = Math.min(btn.offsetHeight / 2 + 8, rowH * 0.35);

    const minX = halfW;
    const maxX = Math.max(minX + 10, rowW - halfW);
    const minY = halfH;
    const maxY = Math.max(minY + 10, rowH - halfH);

    const nextX = minX + Math.random() * (maxX - minX);
    const nextY = minY + Math.random() * (maxY - minY);
    return {
      left: Math.round(nextX),
      top: Math.round(nextY),
    };
  }, []);

  const moveNoButton = useCallback(() => {
    try { navigator.vibrate?.(12); } catch {}
    setNoPos(computeSafeSpot());
    setNoStep((prev) => prev + 1);
  }, [computeSafeSpot]);

  const handleNoEvade = useCallback(
    (e: React.SyntheticEvent) => {
      e.preventDefault();
      e.stopPropagation();
      moveNoButton();
    },
    [moveNoButton]
  );

  useEffect(() => {
    const row = rowRef.current;
    const btn = noBtnRef.current;
    if (!row || !btn || hasSaidYes) return;

    let ticking = false;
    const onPointerMove = (e: PointerEvent) => {
      if (ticking || e.pointerType === "touch") return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        const rect = btn.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dist = Math.hypot(e.clientX - cx, e.clientY - cy);
        if (dist < 95) {
          setNoPos(computeSafeSpot());
          setNoStep((s) => s + 1);
        }
      });
    };

    row.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => row.removeEventListener("pointermove", onPointerMove);
  }, [hasSaidYes, computeSafeSpot]);

  const handleYes = () => {
    try { navigator.vibrate?.([30, 20, 60]); } catch {}
    setHasSaidYes(true);
    onYesCelebrate?.();
  };

  const yesScale = Math.min(1.42, 1 + noStep * 0.1);

  return (
    <div className="love-question-card">
      {!hasSaidYes ? (
        <div className="question-content">
          <div className="section-eyebrow">💌 HEART TO HEART</div>

          <CuteLoveSticker step={noStep} celebrated={false} />

          <h2 className="question-headline">
            {headlineTexts[Math.min(noStep, headlineTexts.length - 1)]}
          </h2>

          <p className="question-subtext">
            {subTexts[Math.min(noStep, subTexts.length - 1)]}
          </p>

          <div ref={rowRef} className="question-btn-row">
            <button
              type="button"
              className="btn-yes pulse-glow"
              onClick={handleYes}
              style={{
                transform: `scale(${yesScale})`,
                zIndex: 5,
              }}
            >
              {getYesLabel()}
            </button>

            <button
              ref={noBtnRef}
              type="button"
              className={`btn-no ${noPos ? "btn-no-runaway" : ""}`}
              aria-label="No button runs away"
              onClick={handleNoEvade}
              onPointerDown={(e) => {
                if (e.pointerType !== "mouse") handleNoEvade(e);
              }}
              onPointerEnter={(e) => {
                if (e.pointerType === "mouse") handleNoEvade(e);
              }}
              style={
                noPos
                  ? {
                      position: "absolute",
                      top: `${noPos.top}px`,
                      left: `${noPos.left}px`,
                      transform: "translate(-50%, -50%)",
                      zIndex: 20,
                    }
                  : undefined
              }
            >
              {noMessages[Math.min(noStep, noMessages.length - 1)]}
            </button>
          </div>

          {noStep === 0 && (
            <p className="hint-pill hint-soft">👆 Try to tap NO — I dare you, Nya Nya! 😝</p>
          )}
          {noStep >= 1 && (
            <p className="hint-pill">
              ✨ Hehe! NO keeps running away — your heart wants to say YES! 🥰💖
            </p>
          )}
          {noStep >= 3 && (
            <p className="hint-pill hint-love">
              💘 Even the button knows you love me, Nya Nya! 💘
            </p>
          )}
        </div>
      ) : (
        <div className="celebration-content">
          <div className="celebration-badge">💖 FOREVER YOURS 💖</div>

          <CuteLoveSticker step={noStep} celebrated={true} />

          <h2 className="celebration-headline">
            YAYYY! Nya Nya loves me so much! 😘💘
          </h2>

          <p className="celebration-text">
            I knew it from the very first day, my precious Nya Nya!
            <br />
            Happy <strong>{days} Days</strong> Anniversary, my forever love!
            <br />
            You are my dream, my home, my everything.
            <br />
            I love you more than yesterday, and even more tomorrow. 🥂✨💍🌹
          </p>

          <div className="celebration-hearts-row" aria-hidden="true">
            <span>💖</span><span>✨</span><span>🌹</span><span>💍</span><span>🌹</span><span>✨</span><span>💖</span>
          </div>

          <button
            type="button"
            className="btn-replay-question"
            onClick={() => {
              setHasSaidYes(false);
              setNoStep(0);
              setNoPos(null);
            }}
          >
            Ask Me Again 💕
          </button>
        </div>
      )}
    </div>
  );
}
