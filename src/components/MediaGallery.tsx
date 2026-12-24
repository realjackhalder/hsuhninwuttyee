import { useState, useMemo, useEffect, useCallback } from "react";
import { getAnniversaryDays } from "../utils/anniversary";
import { loadLikes, saveLikes } from "../utils/storage";

interface MediaItem {
  id: string;
  type: "photo" | "video";
  src: string;
  title: string;
  subtitle: string;
  isNew?: boolean;
  badge?: string;
}

const NEW_MEMORIES: string[] = [
  "IMG_NewMemory_Filmstrip_Kiss.jpeg",
  "IMG_NewMemory_Elevator_Love.jpeg",
];

const ALL_PHOTOS: string[] = [
  ...NEW_MEMORIES,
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
  "att.MxKb5WceAFRQF4SYQwA_SyIyYOS8R-4s2ktM8sgn_Mk.jpg",
  "att.NXqOjTdxf795cBqEMHiWOGd-HKxBDRi-Wlz0W-flMGM.jpg",
];

const NEW_MEMORY_META: Record<string, { badge: string; title: string; subtitle: string }> = {
  "IMG_NewMemory_Filmstrip_Kiss.jpeg": {
    badge: "✨ NEW • Filmstrip Kiss",
    title: "Our Photobytes Studio Filmstrip 💋",
    subtitle: "Four perfect frames — your sweetest kisses, my favorite memory. I’ll treasure this forever, Suzy 🌹💖",
  },
  "IMG_NewMemory_Elevator_Love.jpeg": {
    badge: "🌹 NEW • Elevator Love",
    title: "Our Cozy Elevator Story 🏩💕",
    subtitle: "Flowers, cuddles, giggles & your red beret — every corner with you feels like home 💌",
  },
};

const getRomanticCaptions = (days: number) => [
  "My favorite smile in the world 🌸",
  "With you, every day feels like magic ✨",
  "The prettiest girl in the universe 💕",
  "Unforgettable moments together 🥂",
  `Holding hands through ${days} beautiful days 💖`,
  "My safe haven, my peace, my heart 🌹",
  "Forever grateful that you walked into my life 💍",
  "Sweet giggles and endless love 🍓",
  "You and me against the whole world 🌟",
  "Every second with you is a treasure 💌",
  "Your laugh is my favorite melody 🎶",
  "Kisses sweeter than strawberries 🍓💋",
];

export function MediaGallery({ days: propDays }: { days?: number }) {
  const days = propDays ?? getAnniversaryDays();
  const romanticCaptions = useMemo(() => getRomanticCaptions(days), [days]);
  const [filter, setFilter] = useState<"all" | "photos" | "videos">("all");
  const [selectedMedia, setSelectedMedia] = useState<MediaItem | null>(null);
  const [likes, setLikes] = useState<Record<string, number>>(loadLikes);

  const videos: MediaItem[] = useMemo(
    () => [
      {
        id: "v1",
        type: "video",
        src: "/pics/7F2A5C2E-FF4C-430F-8473-49CBF67796D3.MOV",
        title: "Our Sweet Journey Video 🎥",
        subtitle: "A precious video memory of our time together",
      },
      {
        id: "v2",
        type: "video",
        src: "/pics/album_UTW006B28vef_output (1).mov",
        title: "Our Love Album Story 💕",
        subtitle: "Capturing the magic and joy of our love",
      },
    ],
    []
  );

  const photoItems: MediaItem[] = useMemo(
    () =>
      ALL_PHOTOS.map((filename, i) => {
        const newMeta = NEW_MEMORY_META[filename];
        if (newMeta) {
          return {
            id: `p-${i}`,
            type: "photo" as const,
            src: `/pics/${filename}`,
            title: newMeta.title,
            subtitle: newMeta.subtitle,
            isNew: true,
            badge: newMeta.badge,
          };
        }
        return {
          id: `p-${i}`,
          type: "photo" as const,
          src: `/pics/${filename}`,
          title: `Suzy & Jack • Memory #${i + 1}`,
          subtitle: romanticCaptions[i % romanticCaptions.length],
        };
      }),
    [romanticCaptions]
  );

  const allMedia: MediaItem[] = useMemo(() => [...videos, ...photoItems], [videos, photoItems]);

  const filteredMedia = useMemo(
    () =>
      allMedia.filter((item) => {
        if (filter === "photos") return item.type === "photo";
        if (filter === "videos") return item.type === "video";
        return true;
      }),
    [allMedia, filter]
  );

  const handleLike = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setLikes((prev) => {
      const next = {
        ...prev,
        [id]: (prev[id] || 0) + 1,
      };
      saveLikes(next);
      return next;
    });
  };

  const openLightbox = (item: MediaItem) => setSelectedMedia(item);
  const closeLightbox = useCallback(() => setSelectedMedia(null), []);

  const currentIndex = selectedMedia
    ? filteredMedia.findIndex((m) => m.id === selectedMedia.id)
    : -1;

  const handleNext = useCallback(() => {
    if (filteredMedia.length === 0) return;
    if (currentIndex >= 0 && currentIndex < filteredMedia.length - 1) {
      setSelectedMedia(filteredMedia[currentIndex + 1]);
    } else {
      setSelectedMedia(filteredMedia[0]);
    }
  }, [currentIndex, filteredMedia]);

  const handlePrev = useCallback(() => {
    if (filteredMedia.length === 0) return;
    if (currentIndex > 0) {
      setSelectedMedia(filteredMedia[currentIndex - 1]);
    } else {
      setSelectedMedia(filteredMedia[filteredMedia.length - 1]);
    }
  }, [currentIndex, filteredMedia]);

  useEffect(() => {
    if (!selectedMedia) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeLightbox();
      else if (e.key === "ArrowRight") handleNext();
      else if (e.key === "ArrowLeft") handlePrev();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedMedia, closeLightbox, handleNext, handlePrev]);

  return (
    <div className="media-gallery-section">
      <div className="gallery-header">
        <span className="gallery-badge">📸 OUR PRECIOUS MEMORIES</span>
        <h2 className="gallery-title">{days} Days of Pure Happiness</h2>
        <p className="gallery-subtitle">
          Every photo and video tells the story of our love, dedicated to my dearest Suzy 🌹
        </p>

        {/* Segmented Filter Control */}
        <div className="gallery-filters" role="tablist" aria-label="Filter memories">
          <button
            type="button"
            role="tab"
            aria-selected={filter === "all"}
            className={`filter-btn ${filter === "all" ? "active" : ""}`}
            onClick={() => setFilter("all")}
          >
            All ({allMedia.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={filter === "photos"}
            className={`filter-btn ${filter === "photos" ? "active" : ""}`}
            onClick={() => setFilter("photos")}
          >
            Photos ({photoItems.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={filter === "videos"}
            className={`filter-btn ${filter === "videos" ? "active" : ""}`}
            onClick={() => setFilter("videos")}
          >
            Videos ({videos.length})
          </button>
        </div>
      </div>

      {/* Featured New Memories Spotlight */}
      {(filter === "all" || filter === "photos") && (
        <div className="new-memories-spotlight">
          <div className="spotlight-header-row">
            <span className="spotlight-pill">✨ Featured Keepsakes</span>
            <h3 className="spotlight-heading">New Lovely Memories — Just For You</h3>
            <p className="spotlight-sub">Tap any frame to view full-screen 💕</p>
          </div>
          <div className="spotlight-grid">
            {photoItems
              .filter((p) => p.isNew)
              .map((photo) => (
                <div
                  key={photo.id}
                  className="spotlight-card"
                  onClick={() => openLightbox(photo)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      openLightbox(photo);
                    }
                  }}
                >
                  <div className="spotlight-ribbon">{photo.badge}</div>
                  <div className="spotlight-img-wrap">
                    <img src={photo.src} alt={photo.title} className="spotlight-img" loading="eager" />
                    <div className="spotlight-heart-float" aria-hidden="true">💖</div>
                  </div>
                  <div className="spotlight-info">
                    <h4>{photo.title}</h4>
                    <p>{photo.subtitle}</p>
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* Featured Videos */}
      {(filter === "all" || filter === "videos") && (
        <div className="featured-videos-banner">
          <h3 className="section-mini-heading">🎥 Watch Our Love Videos</h3>
          <div className="videos-grid">
            {videos.map((vid) => (
              <div key={vid.id} className="video-card">
                <div className="video-frame-wrap">
                  <video
                    controls
                    playsInline
                    preload="metadata"
                    className="romantic-video-player"
                    src={vid.src}
                  >
                    Your browser does not support the video tag.
                  </video>
                </div>
                <div className="video-info">
                  <h4>{vid.title}</h4>
                  <p>{vid.subtitle}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Photo Grid */}
      {(filter === "all" || filter === "photos") && (
        <div className="photos-masonry-grid">
          {photoItems.map((photo) => (
            <div
              key={photo.id}
              className={`photo-polaroid-card ${photo.isNew ? "is-new-memory" : ""}`}
              onClick={() => openLightbox(photo)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  openLightbox(photo);
                }
              }}
            >
              {photo.isNew && <div className="polaroid-new-badge">{photo.badge}</div>}
              <div className="polaroid-image-wrap">
                <img
                  src={photo.src}
                  alt={photo.title}
                  loading="lazy"
                  className="polaroid-img"
                />
                <button
                  type="button"
                  className="like-heart-btn"
                  onClick={(e) => handleLike(photo.id, e)}
                  title="Send love"
                  aria-label={`Like ${photo.title}`}
                >
                  ❤️ {likes[photo.id] || ""}
                </button>
              </div>
              <div className="polaroid-caption">
                <p className="caption-text">{photo.subtitle}</p>
                <span className="caption-tag">Suzy 🌹</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Lightbox Modal */}
      {selectedMedia && (
        <div className="lightbox-overlay" onClick={closeLightbox}>
          <div className="lightbox-content" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="lightbox-close-btn" onClick={closeLightbox} aria-label="Close">
              ✕
            </button>

            <button type="button" className="lightbox-nav-btn prev-btn" onClick={handlePrev} aria-label="Previous">
              ‹
            </button>
            <button type="button" className="lightbox-nav-btn next-btn" onClick={handleNext} aria-label="Next">
              ›
            </button>

            <div className="lightbox-media-wrap">
              {selectedMedia.type === "photo" ? (
                <img
                  src={selectedMedia.src}
                  alt={selectedMedia.title}
                  className="lightbox-img"
                />
              ) : (
                <video
                  controls
                  autoPlay
                  playsInline
                  className="lightbox-video"
                  src={selectedMedia.src}
                />
              )}
            </div>

            <div className="lightbox-caption-bar">
              <div className="lightbox-info">
                <h4>{selectedMedia.title}</h4>
                <p>{selectedMedia.subtitle}</p>
              </div>
              <button
                type="button"
                className="lightbox-like-btn"
                onClick={(e) => handleLike(selectedMedia.id, e)}
              >
                💖 {likes[selectedMedia.id] || 0} Loves
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
