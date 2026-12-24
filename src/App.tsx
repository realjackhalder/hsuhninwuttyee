import { useState, useEffect, useCallback } from "react";
import { LoveTreeCanvas } from "./components/LoveTreeCanvas";
import { AnniversaryClock } from "./components/AnniversaryClock";
import { Letters } from "./components/Letters";
import { FeaturedLetter } from "./components/FeaturedLetter";
import { FlowerPuppyGame } from "./components/FlowerPuppyGame";
import { MediaGallery } from "./components/MediaGallery";
import { MusicPlayer } from "./components/MusicPlayer";
import { ConfettiCanvas } from "./components/ConfettiCanvas";
import { SnowfallCanvas } from "./components/SnowfallCanvas";
import {
  AnimalBadge,
  BearDoll,
  BunnyDoll,
  CatDoll,
  DollRow,
  FloatingHearts,
  HeartDivider,
  HeartIcon,
  LightsGarland,
  PawDivider,
  PuppyDoll,
} from "./components/Decor";
import { triggerConfetti } from "./utils/confetti";
import { useAnniversaryTime, getNextAnniversaryCountdown } from "./utils/anniversary";
import "./App.css";

type TabKey = "home" | "letters" | "memories" | "garden";

interface TabItem {
  id: TabKey;
  icon: string;
  label: string;
}

const TABS: TabItem[] = [
  { id: "home", icon: "🎄", label: "Home" },
  { id: "letters", icon: "💌", label: "Letters" },
  { id: "memories", icon: "📸", label: "Memories" },
  { id: "garden", icon: "🐶", label: "Garden" },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<TabKey>("home");

  const timeElapsed = useAnniversaryTime();
  const { days, timeZone, nowMs } = timeElapsed;
  const nowDate = new Date(nowMs);
  const nextAnniv = getNextAnniversaryCountdown(nowDate, timeZone);

  useEffect(() => {
    document.title = `Merry Christmas & Happy New Year, Suzy! 🎄🎆 (Day ${days})`;
  }, [days]);

  const goTo = useCallback((tab: TabKey) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, []);

  const celebrate = useCallback(() => triggerConfetti(), []);

  return (
    <div className="app">
      <div className="app-bg" aria-hidden="true" />
      <SnowfallCanvas season="winter" />
      <ConfettiCanvas />
      <MusicPlayer />

      {/* ── Header: twinkling lights + navigation ─────────────── */}
      <header className="site-header">
        <LightsGarland count={22} />
        <div className="nav-row">
          <button type="button" className="brand" onClick={() => goTo("home")} aria-label="Go to Home">
            <span className="brand-icon" aria-hidden="true">🎄</span>
            <HeartIcon size={14} variant="filled" />
            <span className="brand-name">Suzy</span>
            <span className="brand-day">Day {days}</span>
          </button>

          <nav className="tabs" role="tablist" aria-label="Website sections">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.id}
                className={`tab ${activeTab === tab.id ? "is-active" : ""}`}
                onClick={() => goTo(tab.id)}
              >
                <span aria-hidden="true">{tab.icon}</span>
                {tab.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="content">
        <div key={activeTab} className="page" role="tabpanel">
          {/* ── HOME ───────────────────────────────────────────── */}
          {activeTab === "home" && (
            <>
              <section className="hero card card--candy">
                <FloatingHearts />
                <span className="hero-eyebrow">
                  <HeartIcon size={16} variant="filled" beat />
                  Merry Christmas &amp; Happy New Year 2027
                  <HeartIcon size={16} variant="filled" beat />
                </span>
                <h1 className="hero-title">
                  Happy Holidays,
                  <span className="script hero-name">Suzy!</span>
                </h1>
                <p className="hero-sub">
                  {days} golden days together since April 14, 2025 — and {nextAnniv.daysLeft} more until our{" "}
                  {nextAnniv.ordinal} anniversary on {nextAnniv.dateLabel}.
                </p>

                <DollRow />

                <div className="hero-actions">
                  <button type="button" className="btn btn--gold" onClick={celebrate}>
                    🎆 Celebrate together
                  </button>
                  <button type="button" className="btn btn--ghost" onClick={() => goTo("letters")}>
                    💌 Read the letters
                  </button>
                  <button type="button" className="btn btn--ghost" onClick={() => goTo("garden")}>
                    🐶 Play in the garden
                  </button>
                </div>
              </section>

              <div className="home-grid">
                <section className="card tree-card" aria-label="Interactive Christmas tree">
                  <LoveTreeCanvas days={days} />
                </section>
                <AnniversaryClock timeElapsed={timeElapsed} />
              </div>

              <HeartDivider />

              <FeaturedLetter onOpenAll={() => goTo("letters")} />

              <PawDivider />

              <section className="greetings" aria-label="Holiday wishes">
                <article className="greeting card">
                  <AnimalBadge kind="bear" />
                  <h3>
                    Merry Christmas 🎄 <HeartIcon size={18} />
                  </h3>
                  <p>May your day be warm, cozy and full of cuddles, cocoa and twinkling lights.</p>
                </article>
                <article className="greeting card greeting--gold">
                  <AnimalBadge kind="puppy" />
                  <h3>
                    Happy New Year 🎆 <HeartIcon size={18} variant="filled" />
                  </h3>
                  <p>Here&apos;s to 2027: more adventures, more puppies, and every one of them with you.</p>
                </article>
                <article className="greeting card">
                  <AnimalBadge kind="bunny" />
                  <h3>
                    Always, Suzy <HeartIcon size={18} beat />
                  </h3>
                  <p>Thank you for every laugh, every hug and every day. I love you endlessly.</p>
                </article>
              </section>

              <HeartDivider />

              <section className="timeline card" aria-label="Our timeline">
                <header className="sec-head">
                  <span className="eyebrow">🐾 Our timeline</span>
                  <h2 className="sec-title">
                    The road to <span className="script">2027</span>
                  </h2>
                </header>
                <ol className="timeline-list">
                  <li>
                    <span className="t-dot">🌱</span>
                    <div>
                      <time>April 14, 2025</time>
                      <h4>The first day</h4>
                      <p>Two worlds met and our story began.</p>
                    </div>
                  </li>
                  <li>
                    <span className="t-dot">🥂</span>
                    <div>
                      <time>April 14, 2026</time>
                      <h4>Year one together</h4>
                      <p>365 days of laughter, cuddles and growing side by side.</p>
                    </div>
                  </li>
                  <li className="is-now">
                    <span className="t-dot">🎄</span>
                    <div>
                      <time>Day {days} · now</time>
                      <h4>Christmas &amp; New Year</h4>
                      <p>Warm lights, cozy dolls and stepping into 2027 hand in hand.</p>
                    </div>
                  </li>
                  <li>
                    <span className="t-dot">💍</span>
                    <div>
                      <time>{nextAnniv.dateLabel}</time>
                      <h4>{nextAnniv.ordinal} anniversary</h4>
                      <p>{nextAnniv.daysLeft} days to go until we celebrate year {nextAnniv.yearNumber}.</p>
                    </div>
                  </li>
                </ol>
              </section>
            </>
          )}

          {/* ── LETTERS ────────────────────────────────────────── */}
          {activeTab === "letters" && <Letters days={days} />}

          {/* ── MEMORIES ───────────────────────────────────────── */}
          {activeTab === "memories" && <MediaGallery days={days} />}

          {/* ── GARDEN (the only game) ─────────────────────────── */}
          {activeTab === "garden" && <FlowerPuppyGame onWin={celebrate} />}
        </div>

        {/* Section hand-off: gentle "what's next" link */}
        <nav className="next-up" aria-label="Next section">
          {TABS.filter((t) => t.id !== activeTab).map((t) => (
            <button key={t.id} type="button" className="next-link" onClick={() => goTo(t.id)}>
              {t.icon} {t.label}
            </button>
          ))}
        </nav>
      </main>

      <footer className="footer">
        <div className="footer-animals" aria-hidden="true">
          <BearDoll size={64} />
          <PuppyDoll size={72} />
          <CatDoll size={64} />
          <BunnyDoll size={64} />
        </div>
        <div className="footer-hearts" aria-hidden="true">
          <HeartIcon size={16} />
          <HeartIcon size={22} variant="filled" beat />
          <HeartIcon size={16} />
        </div>
        <p>
          Merry Christmas &amp; Happy New Year 2027 — for <strong>Suzy</strong>
        </p>
        <p className="footer-small">
          Day {days} · {nextAnniv.daysLeft} days until our {nextAnniv.ordinal} anniversary ✨
        </p>
      </footer>

      {/* Mobile dock */}
      <nav className="dock" role="tablist" aria-label="Website sections">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            className={`dock-btn ${activeTab === tab.id ? "is-active" : ""}`}
            onClick={() => goTo(tab.id)}
          >
            <span className="dock-icon" aria-hidden="true">{tab.icon}</span>
            <span className="dock-label">{tab.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}
