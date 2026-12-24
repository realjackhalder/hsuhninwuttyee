import { useCallback, useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { getAnniversaryDays, getNextAnniversaryCountdown } from "../utils/anniversary";
import { loadWishes, saveWishes, type WishItem } from "../utils/storage";
import {
  HOLIDAY_PHOTO,
  SOEPAING_LETTERS,
  SUZY_LETTERS,
  type LetterPhoto,
  type RealLetter,
} from "../data/letters";
import { HeartDivider, HeartIcon } from "./Decor";

type LetterAuthor = "suzy" | "soepaing" | "holiday";
type Filter = "all" | LetterAuthor;

interface Envelope {
  id: string;
  author: LetterAuthor;
  authorLabel: string;
  seal: string;
  date: string;
  title: string;
  body: string;
  preview: string;
  photo: LetterPhoto;
}

const photoSrc = (photo: LetterPhoto) => `/pics/${photo.file}`;

function makePreview(body: string): string {
  const flat = body.replace(/\s+/g, " ").trim();
  return flat.length > 90 ? `${flat.slice(0, 90).trim()}…` : flat;
}

function toEnvelope(letter: RealLetter, author: "suzy" | "soepaing"): Envelope {
  return {
    id: letter.id,
    author,
    authorLabel: author === "suzy" ? "From Suzy · ညည" : "From စိုးပိုင်",
    seal: author === "suzy" ? "S" : "စ",
    date: letter.date,
    title: letter.title,
    body: letter.body,
    preview: makePreview(letter.body),
    photo: letter.photo,
  };
}

const FILTERS: Array<{ id: Filter; label: string }> = [
  { id: "all", label: "All letters" },
  { id: "holiday", label: "🎄 Holiday" },
  { id: "suzy", label: "From Suzy" },
  { id: "soepaing", label: "From စိုးပိုင်" },
];

export function Letters({ days: propDays }: { days?: number }) {
  const days = propDays ?? getAnniversaryDays();
  const nextAnniv = getNextAnniversaryCountdown();

  const [filter, setFilter] = useState<Filter>("all");
  const [openId, setOpenId] = useState<string | null>(null);

  const holidayLines = useMemo(
    () => [
      "Dear Suzy,",
      "",
      "Merry Christmas & Happy New Year 2027, my warmest star. ✨",
      `It has been ${days} golden days since April 14, 2025,`,
      "and every winter with you feels softer and brighter.",
      "",
      "I love the sound of your laugh in the holiday air.",
      "I love your sleepy eyes and the warmth of your hand.",
      "And I love how happy you get around every little puppy. 🐶",
      "",
      `Only ${nextAnniv.daysLeft} days left until our ${nextAnniv.ordinal} anniversary`,
      `on ${nextAnniv.dateLabel} — I can't wait to celebrate with you.`,
      "",
      "— Yours always & forever ❤️",
    ],
    [days, nextAnniv.daysLeft, nextAnniv.ordinal, nextAnniv.dateLabel]
  );

  const envelopes: Envelope[] = useMemo(() => {
    const holiday: Envelope = {
      id: "holiday-note-2027",
      author: "holiday",
      authorLabel: "Christmas & New Year note",
      seal: "🎄",
      date: "Christmas Eve",
      title: "Merry Christmas & Happy New Year, Suzy",
      body: holidayLines.join("\n"),
      preview: `Merry Christmas & Happy New Year 2027 — ${days} golden days since April 14, 2025…`,
      photo: HOLIDAY_PHOTO,
    };
    return [
      holiday,
      ...SUZY_LETTERS.map((l) => toEnvelope(l, "suzy")),
      ...SOEPAING_LETTERS.map((l) => toEnvelope(l, "soepaing")),
    ];
  }, [holidayLines, days]);

  const visible = useMemo(
    () => (filter === "all" ? envelopes : envelopes.filter((e) => e.author === filter)),
    [envelopes, filter]
  );

  const openIndex = openId ? visible.findIndex((e) => e.id === openId) : -1;
  const open = openIndex >= 0 ? visible[openIndex] : null;

  /* ── typewriter for the holiday note ─────────────────────── */
  const [typed, setTyped] = useState<string[]>([]);
  const [lineIdx, setLineIdx] = useState(0);
  const [charIdx, setCharIdx] = useState(0);

  const restartTyping = useCallback(() => {
    setTyped([]);
    setLineIdx(0);
    setCharIdx(0);
  }, []);

  const revealAll = useCallback(() => {
    setTyped([...holidayLines]);
    setLineIdx(holidayLines.length);
    setCharIdx(0);
  }, [holidayLines]);

  useEffect(() => {
    if (!open || open.author !== "holiday") return;
    if (lineIdx >= holidayLines.length) return;
    const line = holidayLines[lineIdx] ?? "";

    const setLine = (text: string) =>
      setTyped((prev) => {
        const next = [...prev];
        next[lineIdx] = text;
        return next;
      });

    if (line.length === 0) {
      const t = window.setTimeout(() => {
        setLine("");
        setLineIdx((i) => i + 1);
        setCharIdx(0);
      }, 90);
      return () => window.clearTimeout(t);
    }

    if (charIdx < line.length) {
      const t = window.setTimeout(() => {
        setLine(line.slice(0, charIdx + 1));
        setCharIdx((c) => c + 1);
      }, 18);
      return () => window.clearTimeout(t);
    }

    const t = window.setTimeout(() => {
      setLineIdx((i) => i + 1);
      setCharIdx(0);
    }, 150);
    return () => window.clearTimeout(t);
  }, [open, lineIdx, charIdx, holidayLines]);

  const openEnvelope = useCallback(
    (env: Envelope) => {
      setOpenId(env.id);
      if (env.author === "holiday") restartTyping();
    },
    [restartTyping]
  );

  const close = useCallback(() => setOpenId(null), []);

  const step = useCallback(
    (dir: 1 | -1) => {
      if (openIndex < 0 || visible.length === 0) return;
      openEnvelope(visible[(openIndex + dir + visible.length) % visible.length]);
    },
    [openIndex, visible, openEnvelope]
  );

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      else if (e.key === "ArrowRight") step(1);
      else if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    document.body.classList.add("modal-open");
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.classList.remove("modal-open");
    };
  }, [open, close, step]);

  /* ── wish jar ────────────────────────────────────────────── */
  const [wishes, setWishes] = useState<WishItem[]>(loadWishes);
  const [wishInput, setWishInput] = useState("");

  const addWish = (e: React.FormEvent) => {
    e.preventDefault();
    const text = wishInput.trim();
    if (!text) return;
    const next = [
      {
        id: `w-${Date.now()}`,
        text,
        createdAt: new Date().toLocaleDateString(undefined, { month: "short", day: "numeric" }),
      },
      ...wishes,
    ].slice(0, 8);
    setWishes(next);
    saveWishes(next);
    setWishInput("");
  };

  const typingDone = lineIdx >= holidayLines.length;

  return (
    <div className="letters">
      <header className="sec-head">
        <span className="eyebrow">💌 Letters, each with its photo</span>
        <h2 className="sec-title">
          Letters for <span className="script">Suzy</span>
        </h2>
        <p className="sec-sub">
          Every envelope holds a letter and the photo that belongs to that moment. Tap one to open it.
        </p>
        <div className="chips" role="tablist" aria-label="Filter letters">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              role="tab"
              aria-selected={filter === f.id}
              className={`chip ${filter === f.id ? "is-active" : ""}`}
              onClick={() => setFilter(f.id)}
            >
              {f.label}
            </button>
          ))}
        </div>
      </header>

      <div className="letter-grid">
        {visible.map((env, i) => (
          <button
            key={env.id}
            type="button"
            className={`letter-card author-${env.author}`}
            style={{ "--tilt": `${((i % 3) - 1) * 0.9}deg` } as React.CSSProperties}
            onClick={() => openEnvelope(env)}
          >
            <span className="letter-photo">
              <img
                src={photoSrc(env.photo)}
                alt={env.photo.caption}
                loading="lazy"
                decoding="async"
                style={{ objectPosition: env.photo.position ?? "center" }}
              />
              <span className="tape" aria-hidden="true" />
              <HeartIcon size={22} variant={env.author === "soepaing" ? "filled" : "outline"} className="photo-heart" />
              <span className="seal" aria-hidden="true">{env.seal}</span>
            </span>
            <span className="letter-meta">
              <span className="letter-from">
                <HeartIcon size={12} variant="filled" /> {env.authorLabel}
              </span>
              <span className="letter-date">{env.date}</span>
            </span>
            <span className="letter-title">{env.title}</span>
            <span className="letter-preview">{env.preview}</span>
            <span className="letter-cta">
              Open letter <HeartIcon size={13} variant="filled" />
            </span>
          </button>
        ))}
      </div>

      {open && createPortal(
        <div className="modal" onClick={close} role="dialog" aria-modal="true" aria-label={open.title}>
          <div className="folio" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="modal-close" onClick={close} aria-label="Close letter">
              ✕
            </button>

            <figure className="folio-photo">
              <img
                src={photoSrc(open.photo)}
                alt={open.photo.caption}
                style={{ objectPosition: open.photo.position ?? "center" }}
              />
              <figcaption>{open.photo.caption}</figcaption>
            </figure>

            <div className="folio-main">
              <header className="folio-head">
                <HeartIcon size={26} beat className="folio-heart" />
                <span className="folio-from">
                  {open.authorLabel} · {open.date}
                </span>
                <h3 className="folio-title">{open.title}</h3>
              </header>

              <div className="folio-body">
                {open.author === "holiday" ? (
                  <div className="folio-typed">
                    {typed.map((raw, idx) => {
                      const line = raw ?? "";
                      return (
                        <p
                          key={idx}
                          className={`folio-line ${line.startsWith("Dear") ? "is-hello" : ""} ${
                            line.startsWith("—") ? "is-sign" : ""
                          }`}
                        >
                          {line || "\u00A0"}
                          {idx === lineIdx && !typingDone && <span className="caret">|</span>}
                        </p>
                      );
                    })}
                    {typed.length === 0 && (
                      <p className="folio-line is-hello">
                        <span className="caret">|</span>
                      </p>
                    )}
                  </div>
                ) : (
                  open.body.split("\n\n").map((para, idx) => (
                    <p key={idx} className="folio-para">
                      {para}
                    </p>
                  ))
                )}
              </div>

              <footer className="folio-foot">
                <button type="button" className="btn btn--ghost btn--sm" onClick={() => step(-1)}>
                  ‹ Previous
                </button>
                {open.author === "holiday" ? (
                  <button
                    type="button"
                    className="btn btn--gold btn--sm"
                    onClick={typingDone ? restartTyping : revealAll}
                  >
                    {typingDone ? "Replay ✨" : "Show all"}
                  </button>
                ) : (
                  <span className="folio-count">
                    {String(openIndex + 1).padStart(2, "0")} / {String(visible.length).padStart(2, "0")}
                  </span>
                )}
                <button type="button" className="btn btn--ghost btn--sm" onClick={() => step(1)}>
                  Next ›
                </button>
              </footer>
            </div>
          </div>
        </div>,
        document.body
      )}

      <HeartDivider />

      <section className="wish-jar card" aria-label="Christmas and New Year wish jar">
        <h3 className="wish-title">
          <span aria-hidden="true">🎄</span> Our Christmas &amp; 2027 wish jar <span aria-hidden="true">🐶</span>
        </h3>
        <form className="wish-form" onSubmit={addWish}>
          <input
            type="text"
            className="wish-input"
            value={wishInput}
            onChange={(e) => setWishInput(e.target.value)}
            placeholder="Write a wish for us in 2027…"
            maxLength={120}
            aria-label="Write a wish"
          />
          <button type="submit" className="btn btn--gold btn--sm">
            Save wish
          </button>
        </form>
        <ul className="wish-list">
          {wishes.slice(0, 4).map((w) => (
            <li key={w.id} className="wish-item">
              <HeartIcon size={14} variant={wishes.indexOf(w) % 2 ? "outline" : "filled"} />
              <span className="wish-text">{w.text}</span>
              <span className="wish-date">{w.createdAt}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
