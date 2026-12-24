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

const pad = (n: number) => String(n).padStart(2, "0");

export function AnniversaryClock({ timeElapsed: propTime }: AnniversaryClockProps) {
  const liveTime = useAnniversaryTime();
  const timeElapsed = propTime ?? liveTime;
  const now = new Date(timeElapsed.nowMs);
  const xmas = getChristmasCountdown(now, timeElapsed.timeZone);
  const newYear = getNewYearCountdown(now, timeElapsed.timeZone);
  const nextAnniv = getNextAnniversaryCountdown(now, timeElapsed.timeZone);

  return (
    <section className="clock card" aria-label="Live day counter and holiday countdowns">
      <span className="eyebrow">🐾 Our love story</span>
      <h2 className="clock-title">Suzy, I have loved you for</h2>
      <p className="clock-sub">Every sparkling moment since April 14, 2025</p>

      <div className="clock-days">
        <span className="clock-days-num">{timeElapsed.days}</span>
        <span className="clock-days-lbl">days together</span>
      </div>

      <div className="clock-hms">
        <div className="clock-unit">
          <b>{pad(timeElapsed.hours)}</b>
          <span>hours</span>
        </div>
        <div className="clock-unit">
          <b>{pad(timeElapsed.minutes)}</b>
          <span>minutes</span>
        </div>
        <div className="clock-unit">
          <b className="tick">{pad(timeElapsed.seconds)}</b>
          <span>seconds</span>
        </div>
      </div>

      <div className="countdown-pills">
        <div className="pill pill--red">
          <span aria-hidden="true">🎅</span>
          <span>{xmas.label}</span>
        </div>
        <div className="pill pill--gold">
          <span aria-hidden="true">🎆</span>
          <span>{newYear.label}</span>
        </div>
      </div>

      <div className="anniv-box">
        <div className="anniv-head">
          <span>💍 Countdown to our {nextAnniv.ordinal} anniversary</span>
          <em>{nextAnniv.dateLabel}</em>
        </div>

        {nextAnniv.isAnniversaryDay ? (
          <p className="anniv-celebrate">🥂 Happy {nextAnniv.ordinal} anniversary, my dearest Suzy! 💖</p>
        ) : (
          <>
            <div className="anniv-grid">
              <div><b>{nextAnniv.daysLeft}</b><span>days</span></div>
              <div><b>{pad(nextAnniv.hoursLeft)}</b><span>hrs</span></div>
              <div><b>{pad(nextAnniv.minutesLeft)}</b><span>min</span></div>
              <div><b className="tick">{pad(nextAnniv.secondsLeft)}</b><span>sec</span></div>
            </div>
            <div
              className="anniv-progress"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={nextAnniv.progressPercent}
              aria-label={`${nextAnniv.progressPercent}% of the way to our ${nextAnniv.ordinal} anniversary`}
            >
              <div className="anniv-progress-fill" style={{ width: `${nextAnniv.progressPercent}%` }} />
            </div>
            <p className="anniv-progress-text">
              {nextAnniv.progressPercent.toFixed(1)}% of the way to year {nextAnniv.yearNumber} ✨
            </p>
          </>
        )}
      </div>
    </section>
  );
}
