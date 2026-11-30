import { useAnniversaryTime, type AnniversaryTime } from "../utils/anniversary";

interface AnniversaryClockProps {
  timeElapsed?: AnniversaryTime;
}

export function AnniversaryClock({ timeElapsed: propTime }: AnniversaryClockProps) {
  const liveTime = useAnniversaryTime();
  const timeElapsed = propTime ?? liveTime;

  return (
    <section className="anniversary-clock-card" aria-label="Live Anniversary Counter">
      <div className="clock-header">
        <span className="clock-tag">OUR JOURNEY TOGETHER</span>
        <h2 className="clock-title">Nya Nya, I have loved you for</h2>
        <p className="clock-subtitle">Every single heartbeat since April 14, 2025</p>
      </div>

      <div className="clock-grid">
        <div className="clock-unit-box main-highlight">
          <div className="clock-number">{timeElapsed.days}</div>
          <div className="clock-label">DAYS TOGETHER</div>
          <span className="unit-sparkle" aria-hidden="true">💖</span>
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

      <div className="clock-footer-note">
        <span>✨ {timeElapsed.days} days of holding your hand, and forever to go ✨</span>
      </div>
    </section>
  );
}
