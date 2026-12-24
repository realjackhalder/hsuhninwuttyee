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
      <svg viewBox="0 0 150 150" className="cute-heart-svg" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="heartGlowXmas" cx="45%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#ff8a99" />
            <stop offset="55%" stopColor="#e63e52" />
            <stop offset="100%" stopColor="#9d1629" />
          </radialGradient>
          <radialGradient id="santaHatGrad" cx="40%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#f05467" />
            <stop offset="100%" stopColor="#a8182b" />
          </radialGradient>
          <radialGradient id="auraGold" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#f2cc85" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#f2cc85" stopOpacity="0" />
          </radialGradient>
        </defs>

        <circle cx="75" cy="78" r="64" fill="url(#auraGold)" />

        {/* Little floating accent stars / hearts */}
        <path d="M22 46c0-4 3.5-7 7-4 3.5-3 7 0 7 4 0 5-7 10-7 10s-7-5-7-10z" fill="#f2cc85" className="sticker-float-a" />
        <path d="M114 42c0-3.5 3-6 6-3.5 3-2.5 6 0 6 3.5 0 4.5-6 8.5-6 8.5s-6-4-6-8.5z" fill="#ff9eaa" className="sticker-float-b" />

        {/* Main Heart Character */}
        <path
          d="M75 128C75 128 27 98 27 64C27 46 41 35 56 35C65 35 71 40 75 47C79 40 85 35 94 35C109 35 123 46 123 64C123 98 75 128 75 128Z"
          fill="url(#heartGlowXmas)"
          stroke="rgba(255,255,255,0.88)"
          strokeWidth="3"
        />

        {/* Santa Hat */}
        <g transform="rotate(-12 72 34)">
          <path d="M44 40 C52 8, 92 6, 108 26 C100 32, 86 38, 76 40 Z" fill="url(#santaHatGrad)" stroke="#ffffff" strokeWidth="1.5" />
          <rect x="40" y="34" width="56" height="12" rx="6" fill="#fffdf8" />
          <circle cx="109" cy="25" r="7.5" fill="#fffdf8" />
        </g>

        {/* Glossy Highlight */}
        <ellipse cx="49" cy="56" rx="8" ry="4.5" transform="rotate(-28 49 56)" fill="#ffffff" fillOpacity="0.36" />

        {/* Blushing Cheeks */}
        <ellipse cx="51" cy="80" rx="8" ry="4.5" fill="#ffd2de" fillOpacity="0.65" />
        <ellipse cx="99" cy="80" rx="8" ry="4.5" fill="#ffd2de" fillOpacity="0.65" />

        {/* Eyes */}
        {mood === "celebrate" ? (
          <>
            <path d="M52 71 Q58 64 64 71" stroke="#280f18" strokeWidth="3.2" strokeLinecap="round" />
            <path d="M86 71 Q92 64 98 71" stroke="#280f18" strokeWidth="3.2" strokeLinecap="round" />
          </>
        ) : mood === "tease" ? (
          <>
            <path d="M52 71 Q58 64 64 71" stroke="#280f18" strokeWidth="3.2" strokeLinecap="round" />
            <circle cx="92" cy="70" r="4.5" fill="#280f18" />
            <circle cx="93.5" cy="68.5" r="1.5" fill="#ffffff" />
          </>
        ) : (
          <>
            <circle cx="58" cy="70" r={mood === "plead" || mood === "cry" ? 5.2 : 4.5} fill="#280f18" />
            <circle cx="59.6" cy="68.4" r="1.7" fill="#ffffff" />
            <circle cx="92" cy="70" r={mood === "plead" || mood === "cry" ? 5.2 : 4.5} fill="#280f18" />
            <circle cx="93.6" cy="68.4" r="1.7" fill="#ffffff" />
            {mood === "cry" && (
              <>
                <circle cx="56" cy="77" r="2.2" fill="#d9f0ff" />
                <circle cx="94" cy="77" r="2.2" fill="#d9f0ff" />
              </>
            )}
          </>
        )}

        {/* Mouth */}
        {mood === "celebrate" ? (
          <path d="M65 84 Q75 96 85 84 Z" fill="#fff5f7" stroke="#280f18" strokeWidth="2.5" strokeLinejoin="round" />
        ) : mood === "happy" || mood === "tease" ? (
          <path d="M66 85 Q75 93 84 85" stroke="#280f18" strokeWidth="3" strokeLinecap="round" />
        ) : mood === "plead" || mood === "shy" ? (
          <path d="M69 87 Q75 84 81 87" stroke="#280f18" strokeWidth="2.8" strokeLinecap="round" />
        ) : (
          <path d="M68 90 Q75 83 82 90" stroke="#280f18" strokeWidth="2.8" strokeLinecap="round" />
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
    "Santa will be sad! 🎅",
    "Catch me if you can! 🏃‍♀️💨",
    "Hehe you missed! 😝",
    "Nope! Say YES! 🥰",
    "Forever YES only! 💖",
  ];

  const subTexts = [
    "My sweet Suzy, you are my favorite Christmas flower & gift 🌹",
    "Are you really sure, my love? Look under the mistletoe 🥺",
    `Every one of our ${days} days shines brighter with you ✨`,
    "Even the snow stops falling if you say no ❄️💔",
    "The No button is running faster than Santa's sleigh! 🛷💨",
    "See? Destiny itself wants you to say YES! 💘",
    "Your YES is the best gift I could ever unwrap 🥰",
    "I love you more than all the winter stars, Suzy 🌙💖",
  ];

  const headlineTexts = [
    "Suzy, do you love me this Christmas? 🎄🌹",
    "Eh? Think again, my love! 🥺",
    "Really? No Christmas cuddles? 😣",
    "Please don't break Santa's heart! 💔",
    "Hehe you can't catch NO! 😝💨",
    "Just say YES, my forever! 💘",
  ];

  const yesLabels = [
    "Yes! Merry Christmas! 💕",
    "Yes, my love! 💖",
    "YES! Forever yours! 💍",
    "YESSS! Best gift ever! 🎅💘",
  ];

  const getYesLabel = () => yesLabels[Math.min(noStep, yesLabels.length - 1)];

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

    return {
      left: Math.round(minX + Math.random() * (maxX - minX)),
      top: Math.round(minY + Math.random() * (maxY - minY)),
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

  const yesScale = Math.min(1.4, 1 + noStep * 0.1);

  return (
    <div className="love-question-card glass-surface">
      {!hasSaidYes ? (
        <div className="question-content">
          <div className="section-eyebrow">🎅 UNDER THE MISTLETOE</div>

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
            <p className="hint-pill hint-soft">👆 Try tapping NO — Santa dares you, Suzy! 😝</p>
          )}
          {noStep >= 1 && (
            <p className="hint-pill">
              ✨ Hehe! NO keeps running away — your heart wants to say YES! 🥰🎄
            </p>
          )}
        </div>
      ) : (
        <div className="celebration-content">
          <div className="celebration-badge">🎄 MERRY CHRISTMAS, MY LOVE 🎄</div>

          <CuteLoveSticker step={noStep} celebrated={true} />

          <h2 className="celebration-headline">
            YAYYY! Suzy loves me so much! 😘🌹
          </h2>

          <p className="celebration-text">
            I knew it from our very first day, my precious Suzy!
            <br />
            Celebrating <strong>{days} Days</strong> together this Christmas — and counting down to Year 2!
            <br />
            You are my home, my warmest light, my everything. 🥂✨💍🎄
          </p>

          <div className="celebration-hearts-row" aria-hidden="true">
            <span>🎄</span><span>✨</span><span>🎁</span><span>💍</span><span>🎁</span><span>✨</span><span>🎄</span>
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
