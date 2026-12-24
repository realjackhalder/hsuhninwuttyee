import { useEffect, useState, useMemo } from "react";
import { getAnniversaryDays, getNextAnniversaryCountdown } from "../utils/anniversary";
import { loadWishes, saveWishes, type WishItem } from "../utils/storage";

interface TypewriterLetterProps {
  days?: number;
}

export function TypewriterLetter({ days: propDays }: TypewriterLetterProps) {
  const days = propDays ?? getAnniversaryDays();
  const nextAnniv = getNextAnniversaryCountdown();

  const loveLetterLines = useMemo(
    () => [
      "Dear Suzy,",
      "",
      "Merry Christmas & Happy New Year, my warmest star. 🎄🎆",
      `It has been ${days} sparkling days since April 14, 2025,`,
      "and every single season with you feels softer and brighter.",
      "",
      "I love the sound of your laugh in winter air.",
      "I love your sleepy eyes and the warmth of your hand.",
      "Out of every rose & gift under the tree, you are my favorite.",
      "Every flower reminds me of how softly you brighten my life.",
      "",
      `Only ${nextAnniv.daysLeft} days left until our ${nextAnniv.ordinal} year anniversary`,
      `on ${nextAnniv.dateLabel} — I can't wait to celebrate with you.`,
      "",
      "I love you today, tonight, under the Christmas lights & winter blooms,",
      "and for every chapter yet to come.",
      "",
      "— Yours always & forever ❤️🎅",
    ],
    [days, nextAnniv.daysLeft, nextAnniv.ordinal, nextAnniv.dateLabel]
  );

  const [displayedLines, setDisplayedLines] = useState<string[]>([]);
  const [currentLineIndex, setCurrentLineIndex] = useState(0);
  const [currentCharIndex, setCurrentCharIndex] = useState(0);

  // Client-side persistent Christmas Wish Jar
  const [wishes, setWishes] = useState<WishItem[]>(loadWishes);
  const [wishInput, setWishInput] = useState("");

  const isFinished = currentLineIndex >= loveLetterLines.length;

  useEffect(() => {
    if (currentLineIndex >= loveLetterLines.length) {
      return;
    }

    const currentFullLine = loveLetterLines[currentLineIndex] ?? "";

    if (currentFullLine.length === 0) {
      const timeout = setTimeout(() => {
        setDisplayedLines((prev) => {
          const next = [...prev];
          next[currentLineIndex] = "";
          return next;
        });
        setCurrentLineIndex((idx) => idx + 1);
        setCurrentCharIndex(0);
      }, 120);
      return () => clearTimeout(timeout);
    }

    if (currentCharIndex < currentFullLine.length) {
      const timeout = setTimeout(() => {
        setDisplayedLines((prev) => {
          const next = [...prev];
          next[currentLineIndex] = currentFullLine.slice(0, currentCharIndex + 1);
          return next;
        });
        setCurrentCharIndex((c) => c + 1);
      }, 24);
      return () => clearTimeout(timeout);
    } else {
      const timeout = setTimeout(() => {
        setCurrentLineIndex((idx) => idx + 1);
        setCurrentCharIndex(0);
      }, 200);
      return () => clearTimeout(timeout);
    }
  }, [currentLineIndex, currentCharIndex, loveLetterLines]);

  const restartTyping = () => {
    setDisplayedLines([]);
    setCurrentLineIndex(0);
    setCurrentCharIndex(0);
  };

  const revealFullLetter = () => {
    setDisplayedLines([...loveLetterLines]);
    setCurrentLineIndex(loveLetterLines.length);
    setCurrentCharIndex(0);
  };

  const handleAddWish = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = wishInput.trim();
    if (!trimmed) return;
    const nextWish: WishItem = {
      id: `w-${Date.now()}`,
      text: trimmed,
      createdAt: new Date().toLocaleDateString(undefined, { month: "short", day: "numeric" }),
    };
    const nextList = [nextWish, ...wishes].slice(0, 8);
    setWishes(nextList);
    saveWishes(nextList);
    setWishInput("");
  };

  return (
    <div className="typewriter-container">
      <div className="typewriter-paper">
        <div className="paper-pin" aria-hidden="true">🌹</div>
        <div className="paper-content">
          {displayedLines.map((rawLine, idx) => {
            const line = rawLine ?? "";
            const isSalutation = line.startsWith("Dear");
            const isSignature = line.startsWith("—");

            return (
              <p
                key={idx}
                className={`letter-line ${isSalutation ? "letter-salutation" : ""} ${
                  isSignature ? "letter-signature" : ""
                }`}
              >
                {line || "\u00A0"}
                {idx === currentLineIndex && !isFinished && (
                  <span className="typewriter-cursor">|</span>
                )}
              </p>
            );
          })}
          {displayedLines.length === 0 && (
            <p className="letter-line letter-salutation">
              <span className="typewriter-cursor">|</span>
            </p>
          )}
        </div>

        <div className="letter-footer-action">
          {isFinished ? (
            <button
              type="button"
              className="btn-replay"
              onClick={restartTyping}
              title="Replay Christmas letter"
            >
              <span className="btn-replay-icon" aria-hidden="true">💌</span>
              <span className="btn-replay-text">Replay Letter</span>
              <span className="btn-replay-sparkle" aria-hidden="true">✨</span>
            </button>
          ) : (
            <button
              type="button"
              className="btn-reveal-letter"
              onClick={revealFullLetter}
            >
              Read Full Letter ✨
            </button>
          )}
        </div>
      </div>

      {/* Persistent Christmas Wish Jar (saved in browser localStorage) */}
      <div className="wish-jar-panel">
        <div className="wish-jar-header">
          <span aria-hidden="true">🌹</span>
          <span>Christmas &amp; New Year Wish Jar</span>
        </div>
        <form className="wish-form" onSubmit={handleAddWish}>
          <input
            type="text"
            className="wish-input"
            value={wishInput}
            onChange={(e) => setWishInput(e.target.value)}
            placeholder="Write a holiday wish for us..."
            maxLength={120}
            aria-label="Write a Christmas wish"
          />
          <button type="submit" className="wish-add-btn">
            Save
          </button>
        </form>
        <ul className="wish-list">
          {wishes.slice(0, 4).map((w) => (
            <li key={w.id} className="wish-item">
              <span className="wish-bullet" aria-hidden="true">🎁</span>
              <span className="wish-text">{w.text}</span>
              <span className="wish-date">{w.createdAt}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
