import { useState, useEffect } from "react";
import { LoveTreeCanvas } from "./components/LoveTreeCanvas";
import { AnniversaryClock } from "./components/AnniversaryClock";
import { TypewriterLetter } from "./components/TypewriterLetter";
import { LoveQuestion } from "./components/LoveQuestion";
import { EscapeButton } from "./components/EscapeButton";
import { RomanticGameCenter } from "./components/RomanticGame";
import { MediaGallery } from "./components/MediaGallery";
import { MusicPlayer } from "./components/MusicPlayer";
import { ConfettiCanvas } from "./components/ConfettiCanvas";
import { triggerConfetti } from "./utils/confetti";
import { useAnniversaryTime } from "./utils/anniversary";
import "./App.css";

type TabKey = "tree" | "gallery" | "game" | "question" | "escape";

interface TabItem {
  id: TabKey;
  icon: string;
  label: string;
  shortLabel: string;
}

const TABS: TabItem[] = [
  { id: "tree", icon: "🌸", label: "Our Love Tree", shortLabel: "Our Love" },
  { id: "gallery", icon: "📸", label: "Memories", shortLabel: "Memories" },
  { id: "game", icon: "🎮", label: "Play Games", shortLabel: "Games" },
  { id: "question", icon: "💌", label: "Love Me?", shortLabel: "Love Me?" },
  { id: "escape", icon: "💘", label: "Catch Me", shortLabel: "Catch Me" },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<TabKey>("tree");
  const timeElapsed = useAnniversaryTime();
  const { days } = timeElapsed;

  useEffect(() => {
    document.title = `Happy Day ${days} Anniversary, Nya Nya! 💖`;
  }, [days]);

  const handleTabChange = (tabId: TabKey) => {
    setActiveTab(tabId);
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  };

  const handleCelebrate = () => {
    triggerConfetti();
  };

  return (
    <div className="anniversary-app">
      <ConfettiCanvas />

      {/* Ambient Dreamy Rosewater & Champagne Bokeh Orbs */}
      <div className="bg-glow glow-top-left" aria-hidden="true" />
      <div className="bg-glow glow-top-right" aria-hidden="true" />
      <div className="bg-glow glow-bottom-right" aria-hidden="true" />

      {/* Top Navigation Shell (Tablet/iPad Pro & Desktop full bar; Mobile slim header + music) */}
      <header className="main-nav-bar">
        <div className="top-nav-inner">
          <button
            type="button"
            className="brand-badge"
            onClick={() => handleTabChange("tree")}
            aria-label="Go to Our Love Tree home"
          >
            <span className="brand-heart" aria-hidden="true">💖</span>
            <span className="brand-name">Nya Nya</span>
            <span className="brand-day-pill">Day {days}</span>
          </button>

          {/* Desktop & iPad Pro Centered Pill Tabs */}
          <nav className="nav-tabs" role="tablist" aria-label="Anniversary Sections">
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

          <div className="header-music-wrap">
            <MusicPlayer />
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="content-container">
        {/* ── TAB 1: OUR LOVE TREE, CLOCK, LETTER & MILESTONES ───── */}
        {activeTab === "tree" && (
          <div className="tab-pane fade-in" role="tabpanel">
            <section className="hero-banner">
              <div className="hero-tag-row">
                <span className="hero-tag">HAPPY {days} DAYS ANNIVERSARY</span>
              </div>
              <h1 className="hero-heading">
                For My Dearest <span className="gradient-name">Nya Nya</span>
              </h1>
              <p className="hero-dates">
                April 14, 2025 — Today (Day {days}) &amp; Forever
              </p>
              <div className="hero-ornament" aria-hidden="true">
                <span className="ornament-line" />
                <span className="ornament-icon">🌹</span>
                <span className="ornament-line" />
              </div>
            </section>

            <AnniversaryClock timeElapsed={timeElapsed} />

            <div className="tree-and-letter-grid">
              <div className="tree-column">
                <LoveTreeCanvas days={days} />
              </div>

              <div className="letter-column">
                <div className="letter-header-badge">
                  <span aria-hidden="true">💌</span>
                  <span>A Love Letter For You</span>
                </div>
                <TypewriterLetter days={days} />
              </div>
            </div>

            <section className="milestones-section">
              <span className="milestones-eyebrow">OUR TIMELINE</span>
              <h3 className="milestones-title">✨ Our Journey Milestones ✨</h3>
              <div className="milestones-grid">
                <div className="milestone-card">
                  <div className="milestone-icon" aria-hidden="true">🌱</div>
                  <div className="milestone-date">April 14, 2025</div>
                  <div className="milestone-name">The First Day</div>
                  <p>The day two worlds aligned and our love story began.</p>
                </div>

                <div className="milestone-card">
                  <div className="milestone-icon" aria-hidden="true">🌹</div>
                  <div className="milestone-date">Day 100</div>
                  <div className="milestone-name">Falling Deeper</div>
                  <p>Realizing that life with you is a thousand times sweeter.</p>
                </div>

                <div className="milestone-card">
                  <div className="milestone-icon" aria-hidden="true">🥂</div>
                  <div className="milestone-date">Day 365</div>
                  <div className="milestone-name">One Year Together</div>
                  <p>365 days of laughter, cuddles, and endless growth.</p>
                </div>

                <div className="milestone-card highlight-card">
                  <div className="milestone-icon" aria-hidden="true">💖</div>
                  <div className="milestone-date">Day {days} (Today!)</div>
                  <div className="milestone-name">{days} Days Strong</div>
                  <p>More in love with you today than yesterday, and even more tomorrow.</p>
                </div>

                <div className="milestone-card">
                  <div className="milestone-icon" aria-hidden="true">♾️</div>
                  <div className="milestone-date">Forever</div>
                  <div className="milestone-name">Every Tomorrow</div>
                  <p>Holding your hand through every chapter yet to come.</p>
                </div>
              </div>
            </section>
          </div>
        )}

        {/* ── TAB 2: MEMORIES & VIDEOS ───────────────────────────── */}
        {activeTab === "gallery" && (
          <div className="tab-pane fade-in" role="tabpanel">
            <MediaGallery days={days} />
          </div>
        )}

        {/* ── TAB 3: PLAY GAMES ──────────────────────────────────── */}
        {activeTab === "game" && (
          <div className="tab-pane fade-in" role="tabpanel">
            <RomanticGameCenter days={days} onCelebrate={handleCelebrate} />
          </div>
        )}

        {/* ── TAB 4: DO YOU LOVE ME? ─────────────────────────────── */}
        {activeTab === "question" && (
          <div className="tab-pane fade-in" role="tabpanel">
            <div className="question-wrapper">
              <LoveQuestion days={days} onYesCelebrate={handleCelebrate} />
            </div>
          </div>
        )}

        {/* ── TAB 5: CATCH ME ────────────────────────────────────── */}
        {activeTab === "escape" && (
          <div className="tab-pane fade-in" role="tabpanel">
            <section className="escape-game-box">
              <span className="section-eyebrow">💘 PLAYFUL CHALLENGE</span>
              <div className="escape-intro">
                <h2>Can You Catch My Heart? 💘</h2>
                <p>
                  A playful game for Nya Nya: try to tap the runaway button!
                  <br />
                  (Don&apos;t worry, it surrenders after 4 dodges!)
                </p>
              </div>

              <div className="escape-canvas-center">
                <EscapeButton
                  label="Try To Catch Me 💨"
                  caughtLabel="You Caught My Heart, Nya Nya! 💖"
                  patience={4}
                  skittishness={65}
                  onCaught={handleCelebrate}
                />
              </div>

              <p className="escape-note">
                ✨ No matter how fast it runs, my heart will always belong to Nya Nya ✨
              </p>
            </section>
          </div>
        )}
      </main>

      {/* Romantic Footer */}
      <footer className="anniversary-footer">
        <p>
          Dedicated to <strong>Nya Nya</strong> with all my love ❤️
        </p>
        <p className="footer-small">
          Celebrating {days} Days of Love 💕
        </p>
      </footer>

      {/* Galaxy S26 Ultra & Mobile Ergonomic Floating Bottom Tab Dock */}
      <nav className="mobile-bottom-dock" role="tablist" aria-label="Anniversary Sections">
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
