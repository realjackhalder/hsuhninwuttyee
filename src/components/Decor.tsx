import type { CSSProperties } from "react";

/* ─────────────────────────────────────────────────────────────
   Decor.tsx — festive building blocks used across the site:
   • LightsGarland  : a string of twinkling Christmas lights
   • *Doll          : hand-drawn SVG animal dolls + Suzy doll
   • PawDivider     : paw-print section divider
   ───────────────────────────────────────────────────────────── */

const BULB_COLORS = ["#ff4d63", "#ffd166", "#3ddc97", "#58b8ff", "#ff8fc1"];

export function LightsGarland({ count = 18 }: { count?: number }) {
  return (
    <div className="lights" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => {
        const color = BULB_COLORS[i % BULB_COLORS.length];
        const style = {
          "--bulb": color,
          animationDelay: `${(i * 0.37) % 2.6}s`,
        } as CSSProperties;
        return (
          <span key={i} className="light-seg">
            <span className="bulb" style={style} />
          </span>
        );
      })}
    </div>
  );
}

export function PawPrint({ className = "" }: { className?: string }) {
  return (
    <svg className={`paw ${className}`} viewBox="0 0 64 64" aria-hidden="true">
      <ellipse cx="32" cy="42" rx="14" ry="12" />
      <ellipse cx="14" cy="28" rx="6" ry="8" transform="rotate(-18 14 28)" />
      <ellipse cx="25" cy="17" rx="6" ry="8.5" transform="rotate(-6 25 17)" />
      <ellipse cx="39" cy="17" rx="6" ry="8.5" transform="rotate(6 39 17)" />
      <ellipse cx="50" cy="28" rx="6" ry="8" transform="rotate(18 50 28)" />
    </svg>
  );
}

/**
 * Black heart accented with orange.
 *  - "outline" (default): black heart, orange rim + orange shine
 *  - "filled": orange heart, black rim + black shine
 */
export function HeartIcon({
  size = 20,
  variant = "outline",
  beat = false,
  className = "",
  style,
}: {
  size?: number;
  variant?: "outline" | "filled";
  beat?: boolean;
  className?: string;
  style?: CSSProperties;
}) {
  const filled = variant === "filled";
  return (
    <svg
      className={`heart heart--${variant} ${beat ? "heart--beat" : ""} ${className}`}
      style={style}
      width={size}
      height={size * 0.94}
      viewBox="0 0 32 30"
      aria-hidden="true"
    >
      <path
        d="M16 28 C6 20 2 14.5 2 9.5 C2 5.2 5.2 2 9 2 C12 2 14.6 3.7 16 6.4 C17.4 3.7 20 2 23 2 C26.8 2 30 5.2 30 9.5 C30 14.5 26 20 16 28 Z"
        fill={filled ? "var(--heart-orange)" : "var(--heart-black)"}
        stroke={filled ? "var(--heart-black)" : "var(--heart-orange)"}
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <path
        d="M7.6 9.4 C7.6 7.4 9 6 10.8 6"
        fill="none"
        stroke={filled ? "var(--heart-black)" : "var(--heart-orange-light)"}
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** A row of alternating black/orange hearts, used as a divider. */
export function HeartDivider({ count = 5 }: { count?: number }) {
  return (
    <div className="heart-divider" aria-hidden="true">
      <span />
      {Array.from({ length: count }, (_, i) => (
        <HeartIcon
          key={i}
          size={i === Math.floor(count / 2) ? 26 : 17}
          variant={i % 2 === 0 ? "outline" : "filled"}
          beat={i === Math.floor(count / 2)}
        />
      ))}
      <span />
    </div>
  );
}

/** Hearts drifting upward behind a hero section. */
export function FloatingHearts({ count = 9 }: { count?: number }) {
  return (
    <div className="floating-hearts" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <HeartIcon
          key={i}
          size={14 + ((i * 7) % 16)}
          variant={i % 3 === 1 ? "filled" : "outline"}
          style={{
            left: `${6 + ((i * 11) % 88)}%`,
            animationDelay: `${(i * 0.9) % 7}s`,
            animationDuration: `${7 + (i % 4) * 1.5}s`,
          }}
        />
      ))}
    </div>
  );
}

export function PawDivider() {
  return (
    <div className="paw-divider" aria-hidden="true">
      <span />
      <PawPrint />
      <HeartIcon size={22} beat />
      <PawPrint />
      <span />
    </div>
  );
}

/* ── Shared pieces ─────────────────────────────────────────── */

function SantaHat({ transform = "" }: { transform?: string }) {
  return (
    <g transform={transform}>
      <path d="M31 46 C35 14 64 2 94 21 C79 23 77 37 91 46 Z" fill="#d6283f" />
      <path d="M31 46 C35 24 52 10 74 10 C56 20 48 32 49 46 Z" fill="#ef4f63" opacity="0.55" />
      <rect x="27" y="41" width="68" height="14" rx="7" fill="#fff8ee" />
      <circle cx="94" cy="21" r="8" fill="#fff8ee" />
    </g>
  );
}

interface DollProps {
  size?: number;
  className?: string;
  style?: CSSProperties;
}

function DollSvg({
  size = 120,
  className = "",
  style,
  viewBox = "0 0 120 150",
  children,
}: DollProps & { viewBox?: string; children: React.ReactNode }) {
  return (
    <svg
      className={`doll ${className}`}
      style={style}
      width={size}
      height={(size * 150) / 120}
      viewBox={viewBox}
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

/* ── Puppy (the star of the garden game) ───────────────────── */

export function PuppyDoll({ hat = true, ...props }: DollProps & { hat?: boolean }) {
  return (
    <DollSvg {...props}>
      <ellipse cx="60" cy="144" rx="30" ry="5" fill="rgba(0,0,0,0.25)" />
      {/* body */}
      <ellipse cx="60" cy="118" rx="27" ry="26" fill="#e9b06b" />
      <ellipse cx="60" cy="124" rx="16" ry="18" fill="#fff1dc" />
      <ellipse cx="42" cy="140" rx="10" ry="6" fill="#d99a52" />
      <ellipse cx="78" cy="140" rx="10" ry="6" fill="#d99a52" />
      {/* tail */}
      <path d="M86 112 Q104 100 100 84" stroke="#d99a52" strokeWidth="9" fill="none" strokeLinecap="round" />
      {/* ears */}
      <ellipse cx="29" cy="68" rx="11" ry="23" fill="#b9772f" transform="rotate(14 29 68)" />
      <ellipse cx="91" cy="68" rx="11" ry="23" fill="#b9772f" transform="rotate(-14 91 68)" />
      {/* head */}
      <circle cx="60" cy="66" r="32" fill="#e9b06b" />
      <ellipse cx="60" cy="78" rx="17" ry="13" fill="#fff1dc" />
      <circle cx="42" cy="74" r="6" fill="#ff9bb0" opacity="0.5" />
      <circle cx="78" cy="74" r="6" fill="#ff9bb0" opacity="0.5" />
      <circle cx="48" cy="62" r="4" fill="#2a1a12" />
      <circle cx="72" cy="62" r="4" fill="#2a1a12" />
      <circle cx="49.4" cy="60.6" r="1.4" fill="#fff" />
      <circle cx="73.4" cy="60.6" r="1.4" fill="#fff" />
      <ellipse cx="60" cy="72" rx="6.5" ry="4.8" fill="#3a2318" />
      <path d="M60 77 v5 M60 82 q-6 6 -11 1 M60 82 q6 6 11 1" stroke="#3a2318" strokeWidth="2" fill="none" strokeLinecap="round" />
      <ellipse cx="60" cy="90" rx="4.5" ry="5.5" fill="#f27b8d" />
      {/* collar */}
      <path d="M36 96 Q60 110 84 96 L82 104 Q60 118 38 104 Z" fill="#2f9e6b" />
      <path d="M60 121 C54 116 51 112.500 51 109.500 C51 107 53 105.200 55.200 105.200 C57.200 105.200 59 106.400 60 108.200 C61 106.400 62.800 105.200 64.800 105.200 C67 105.200 69 107 69 109.500 C69 112.500 66 116 60 121 Z" fill="#0d0d0d" stroke="#ff8a1f" strokeWidth="1.800" strokeLinejoin="round" />
      {hat && <SantaHat transform="translate(0 -2) rotate(-6 60 50)" />}
    </DollSvg>
  );
}

/* ── Bear ──────────────────────────────────────────────────── */

export function BearDoll(props: DollProps) {
  return (
    <DollSvg {...props}>
      <ellipse cx="60" cy="144" rx="30" ry="5" fill="rgba(0,0,0,0.25)" />
      <circle cx="31" cy="40" r="14" fill="#a8693a" />
      <circle cx="89" cy="40" r="14" fill="#a8693a" />
      <circle cx="31" cy="41" r="7" fill="#e8b88a" />
      <circle cx="89" cy="41" r="7" fill="#e8b88a" />
      <ellipse cx="60" cy="120" rx="28" ry="24" fill="#bd7b45" />
      <ellipse cx="60" cy="124" rx="16" ry="16" fill="#f0d2ae" />
      <ellipse cx="38" cy="140" rx="10" ry="6" fill="#a8693a" />
      <ellipse cx="82" cy="140" rx="10" ry="6" fill="#a8693a" />
      <circle cx="60" cy="68" r="33" fill="#bd7b45" />
      <ellipse cx="60" cy="80" rx="16" ry="12" fill="#f0d2ae" />
      <circle cx="47" cy="63" r="3.8" fill="#2a1a12" />
      <circle cx="73" cy="63" r="3.8" fill="#2a1a12" />
      <circle cx="48.2" cy="61.8" r="1.3" fill="#fff" />
      <circle cx="74.2" cy="61.8" r="1.3" fill="#fff" />
      <ellipse cx="60" cy="74" rx="6" ry="4.4" fill="#3a2318" />
      <path d="M60 78 q-5 6 -9 1 M60 78 q5 6 9 1" stroke="#3a2318" strokeWidth="2" fill="none" strokeLinecap="round" />
      <circle cx="40" cy="76" r="5.5" fill="#ff9bb0" opacity="0.5" />
      <circle cx="80" cy="76" r="5.5" fill="#ff9bb0" opacity="0.5" />
      {/* scarf */}
      <path d="M32 98 Q60 114 88 98 L86 108 Q60 124 34 108 Z" fill="#d6283f" />
      <path d="M44 103 l4 -6 M56 108 l4 -6 M68 108 l4 -6 M80 103 l4 -6" stroke="#fff8ee" strokeWidth="3" strokeLinecap="round" />
      <path d="M74 112 l10 24 l-10 2 l-6 -22 Z" fill="#d6283f" />
      <SantaHat transform="translate(0 -4) rotate(-5 60 50)" />
    </DollSvg>
  );
}

/* ── Bunny ─────────────────────────────────────────────────── */

export function BunnyDoll(props: DollProps) {
  return (
    <DollSvg {...props}>
      <ellipse cx="60" cy="144" rx="30" ry="5" fill="rgba(0,0,0,0.25)" />
      <ellipse cx="42" cy="30" rx="10" ry="28" fill="#fff6f0" transform="rotate(-10 42 30)" />
      <ellipse cx="78" cy="30" rx="10" ry="28" fill="#fff6f0" transform="rotate(10 78 30)" />
      <ellipse cx="42" cy="32" rx="5" ry="20" fill="#ffb3c6" transform="rotate(-10 42 32)" />
      <ellipse cx="78" cy="32" rx="5" ry="20" fill="#ffb3c6" transform="rotate(10 78 32)" />
      <ellipse cx="60" cy="122" rx="26" ry="23" fill="#fff6f0" />
      <circle cx="88" cy="128" r="8" fill="#fff" />
      <ellipse cx="42" cy="140" rx="10" ry="6" fill="#f3e3da" />
      <ellipse cx="78" cy="140" rx="10" ry="6" fill="#f3e3da" />
      <circle cx="60" cy="76" r="30" fill="#fff6f0" />
      <circle cx="45" cy="82" r="6" fill="#ffb3c6" opacity="0.6" />
      <circle cx="75" cy="82" r="6" fill="#ffb3c6" opacity="0.6" />
      <circle cx="49" cy="72" r="3.6" fill="#2a1a12" />
      <circle cx="71" cy="72" r="3.6" fill="#2a1a12" />
      <circle cx="50" cy="70.8" r="1.2" fill="#fff" />
      <circle cx="72" cy="70.8" r="1.2" fill="#fff" />
      <path d="M55 80 q5 4 10 0 q-5 -3 -10 0 Z" fill="#ff8fa8" />
      <path d="M60 83 q-4 6 -9 2 M60 83 q4 6 9 2" stroke="#8a5a5a" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      {/* bow tie */}
      <path d="M60 104 l-12 -7 v14 Z M60 104 l12 -7 v14 Z" fill="#2f9e6b" />
      <circle cx="60" cy="104" r="3.5" fill="#1f7a52" />
      <SantaHat transform="translate(2 8) scale(0.84) rotate(-14 60 50)" />
    </DollSvg>
  );
}

/* ── Cat ───────────────────────────────────────────────────── */

export function CatDoll(props: DollProps) {
  return (
    <DollSvg {...props}>
      <ellipse cx="60" cy="144" rx="30" ry="5" fill="rgba(0,0,0,0.25)" />
      <path d="M96 128 Q118 118 108 94" stroke="#9aa7b4" strokeWidth="9" fill="none" strokeLinecap="round" />
      <ellipse cx="60" cy="120" rx="26" ry="24" fill="#b5c0cb" />
      <ellipse cx="60" cy="126" rx="14" ry="16" fill="#eef3f7" />
      <ellipse cx="42" cy="140" rx="10" ry="6" fill="#9aa7b4" />
      <ellipse cx="78" cy="140" rx="10" ry="6" fill="#9aa7b4" />
      <path d="M28 58 L30 24 L54 44 Z" fill="#b5c0cb" />
      <path d="M92 58 L90 24 L66 44 Z" fill="#b5c0cb" />
      <path d="M33 50 L34 33 L47 44 Z" fill="#ffb3c6" />
      <path d="M87 50 L86 33 L73 44 Z" fill="#ffb3c6" />
      <ellipse cx="60" cy="72" rx="35" ry="29" fill="#b5c0cb" />
      <path d="M60 46 v10 M50 48 l2 8 M70 48 l-2 8" stroke="#8c99a6" strokeWidth="3" strokeLinecap="round" />
      <ellipse cx="60" cy="82" rx="14" ry="10" fill="#eef3f7" />
      <ellipse cx="46" cy="70" rx="4.2" ry="5" fill="#2a1a12" />
      <ellipse cx="74" cy="70" rx="4.2" ry="5" fill="#2a1a12" />
      <circle cx="47.3" cy="68.2" r="1.4" fill="#fff" />
      <circle cx="75.3" cy="68.2" r="1.4" fill="#fff" />
      <path d="M56 78 h8 l-4 5 Z" fill="#ff8fa8" />
      <path d="M60 83 q-4 5 -8 1 M60 83 q4 5 8 1" stroke="#6b5a5a" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      <path d="M32 76 l-14 -3 M32 82 l-14 3 M88 76 l14 -3 M88 82 l14 3" stroke="#eef3f7" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="38" cy="80" r="5" fill="#ff9bb0" opacity="0.45" />
      <circle cx="82" cy="80" r="5" fill="#ff9bb0" opacity="0.45" />
      {/* ribbon + jingle bell */}
      <path d="M36 98 Q60 110 84 98 L83 105 Q60 117 37 105 Z" fill="#d6283f" />
      <circle cx="60" cy="113" r="6" fill="#ffd166" />
      <path d="M57 113 h6" stroke="#c48e2c" strokeWidth="1.6" strokeLinecap="round" />
      {/* tiny holly on ear */}
      <circle cx="40" cy="38" r="3.2" fill="#d6283f" />
      <circle cx="46" cy="40" r="3.2" fill="#d6283f" />
      <path d="M36 42 q6 -8 14 -1 q-6 7 -14 1 Z" fill="#2f9e6b" />
    </DollSvg>
  );
}

/* ── Suzy doll (glasses, Santa hat, red dress) ────────────── */

export function SuzyDoll(props: DollProps) {
  return (
    <DollSvg {...props}>
      <ellipse cx="60" cy="146" rx="32" ry="5" fill="rgba(0,0,0,0.25)" />
      {/* long hair behind */}
      <path d="M22 68 Q18 118 32 128 L88 128 Q102 118 98 68 Z" fill="#1f1620" />
      {/* dress */}
      <path d="M34 146 L40 106 Q60 98 80 106 L86 146 Z" fill="#c9283e" />
      <path d="M44 124 h32 M42 134 h36" stroke="#fff8ee" strokeWidth="2.4" strokeLinecap="round" strokeDasharray="1 6" />
      <path d="M45 104 Q60 117 75 104 L71 99 Q60 107 49 99 Z" fill="#fff8ee" />
      <circle cx="60" cy="113" r="3.2" fill="#ffd166" />
      {/* arms holding a star */}
      <ellipse cx="38" cy="124" rx="6" ry="10" fill="#f3cfae" transform="rotate(14 38 124)" />
      <ellipse cx="82" cy="124" rx="6" ry="10" fill="#f3cfae" transform="rotate(-14 82 124)" />
      {/* face */}
      <circle cx="60" cy="70" r="28" fill="#f3cfae" />
      <path d="M32 66 Q35 40 60 40 Q85 40 88 66 Q76 52 60 54 Q44 52 32 66 Z" fill="#1f1620" />
      <path d="M22 70 Q24 44 40 42 Q30 56 32 74 Z" fill="#1f1620" />
      <path d="M98 70 Q96 44 80 42 Q90 56 88 74 Z" fill="#1f1620" />
      {/* glasses */}
      <circle cx="47.5" cy="72" r="9.5" fill="rgba(255,255,255,0.22)" stroke="#3a2a2a" strokeWidth="2.2" />
      <circle cx="72.5" cy="72" r="9.5" fill="rgba(255,255,255,0.22)" stroke="#3a2a2a" strokeWidth="2.2" />
      <path d="M57 72 h6" stroke="#3a2a2a" strokeWidth="2.2" />
      <circle cx="47.5" cy="72.5" r="2.7" fill="#2a1a12" />
      <circle cx="72.5" cy="72.5" r="2.7" fill="#2a1a12" />
      <circle cx="48.4" cy="71.4" r="0.9" fill="#fff" />
      <circle cx="73.4" cy="71.4" r="0.9" fill="#fff" />
      <circle cx="39" cy="83" r="5" fill="#ff9bb0" opacity="0.55" />
      <circle cx="81" cy="83" r="5" fill="#ff9bb0" opacity="0.55" />
      <path d="M53 86 q7 6 14 0" stroke="#b5384d" strokeWidth="2.2" fill="none" strokeLinecap="round" />
      <SantaHat transform="translate(0 -5) rotate(-5 60 50)" />
    </DollSvg>
  );
}

/** A little row of the whole doll gang, used on the home page hero. */
export function DollRow() {
  return (
    <div className="doll-row" aria-hidden="true">
      <BearDoll size={92} className="doll-a" />
      <PuppyDoll size={104} className="doll-b" />
      <SuzyDoll size={132} className="doll-c" />
      <CatDoll size={96} className="doll-d" />
      <BunnyDoll size={92} className="doll-e" />
    </div>
  );
}

/** Small animal-themed ornaments for decorating section headers. */
export function AnimalBadge({ kind }: { kind: "puppy" | "bear" | "bunny" | "cat" }) {
  const Doll = { puppy: PuppyDoll, bear: BearDoll, bunny: BunnyDoll, cat: CatDoll }[kind];
  return (
    <span className="animal-badge">
      <Doll size={54} />
    </span>
  );
}
