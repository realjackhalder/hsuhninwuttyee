import {
  useAnniversaryTime,
  getChristmasCountdown,
  getNewYearCountdown,
  getNextAnniversaryCountdown,
  type AnniversaryTime,
} from "../utils/anniversary";

interface AnniversaryClockProps {
  timeElapsed?: AnniversaryTime;
}

export function AnniversaryClock({ timeElapsed: propTime }: AnniversaryClockProps) {
  const liveTime = useAnniversaryTime();
  const timeElapsed = propTime ?? liveTime;
  const now = new Date(timeElapsed.nowMs);
  const xmas = getChristmasCountdown(now, timeElapsed.timeZone);
  const newYear = getNewYearCountdown(now, timeElapsed.timeZone);
  const nextAnniv = getNextAnniversaryCountdown(now, timeElapsed.timeZone);

  return (
    <section className="anniversary-clock-card glass-surface" aria-label="Live Anniversary and Holiday Counter">
      <div className="clock-header">
        <span className="clock-tag">🎄 OUR LOVE STORY</span>
        <h2 className="clock-title">Suzy, I have loved you for</h2>
        <p className="clock-subtitle">Every sparkling moment since April 14, 2025</p>
      </div>

      <div className="clock-grid">
        <div className="clock-unit-box main-highlight">
          <div className="clock-number">{timeElapsed.days}</div>
          <div className="clock-label">DAYS TOGETHER</div>
          <span className="unit-sparkle" aria-hidden="true">🌹</span>
        </div>

        <div className="clock-separator" aria-hidden="true">:</div>

        <div className="clock-sub-units">
          <div className="clock-unit-box">
            <div className="clock-number">
              {String(timeElapsed.hours).padStart(2, "0")}
            </div>
            <div className="clock-label">HOURS</div>
          </div>

          <div className="clock-separator" aria-hidden="true">:</div>

          <div className="clock-unit-box">
            <div className="clock-number">
              {String(timeElapsed.minutes).padStart(2, "0")}
            </div>
            <div className="clock-label">MINUTES</div>
          </div>

          <div className="clock-separator" aria-hidden="true">:</div>

          <div className="clock-unit-box">
            <div className="clock-number accent-glow">
              {String(timeElapsed.seconds).padStart(2, "0")}
            </div>
            <div className="clock-label">SECONDS</div>
          </div>
        </div>
      </div>

      {/* Live Countdown to 2nd Year (Next) Anniversary */}
      <div className="next-anniv-countdown-card">
        <div className="next-anniv-header">
          <span className="next-anniv-badge">
            💍 Countdown to Our {nextAnniv.ordinal} Year Anniversary
          </span>
          <span className="next-anniv-date">{nextAnniv.dateLabel}</span>
        </div>

        {nextAnniv.isAnniversaryDay ? (
          <p className="next-anniv-celebrate">
            🥂 Happy {nextAnniv.ordinal} Year Anniversary, my dearest Suzy! 💖
          </p>
        ) : (
          <>
            <div className="next-anniv-grid">
              <div className="next-anniv-unit">
                <span className="next-anniv-num">{nextAnniv.daysLeft}</span>
                <span className="next-anniv-lbl">Days</span>
              </div>
              <div className="next-anniv-unit">
                <span className="next-anniv-num">{String(nextAnniv.hoursLeft).padStart(2, "0")}</span>
                <span className="next-anniv-lbl">Hrs</span>
              </div>
              <div className="next-anniv-unit">
                <span className="next-anniv-num">{String(nextAnniv.minutesLeft).padStart(2, "0")}</span>
                <span className="next-anniv-lbl">Min</span>
              </div>
              <div className="next-anniv-unit">
                <span className="next-anniv-num accent-sec">{String(nextAnniv.secondsLeft).padStart(2, "0")}</span>
                <span className="next-anniv-lbl">Sec</span>
              </div>
            </div>

            <div className="next-anniv-progress-wrap" aria-label={`${nextAnniv.progressPercent}% of the way to our ${nextAnniv.ordinal} anniversary`}>
              <div className="next-anniv-progress-track">
                <div
                  className="next-anniv-progress-fill"
                  style={{ width: `${nextAnniv.progressPercent}%` }}
                />
              </div>
              <span className="next-anniv-progress-text">
                {nextAnniv.progressPercent.toFixed(1)}% of the way to Year {nextAnniv.yearNumber} ✨
              </span>
            </div>
          </>
        )}
      </div>

      <div className="holiday-pills-row">
        <div className="xmas-countdown-pill">
          <span aria-hidden="true">🎅</span>
          <span>{xmas.label}</span>
        </div>
        <div className="newyear-countdown-pill">
          <span aria-hidden="true">🎆</span>
          <span>{newYear.label}</span>
        </div>
      </div>
    </section>
  );
}
