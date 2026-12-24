/**
 * Client-side persistence layer (localStorage).
 * Keeps photo likes, the garden game's best score, and Christmas wishes across reloads.
 * (Key names keep their original prefix so saved likes and wishes survive the redesign.)
 */

const KEYS = {
  likes: "suzy_christmas_likes_v1",
  wishes: "suzy_christmas_wishes_v1",
  gardenBest: "suzy_flower_garden_best_v1",
} as const;

export interface WishItem {
  id: string;
  text: string;
  createdAt: string;
}

const DEFAULT_WISHES: WishItem[] = [
  {
    id: "seed-1",
    text: "Spend every Christmas holding your hand under twinkling lights ✨",
    createdAt: "Christmas Eve",
  },
  {
    id: "seed-2",
    text: "More cozy coffee dates, giggles, and puppy cuddles together 🐶",
    createdAt: "Christmas Eve",
  },
];

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota/storage errors in private browsing
  }
}

export function loadLikes(): Record<string, number> {
  return safeRead<Record<string, number>>(KEYS.likes, {});
}

export function saveLikes(likes: Record<string, number>): void {
  safeWrite(KEYS.likes, likes);
}

/** Fewest moves needed to finish the garden (0 = never finished). */
export function loadGardenBest(): number {
  return safeRead<number>(KEYS.gardenBest, 0);
}

export function saveGardenBest(moves: number): void {
  safeWrite(KEYS.gardenBest, moves);
}

export function loadWishes(): WishItem[] {
  const stored = safeRead<WishItem[] | null>(KEYS.wishes, null);
  return stored && Array.isArray(stored) && stored.length > 0 ? stored : DEFAULT_WISHES;
}

export function saveWishes(wishes: WishItem[]): void {
  safeWrite(KEYS.wishes, wishes);
}
