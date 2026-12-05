// Safe localStorage wrapper: private mode / blocked storage must never crash a game.
const PREFIX = 'ayvago:';

export const storage = {
  get<T>(key: string, fallback: T): T {
    try {
      const raw = localStorage.getItem(PREFIX + key);
      return raw == null ? fallback : (JSON.parse(raw) as T);
    } catch {
      return fallback;
    }
  },
  set(key: string, value: unknown): void {
    try {
      localStorage.setItem(PREFIX + key, JSON.stringify(value));
    } catch {
      /* storage unavailable */
    }
  },
};

/**
 * The local best's key: the default board (and every game without mode boards) keeps the old
 * `best:<game>`; another mode board (protocol 2.9) has its own `best:<game>~<board>`.
 */
function bestKey(gameId: string, board?: string): string {
  return board ? `best:${gameId}~${board}` : `best:${gameId}`;
}

/** The stored best; `board` is a non-default mode board's id (registry `modeBoard`). */
export function getBest(gameId: string, board?: string): number {
  return storage.get<number>(bestKey(gameId, board), 0);
}

/**
 * Takes the player's record from ayvago.com (protocol 2.4, GHA_START `best`; protocol 2.9, a
 * mode board's entry in `bests`) as this browser's best, so "NEW BEST" matches the platform on
 * every device and after an origin change. null means the player has no score yet.
 */
export function adoptPlatformBest(gameId: string, best: number | null, board?: string): void {
  storage.set(bestKey(gameId, board), Math.max(0, best ?? 0));
}

/** Stores the score if it beats the best (of `board`, a non-default mode board); returns true on a new record. */
export function submitBest(gameId: string, score: number, board?: string): boolean {
  if (score > getBest(gameId, board)) {
    storage.set(bestKey(gameId, board), score);
    return true;
  }
  return false;
}
