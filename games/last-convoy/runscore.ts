// A run's score counts each mission once (games/last-convoy/GDD.md, "Scoring and records"): the
// map offers every unlocked mission, so a mission won earlier in the same run can be played again,
// but it adds only what beats its best result in this run. Pure, so a node check can run it.

/**
 * The run score to count while mission `n` is played or when it ends.
 * `base` is the run score when the mission started (it already holds the mission's earlier best),
 * `live` the run score now, `best` each mission's best points in this run.
 */
export function countedScore(base: number, live: number, best: Readonly<Record<number, number>>, n: number): number {
  const prev = best[n] ?? 0;
  return base + Math.max(0, live - base - prev);
}

/** Mission `n` is won: keep its best points in this run and return the run score to keep. */
export function bankMission(base: number, live: number, best: Record<number, number>, n: number): number {
  const counted = countedScore(base, live, best, n);
  best[n] = Math.max(best[n] ?? 0, live - base);
  return counted;
}

/** Missions 1..`count` were all won in this run (the whole campaign in one run: the only victory). */
export function campaignWon(best: Readonly<Record<number, number>>, count: number): boolean {
  for (let n = 1; n <= count; n++) if (!(n in best)) return false;
  return true;
}
