/**
 * Player levels. XP needed to go from level L to L+1 grows linearly:
 *   xpToNext(L) = 100 + 75 × (L − 1)    → 100, 175, 250, 325 …
 * Level 3 (Restaurant unlock) therefore needs 275 XP in total.
 */
export const MAX_PLAYER_LEVEL = 50;

export function xpToNext(level: number): number {
  return 100 + 75 * (Math.max(1, level) - 1);
}

/** Rewards granted when reaching `level`. */
export function levelReward(level: number): { gems: number; coins: number } {
  return { gems: 3, coins: 100 * level };
}

/**
 * Apply accumulated XP: returns the new level and leftover XP.
 * `xp` is the progress inside the current level.
 */
export function applyXp(level: number, xp: number): { level: number; xp: number; gained: number[] } {
  let lvl = Math.max(1, Math.floor(level));
  let rest = Math.max(0, xp);
  const gained: number[] = [];
  while (lvl < MAX_PLAYER_LEVEL && rest >= xpToNext(lvl)) {
    rest -= xpToNext(lvl);
    lvl += 1;
    gained.push(lvl);
  }
  return { level: lvl, xp: rest, gained };
}
