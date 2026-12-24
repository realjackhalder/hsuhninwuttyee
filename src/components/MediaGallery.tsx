import { useState, useMemo, useEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import { getAnniversaryDays } from "../utils/anniversary";
import { loadLikes, saveLikes } from "../utils/storage";
import { HeartIcon, PawDivider } from "./Decor";

interface MediaItem {
  id: string;
  type: "photo" | "video";
  src: string;
  title: string;
  subtitle: string;
  featured?: boolean;
  badge?: string;
}

const HIGHLIGHTS: Record<string, { badge: string; title: string; subtitle: string }> = {
  "IMG_NewMemory_Polaroid_Together.jpeg": {
    badge: "📷 Polaroid",
    title: "Us, always",
    subtitle: "Just you and me, my dearest Suzy — kept forever in one little frame.",
  },
  "IMG_NewMemory_BoyfriendDay_Note.jpeg": {
    badge: "💌 3.10.25",
    title: "Happy National Boyfriend Day",
    subtitle: "Your handwritten card and the kissing doodle — my favorite keepsake.",
  },
  "IMG_NewMemory_Filmstrip_Kiss.jpeg": {
    badge: "🎞️ Filmstrip",
    title: "Four frames of us",
    subtitle: "Your sweetest kisses, my favorite memory. I'll treasure this forever, Suzy.",
  },
  "IMG_NewMemory_Elevator_Love.jpeg": {
    badge: "🌹 Elevator love",
    title: "Our cozy elevator story",
    subtitle: "Flowers, cuddles, giggles and your red beret — every corner with you feels like home.",
  },
  "att.MxKb5WceAFRQF4SYQwA_SyIyYOS8R-4s2ktM8sgn_Mk.jpg": {
    badge: "🐶 Best friend",
    title: "Suzy & her furry friend",
    subtitle: "The happiest girl in the world, snuggled up with a very good dog.",
  },
};

const CUSTOM_CAPTIONS: Record<string, { title: string; subtitle: string }> = {
  "IMG_Letter620_Swing.jpg": { title: "Beach swings", subtitle: "Two swings, side by side, and a heart that skipped a beat." },
  "IMG_Letter620_LazyRiver.jpg": { title: "Lazy river day", subtitle: "A wet ponytail, a splash of sun, and my favorite person." },
  "IMG_0569.jpeg": { title: "Roses for Suzy", subtitle: "A bouquet, a bright smile and a little bit of magic." },
  "IMG_0570.jpeg": { title: "Roses for Suzy", subtitle: "Even the flowers can't compete with that smile." },
  "IMG_0618.jpeg": { title: "Waterfall wall", subtitle: "A peace sign, a kiss on the cheek, a perfect day." },
  "IMG_0619.jpeg": { title: "A kiss on the cheek", subtitle: "Sweet moments are my favorite kind." },
  "IMG_0630.jpeg": { title: "Merlion & us", subtitle: "Singapore days, always better with you." },
  "IMG_0927.jpeg": { title: "Koh Sichang", subtitle: "Sea breeze, sunglasses and you." },
  "IMG_0928.jpeg": { title: "Koh Sichang", subtitle: "Our little island adventure." },
  "IMG_0942.jpeg": { title: "Island cheeks", subtitle: "Pressed close under the island sun." },
  "IMG_0945.jpeg": { title: "A kiss by the sea", subtitle: "Salt air, giggles, and one very sweet moment." },
  "IMG_1027.jpeg": { title: "Sunset on the rocks", subtitle: "The sky turns gold, but you glow brighter." },
  "IMG_1192.jpeg": { title: "Wat Arun at night", subtitle: "Flowers in your arms, temple lights behind you." },
  "IMG_1561_Original.JPG": { title: "Above the city", subtitle: "Bangkok skyline, and my favorite view next to me." },
};

const PHOTO_FILES: string[] = [
  "IMG_Letter620_Swing.jpg",
  "IMG_Letter620_LazyRiver.jpg",
  "IMG_NewMemory_Polaroid_Together.jpeg",
  "IMG_NewMemory_BoyfriendDay_Note.jpeg",
  "IMG_NewMemory_Filmstrip_Kiss.jpeg",
  "IMG_NewMemory_Elevator_Love.jpeg",
  "att.MxKb5WceAFRQF4SYQwA_SyIyYOS8R-4s2ktM8sgn_Mk.jpg",
  "IMG_0569.jpeg",
  "IMG_0570.jpeg",
  "IMG_0584.jpeg",
  "IMG_0591.jpeg",
  "IMG_0606.jpeg",
  "IMG_0610.jpeg",
  "IMG_0618.jpeg",
  "IMG_0619.jpeg",
  "IMG_0630.jpeg",
  "IMG_0650.jpeg",
  "IMG_0661.jpeg",
  "IMG_0716.jpeg",
  "IMG_0722.jpeg",
  "IMG_0737.jpeg",
  "IMG_0846.jpeg",
  "IMG_0906.jpeg",
  "IMG_0907.jpeg",
  "IMG_0908.jpeg",
  "IMG_0911.jpeg",
  "IMG_0912.jpeg",
  "IMG_0917.jpeg",
  "IMG_0919.jpeg",
  "IMG_0927.jpeg",
  "IMG_0928.jpeg",
  "IMG_0929.jpeg",
  "IMG_0930.jpeg",
  "IMG_0933.jpeg",
  "IMG_0942.jpeg",
  "IMG_0943.jpeg",
  "IMG_0945.jpeg",
  "IMG_0949.jpeg",
  "IMG_0998.jpeg",
  "IMG_1027.jpeg",
  "IMG_1113.jpeg",
  "IMG_1154.jpeg",
  "IMG_1192.jpeg",
  "IMG_1561_Original.JPG",
  "2024122801568_1771254454.jpg",
  "att.9ugddrCluSdN5n5WRRPD7eziMIK_pWZJtohwH3__h5o.jpg",
  "att.G5VcDA42BoxSO4XZ-Iau2c23ibofLn1EDMy1bLhn25k.jpg",
  "att.NXqOjTdxf795cBqEMHiWOGd-HKxBDRi-Wlz0W-flMGM.jpg",
];

const getCaptions = (days: number) => [
  "My favorite smile in the world ✨",
  "With you, every day feels like magic",
  "The prettiest girl in the universe",
  "Unforgettable moments together 🥂",
  `Holding hands through ${days} golden days`,
  "My safe haven, my peace, my heart",
  "Forever grateful you walked into my life",
  "Sweet giggles and endless love",
  "You and me against the whole world",
  "Every second with you is a treasure",
  "Your laugh is my favorite melody",
  "Warm holiday nights with you",
];

const VIDEOS: MediaItem[] = [
  {
    id: "v1",
    type: "video",
    src: "/pics/7F2A5C2E-FF4C-430F-8473-49CBF67796D3.MOV",
    title: "Our sweet journey",
    subtitle: "A precious video memory of our time together",
  },
  {
    id: "v2",
    type: "video",
    src: "/pics/album_UTW006B28vef_output (1).mov",
    title: "Our love album story",
    subtitle: "Capturing the magic and joy of us",
  },
];

type Filter = "all" | "photos" | "videos";

export function MediaGallery({ days: propDays }: { days?: number }) {
  const days = propDays ?? getAnniversaryDays();
  const captions = useMemo(() => getCaptions(days), [days]);
  const [filter, setFilter] = useState<Filter>("all");
  const [selected, setSelected] = useState<MediaItem | null>(null);
  const [likes, setLikes] = useState<Record<string, number>>(loadLikes);

  const photos: MediaItem[] = useMemo(
    () =>
      PHOTO_FILES.map((file, i) => {
        const hl = HIGHLIGHTS[file];
        const custom = CUSTOM_CAPTIONS[file];
        return {
          id: `p-${i}`,
          type: "photo" as const,
          src: `/pics/${file}`,
          title: hl?.title ?? custom?.title ?? `Suzy's memory #${i + 1}`,
          subtitle: hl?.subtitle ?? custom?.subtitle ?? captions[i % captions.length],
          featured: Boolean(hl),
          badge: hl?.badge,
        };
      }),
    [captions]
  );

  const all = useMemo(() => [...VIDEOS, ...photos], [photos]);
  const shown = useMemo(
    () =>
      all.filter((m) => {
        if (filter === "photos") return m.type === "photo";
        if (filter === "videos") return m.type === "video";
        return true;
      }),
    [all, filter]
  );
  const gridPhotos = photos.filter((p) => !p.featured);

  const like = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setLikes((prev) => {
      const next = { ...prev, [id]: (prev[id] || 0) + 1 };
      saveLikes(next);
      return next;
    });
  };

  const close = useCallback(() => setSelected(null), []);
  const index = selected ? shown.findIndex((m) => m.id === selected.id) : -1;

  const step = useCallback(
    (dir: 1 | -1) => {
      if (shown.length === 0) return;
      const from = index < 0 ? 0 : index;
      setSelected(shown[(from + dir + shown.length) % shown.length]);
    },
    [index, shown]
  );

  useEffect(() => {
    if (!selected) return;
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
  }, [selected, close, step]);

  const openByKey = (item: MediaItem) => (e: React.KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      setSelected(item);
    }
  };

  const showPhotos = filter === "all" || filter === "photos";
  const showVideos = filter === "all" || filter === "videos";

  return (
    <div className="gallery">
      <header className="sec-head">
        <span className="eyebrow">📸 Memories</span>
        <h2 className="sec-title">
          {days} golden days, <span className="script">framed</span>
        </h2>
        <p className="sec-sub">Tap any photo or video to open it full-screen.</p>
        <div className="chips" role="tablist" aria-label="Filter memories">
          {(
            [
              ["all", `All (${all.length})`],
              ["photos", `Photos (${photos.length})`],
              ["videos", `Videos (${VIDEOS.length})`],
            ] as Array<[Filter, string]>
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={filter === id}
              className={`chip ${filter === id ? "is-active" : ""}`}
              onClick={() => setFilter(id)}
            >
              {label}
            </button>
          ))}
        </div>
      </header>

      {showPhotos && (
        <section className="highlights" aria-label="Featured keepsakes">
          {photos
            .filter((p) => p.featured)
            .map((p) => (
              <div
                key={p.id}
                className="highlight-card"
                role="button"
                tabIndex={0}
                onClick={() => setSelected(p)}
                onKeyDown={openByKey(p)}
              >
                <span className="highlight-badge">{p.badge}</span>
                <img src={p.src} alt={p.title} loading="lazy" decoding="async" />
                <div className="highlight-info">
                  <h4>{p.title}</h4>
                  <p>{p.subtitle}</p>
                </div>
              </div>
            ))}
        </section>
      )}

      {showVideos && (
        <section className="videos" aria-label="Videos">
          {VIDEOS.map((v) => (
            <div key={v.id} className="video-card card">
              <video controls playsInline preload="metadata" src={v.src}>
                Your browser does not support the video tag.
              </video>
              <div className="video-info">
                <h4>🎥 {v.title}</h4>
                <p>{v.subtitle}</p>
              </div>
            </div>
          ))}
        </section>
      )}

      {showPhotos && (
        <>
          <PawDivider />
          <section className="photo-grid" aria-label="All photos">
            {gridPhotos.map((p, i) => (
              <div
                key={p.id}
                className="photo-card"
                style={{ "--tilt": `${((i % 5) - 2) * 0.7}deg` } as React.CSSProperties}
                role="button"
                tabIndex={0}
                onClick={() => setSelected(p)}
                onKeyDown={openByKey(p)}
              >
                <span className="photo-frame">
                  <img src={p.src} alt={p.title} loading="lazy" decoding="async" />
                  <button
                    type="button"
                    className="like-btn"
                    onClick={(e) => like(p.id, e)}
                    aria-label={`Send love to ${p.title}`}
                  >
                    <HeartIcon size={14} variant="filled" /> {likes[p.id] || ""}
                  </button>
                </span>
                <span className="photo-caption">{p.subtitle}</span>
              </div>
            ))}
          </section>
        </>
      )}

      {selected && createPortal(
        <div className="modal viewer" onClick={close} role="dialog" aria-modal="true" aria-label={selected.title}>
          <div className="viewer-bar" onClick={(e) => e.stopPropagation()}>
            <span className="viewer-title">
              <b>
                {String(index + 1).padStart(2, "0")} / {String(shown.length).padStart(2, "0")}
              </b>
              {selected.title}
            </span>
            <button type="button" className="btn btn--ghost btn--sm" onClick={close}>
              ✕ Close
            </button>
          </div>

          <div className="viewer-stage" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="viewer-nav" onClick={() => step(-1)} aria-label="Previous memory">
              ‹
            </button>
            <div className="viewer-media">
              {selected.type === "photo" ? (
                <img src={selected.src} alt={selected.title} />
              ) : (
                <video controls autoPlay playsInline src={selected.src} />
              )}
            </div>
            <button type="button" className="viewer-nav" onClick={() => step(1)} aria-label="Next memory">
              ›
            </button>
          </div>

          <div className="viewer-foot" onClick={(e) => e.stopPropagation()}>
            <p>{selected.subtitle}</p>
            <button type="button" className="btn btn--gold btn--sm" onClick={(e) => like(selected.id, e)}>
              <HeartIcon size={14} variant="filled" /> {likes[selected.id] || 0} loves
            </button>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
