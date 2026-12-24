/**
 * Client-side persistence layer (localStorage).
 * Keeps photo likes, game high scores, and Christmas wishes saved across reloads.
 */

const KEYS = {
  likes: "suzy_christmas_likes_v1",
  giftRushBest: "suzy_gift_rush_best_v1",
  slideBestMoves: "suzy_slide_puzzle_best_v1",
  quizBestScore: "suzy_christmas_quiz_best_v1",
  wishes: "suzy_christmas_wishes_v1",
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
    text: "More cozy coffee dates, giggles, and filmstrip kisses together 💕",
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

export function loadGiftRushBest(): number {
  return safeRead<number>(KEYS.giftRushBest, 0);
}

export function saveGiftRushBest(score: number): void {
  safeWrite(KEYS.giftRushBest, score);
}

export function loadSlideBestMoves(): Record<string, number> {
  return safeRead<Record<string, number>>(KEYS.slideBestMoves, {});
}

export function saveSlideBestMoves(map: Record<string, number>): void {
  safeWrite(KEYS.slideBestMoves, map);
}

export function loadQuizBestScore(): number {
  return safeRead<number>(KEYS.quizBestScore, 0);
}

export function saveQuizBestScore(score: number): void {
  safeWrite(KEYS.quizBestScore, score);
}

export function loadWishes(): WishItem[] {
  const stored = safeRead<WishItem[] | null>(KEYS.wishes, null);
  return stored && Array.isArray(stored) && stored.length > 0 ? stored : DEFAULT_WISHES;
}

export function saveWishes(wishes: WishItem[]): void {
  safeWrite(KEYS.wishes, wishes);
}
