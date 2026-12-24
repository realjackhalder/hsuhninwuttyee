import { useState } from "react";
import { FEATURED_LETTER_ID, FEATURED_LETTER_PHOTOS, SOEPAING_LETTERS } from "../data/letters";
import { HeartIcon } from "./Decor";

/** The Christmas Eve (Day 620) letter, shown on the home page with its two photos. */
export function FeaturedLetter({ onOpenAll }: { onOpenAll?: () => void }) {
  const [expanded, setExpanded] = useState(false);
  const letter = SOEPAING_LETTERS.find((l) => l.id === FEATURED_LETTER_ID);
  if (!letter) return null;

  const paragraphs = letter.body.split("\n\n");
  const signature = paragraphs[paragraphs.length - 1].startsWith("စိုးပိုင်") ? paragraphs.pop() : null;
  const greeting = paragraphs[0];
  const rest = paragraphs.slice(1);

  return (
    <section className="featured card card--candy" aria-label="A Christmas Eve letter for Suzy">
      <header className="sec-head">
        <span className="eyebrow">
          <HeartIcon size={14} variant="filled" /> A letter for Suzy · Christmas Eve, Day 620
        </span>
        <h2 className="sec-title">
          From <span className="script">စိုးပိုင်</span>, with love
        </h2>
      </header>

      <div className="featured-grid">
        <div className="featured-photos">
          {FEATURED_LETTER_PHOTOS.map((photo, i) => (
            <figure key={photo.file} className={`featured-photo featured-photo--${i + 1}`}>
              <img
                src={`/pics/${photo.file}`}
                alt={photo.caption}
                loading="lazy"
                decoding="async"
                style={{ objectPosition: photo.position ?? "center" }}
              />
              <figcaption>{photo.caption}</figcaption>
              <span className="tape" aria-hidden="true" />
            </figure>
          ))}
        </div>

        <div className="featured-text">
          <p className="featured-greeting">{greeting}</p>
          <div className={`featured-body ${expanded ? "is-open" : "is-collapsed"}`}>
            {rest.map((para, i) => (
              <p key={i} className="folio-para">
                {para}
              </p>
            ))}
            {signature && (
              <p className="featured-sign">
                စိုးပိုင် <HeartIcon size={22} variant="filled" beat />
              </p>
            )}
          </div>

          <div className="featured-actions">
            <button type="button" className="btn btn--gold btn--sm" onClick={() => setExpanded((v) => !v)}>
              {expanded ? "Show less" : "Read the whole letter"}
            </button>
            {onOpenAll && (
              <button type="button" className="btn btn--ghost btn--sm" onClick={onOpenAll}>
                💌 More letters
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
