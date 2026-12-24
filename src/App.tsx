import { useState, useEffect, useCallback, useRef } from "react";
import { LoveTreeCanvas } from "./components/LoveTreeCanvas";
import { AnniversaryClock } from "./components/AnniversaryClock";
import { TypewriterLetter } from "./components/TypewriterLetter";
import { LoveQuestion } from "./components/LoveQuestion";
import { EscapeButton } from "./components/EscapeButton";
import { RomanticGameCenter } from "./components/RomanticGame";
import { MediaGallery } from "./components/MediaGallery";
import { MusicPlayer } from "./components/MusicPlayer";
import { ConfettiCanvas } from "./components/ConfettiCanvas";
import { SnowfallCanvas } from "./components/SnowfallCanvas";
import { triggerConfetti } from "./utils/confetti";
import { useAnniversaryTime, getNextAnniversaryCountdown, getCalendarMoment } from "./utils/anniversary";
import "./App.css";

type TabKey = "tree" | "gallery" | "game" | "question" | "escape";

interface TabItem {
  id: TabKey;
  icon: string;
  label: string;
  shortLabel: string;
}

const TABS: TabItem[] = [
  { id: "tree", icon: "🎄", label: "Christmas Tree", shortLabel: "Tree" },
  { id: "gallery", icon: "📸", label: "Memories", shortLabel: "Memories" },
  { id: "game", icon: "🎁", label: "Games", shortLabel: "Games" },
  { id: "question", icon: "🎅", label: "Love Me?", shortLabel: "Love Me?" },
  { id: "escape", icon: "💘", label: "Catch Me", shortLabel: "Catch Me" },
];

const TRANSITIONS: Record<TabKey, string> = {
  tree: "trans-daybreak",
  gallery: "trans-portal",
  game: "trans-fold",
  question: "trans-wash",
  escape: "trans-tear",
};

export default function App() {
  const [activeTab, setActiveTab] = useState<TabKey>("tree");
  const [slideDir, setSlideDir] = useState<"next" | "prev">("next");
  const [transitionKey, setTransitionKey] = useState(0);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const timeElapsed = useAnniversaryTime();
  const { days, timeZone, nowMs } = timeElapsed;
  const nowDate = new Date(nowMs);
  const calendarMoment = getCalendarMoment(nowDate, timeZone);
  const season = calendarMoment.season;
  const nextAnniv = getNextAnniversaryCountdown(nowDate, timeZone);

  const currentIdx = TABS.findIndex((t) => t.id === activeTab);

  useEffect(() => {
    document.title = `Merry Christmas & Happy New Year, Suzy! 🎄🎆 (Day ${days})`;
  }, [days]);

  const handleTabChange = useCallback(
    (tabId: TabKey, explicitDir?: "next" | "prev") => {
      const fromIdx = TABS.findIndex((t) => t.id === activeTab);
      const toIdx = TABS.findIndex((t) => t.id === tabId);
      setSlideDir(explicitDir ?? (toIdx >= fromIdx ? "next" : "prev"));
      setActiveTab(tabId);
      setTransitionKey((k) => k + 1);
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    },
    [activeTab]
  );

  const handleNextPage = useCallback(() => {
    const nextIdx = (currentIdx + 1) % TABS.length;
    handleTabChange(TABS[nextIdx].id, "next");
  }, [currentIdx, handleTabChange]);

  const handlePrevPage = useCallback(() => {
    const prevIdx = (currentIdx - 1 + TABS.length) % TABS.length;
    handleTabChange(TABS[prevIdx].id, "prev");
  }, [currentIdx, handleTabChange]);

  // Keyboard arrow navigation between pages (ignored while typing in inputs)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (document.querySelector(".lightbox-overlay")) return;
      if (e.key === "ArrowRight") handleNextPage();
      else if (e.key === "ArrowLeft") handlePrevPage();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleNextPage, handlePrevPage]);

  // Gentle horizontal swipe between pages on touch screens (ignores game/interactive arenas)
  const onTouchStartApp = (e: React.TouchEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement | null;
    if (
      target?.closest(
        ".gift-pop-arena, .slide-board-wrap, .ply-field, .question-btn-row, .interactive-tree, .lightbox-overlay, input, textarea"
      )
    ) {
      touchStartRef.current = null;
      return;
    }
    const touch = e.touches[0];
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const onTouchEndApp = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!touchStartRef.current) return;
    const touch = e.changedTouches[0];
    const dx = touch.clientX - touchStartRef.current.x;
    const dy = touch.clientY - touchStartRef.current.y;
    touchStartRef.current = null;
    if (Math.abs(dx) > 78 && Math.abs(dx) > Math.abs(dy) * 1.6) {
      if (dx < 0) handleNextPage();
      else handlePrevPage();
    }
  };

  const handleCelebrate = () => {
    triggerConfetti();
  };

  const pageMeta = TABS[(currentIdx + 1) % TABS.length];
  const prevMeta = TABS[(currentIdx - 1 + TABS.length) % TABS.length];

  return (
    <div
      className={`anniversary-app season-${season}`}
      onTouchStart={onTouchStartApp}
      onTouchEnd={onTouchEndApp}
    >
      <SnowfallCanvas season={season} />
      <ConfettiCanvas />
      <MusicPlayer />

      {/* Ambient Holiday Aurora Orbs */}
      <div className="bg-glow glow-crimson" aria-hidden="true" />
      <div className="bg-glow glow-gold" aria-hidden="true" />
      <div className="bg-glow glow-pine" aria-hidden="true" />

      {/* Top Navigation Bar (Desktop & iPad Pro full tabs; S26 Ultra slim header) */}
      <header className="main-nav-bar">
        <div className="top-nav-inner">
          <button
            type="button"
            className="brand-badge"
            onClick={() => handleTabChange("tree")}
            aria-label="Go to Christmas Tree home"
          >
            <span className="brand-heart" aria-hidden="true">🎄</span>
            <span className="brand-name">Suzy</span>
            <span className="brand-day-pill">Day {days}</span>
          </button>

          <nav className="nav-tabs" role="tablist" aria-label="Christmas & Anniversary Sections">
            {TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  className={`nav-tab-btn ${isActive ? "active" : ""}`}
                  onClick={() => handleTabChange(tab.id)}
                >
                  <span className="tab-icon" aria-hidden="true">{tab.icon}</span>
                  <span className="tab-text">{tab.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="header-spacer" aria-hidden="true" />
        </div>
      </header>

      {/* Main Content Area with Layered Page Deck Transitions */}
      <main className="content-container">
        <div
          key={`${activeTab}-${transitionKey}`}
          className={`page-stage ${TRANSITIONS[activeTab]} dir-${slideDir}`}
        >
        {/* ── TAB 1: CHRISTMAS TREE, 2ND YEAR COUNTDOWN & LETTER ── */}
        {activeTab === "tree" && (
          <div className="tab-pane" role="tabpanel">
            <section className="hero-banner">
              <div className="hero-tag-row">
                <span className="hero-tag">{calendarMoment.badge}</span>
              </div>
              <h1 className="hero-heading">
                For My Dearest <span className="gradient-name">Suzy</span>
              </h1>
              <p className="hero-dates">
                April 14, 2025 — Counting down to our {nextAnniv.ordinal} Year ({nextAnniv.dateLabel})
              </p>
              <div className="hero-ornament" aria-hidden="true">
                <span className="ornament-line" />
                <span className="ornament-icon">🌹</span>
                <span className="ornament-icon">❄️</span>
                <span className="ornament-icon">🎆</span>
                <span className="ornament-icon">🌹</span>
                <span className="ornament-line" />
              </div>
              <div className="hero-celebrate-wrap">
                <button type="button" className="hero-celebrate-btn" onClick={handleCelebrate}>
                  🎆 Celebrate Christmas &amp; New Year ✨
                </button>
              </div>
            </section>

            <AnniversaryClock timeElapsed={timeElapsed} />

            <div className="tree-and-letter-grid">
              <div className="tree-column glass-surface">
                <LoveTreeCanvas days={days} />
              </div>

              <div className="letter-column glass-surface">
                <div className="letter-header-badge">
                  <span aria-hidden="true">🌹</span>
                  <span>Holiday Letter For Suzy</span>
                </div>
                <TypewriterLetter days={days} />
              </div>
            </div>

            <section className="milestones-section glass-surface">
              <span className="milestones-eyebrow">OUR TIMELINE</span>
              <h3 className="milestones-title">✨ Our Journey to Year {nextAnniv.yearNumber} ✨</h3>
              <div className="milestones-grid">
                <div className="milestone-card">
                  <div className="milestone-icon" aria-hidden="true">🌱</div>
                  <div className="milestone-date">April 14, 2025</div>
                  <div className="milestone-name">The First Day</div>
                  <p>Two worlds aligned and our love story began.</p>
                </div>

                <div className="milestone-card">
                  <div className="milestone-icon" aria-hidden="true">🥂</div>
                  <div className="milestone-date">April 14, 2026</div>
                  <div className="milestone-name">Year One Together</div>
                  <p>365 days of laughter, cuddles, and endless growth.</p>
                </div>

                <div className="milestone-card highlight-card">
                  <div className="milestone-icon" aria-hidden="true">🎄</div>
                  <div className="milestone-date">Day {days} (Today)</div>
                  <div className="milestone-name">Merry Christmas &amp; New Year!</div>
                  <p>Winter roses, twinkling lights, and stepping into 2027 together.</p>
                </div>

                <div className="milestone-card gold-card">
                  <div className="milestone-icon" aria-hidden="true">💍</div>
                  <div className="milestone-date">{nextAnniv.dateLabel}</div>
                  <div className="milestone-name">{nextAnniv.ordinal} Anniversary</div>
                  <p>{nextAnniv.daysLeft} days until we celebrate Year {nextAnniv.yearNumber}!</p>
                </div>

                <div className="milestone-card">
                  <div className="milestone-icon" aria-hidden="true">♾️</div>
                  <div className="milestone-date">Forever</div>
                  <div className="milestone-name">Every Tomorrow</div>
                  <p>Holding your hand through every winter yet to come.</p>
                </div>
              </div>
            </section>
          </div>
        )}

        {/* ── TAB 2: MEMORIES & VIDEOS ───────────────────────────── */}
        {activeTab === "gallery" && (
          <div className="tab-pane" role="tabpanel">
            <MediaGallery days={days} />
          </div>
        )}

        {/* ── TAB 3: NEW CHRISTMAS GAMES ─────────────────────────── */}
        {activeTab === "game" && (
          <div className="tab-pane" role="tabpanel">
            <RomanticGameCenter days={days} onCelebrate={handleCelebrate} />
          </div>
        )}

        {/* ── TAB 4: LOVE ME? ────────────────────────────────────── */}
        {activeTab === "question" && (
          <div className="tab-pane" role="tabpanel">
            <div className="question-wrapper">
              <LoveQuestion days={days} onYesCelebrate={handleCelebrate} />
            </div>
          </div>
        )}

        {/* ── TAB 5: CATCH ME ────────────────────────────────────── */}
        {activeTab === "escape" && (
          <div className="tab-pane" role="tabpanel">
            <section className="escape-game-box glass-surface">
              <span className="section-eyebrow">🎅 HOLIDAY CHALLENGE</span>
              <div className="escape-intro">
                <h2>Can You Catch Santa&apos;s Heart? 💘</h2>
                <p>
                  A playful Christmas game for Suzy: try to tap the runaway button!
                  <br />
                  (Don&apos;t worry, it surrenders after 4 dodges!)
                </p>
              </div>

              <div className="escape-canvas-center">
                <EscapeButton
                  label="Catch Santa's Heart 💨"
                  caughtLabel="You Caught My Heart, Suzy! 🎄💖"
                  patience={4}
                  skittishness={65}
                  onCaught={handleCelebrate}
                />
              </div>

              <p className="escape-note">
                ✨ No matter how fast it runs, my heart always belongs to Suzy ✨
              </p>
            </section>
          </div>
        )}
        </div>

        {/* Multi-Page Deck Prev / Dots / Next Bar */}
        <div className="deck-pager-bar" aria-label="Page navigation">
          <button
            type="button"
            className="deck-pager-btn prev"
            onClick={handlePrevPage}
            aria-label={`Previous page: ${prevMeta.label}`}
          >
            <span aria-hidden="true">‹</span>
            <span className="pager-label">{prevMeta.shortLabel}</span>
          </button>

          <div className="deck-pager-center">
            <div className="deck-dots" role="tablist" aria-label="Pages">
              {TABS.map((tab, idx) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={idx === currentIdx}
                  aria-label={`Go to page ${idx + 1}: ${tab.label}`}
                  className={`deck-dot ${idx === currentIdx ? "active" : ""}`}
                  onClick={() => handleTabChange(tab.id)}
                />
              ))}
            </div>
            <span className="deck-counter">
              {String(currentIdx + 1).padStart(2, "0")} / {String(TABS.length).padStart(2, "0")}
            </span>
          </div>

          <button
            type="button"
            className="deck-pager-btn next"
            onClick={handleNextPage}
            aria-label={`Next page: ${pageMeta.label}`}
          >
            <span className="pager-label">Next: {pageMeta.shortLabel}</span>
            <span aria-hidden="true">›</span>
          </button>
        </div>
      </main>

      <footer className="anniversary-footer">
        <p>
          Dedicated to <strong>Suzy</strong> with all my love 🎄❤️
        </p>
        <p className="footer-small">
          Day {days} • {nextAnniv.daysLeft} days until our {nextAnniv.ordinal} Anniversary ✨
        </p>
      </footer>

      {/* Galaxy S26 Ultra & Mobile Ergonomic Floating Bottom Dock */}
      <nav className="mobile-bottom-dock" role="tablist" aria-label="Christmas & Anniversary Sections">
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              className={`dock-tab-btn ${isActive ? "active" : ""}`}
              onClick={() => handleTabChange(tab.id)}
            >
              <span className="dock-tab-pill">
                <span className="dock-tab-icon" aria-hidden="true">{tab.icon}</span>
              </span>
              <span className="dock-tab-label">{tab.shortLabel}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
