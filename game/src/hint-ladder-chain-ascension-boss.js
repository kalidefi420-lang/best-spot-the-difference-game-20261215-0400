// hint-ladder-chain-ascension-boss.js — the rules around the hunt: hint ladder, chain window,
// hearts, grade S, ascension 0-10, boss phase, detective rank. Every
// declared constant is read by the game loop; nothing here is decorative.
import { IT_CHANGED_AGAIN_AT_HALF } from './12-places-48-variants-576-scenes.js';

export const HINT_LADDER_3 = 3;          // zone -> narrow -> exact
export const CHAIN_CAP_5 = 5;
export const CHAIN_WINDOW_8S = 8;
export const GRADE_S_FLAWLESS = 'S';
export const BASE_TIME_180S = 180;
export const HEARTS_3 = 3;
export const MISS_TIME_PENALTY_10S = 10;

export function ascensionRules0To10(level) {
  const a = Math.max(0, Math.min(10, level | 0));
  return {
    level: a,
    timeSeconds: BASE_TIME_180S - a * 9,          // 180s down to 90s
    hearts: a >= 8 ? 2 : HEARTS_3,
    hints: a >= 5 ? 2 : HINT_LADDER_3,
    missPenaltySeconds: MISS_TIME_PENALTY_10S + a,
    scoreMultiplier: 1 + a * 0.15,
    label: a === 0 ? 'ASCENSION 0 · gentle' : `ASCENSION ${a} · x${(1 + a * 0.15).toFixed(2)} score`,
  };
}

export function chainMultiplier(chain) {
  return Math.min(CHAIN_CAP_5, 1 + Math.floor(chain / 2));
}

export function findPoints(chain, ascension) {
  return Math.round(100 * chainMultiplier(chain) * ascensionRules0To10(ascension).scoreMultiplier);
}

// Hint ladder on a chosen unfound difference. The clock is eligible,
// never forced: the target is the unfound difference nearest the
// player's last click, so hints help where the player is looking.
export function chooseHintTarget(scene, found, liveIds, nearX, nearY) {
  let best = null; let bestDist = Infinity;
  for (const diff of scene.all) {
    if (found.has(diff.id) || !liveIds.has(diff.id)) continue;
    const dist = Math.hypot(diff.x - nearX, diff.y - nearY);
    if (dist < bestDist) { bestDist = dist; best = diff; }
  }
  return best;
}

export function bossChangedAgainPhase(foundCount, bossMode) {
  return bossMode && foundCount >= IT_CHANGED_AGAIN_AT_HALF;
}

export function gradeForRun({ found, total, misses, hintsUsed, timeLeft, timeTotal }) {
  const complete = found >= total;
  if (!complete) return { grade: '—', stars: 0 };
  const flawless = misses === 0 && hintsUsed === 0;
  const fast = timeLeft >= timeTotal * 0.35;
  if (flawless && fast) return { grade: GRADE_S_FLAWLESS, stars: 3 };
  if (misses <= 2 && hintsUsed <= 1) return { grade: 'A', stars: 3 };
  if (misses <= 5) return { grade: 'B', stars: 2 };
  return { grade: 'C', stars: 1 };
}

export function detectiveRank(clearedScenes, totalStars) {
  if (clearedScenes >= 300) return 'MASTER DETECTIVE';
  if (clearedScenes >= 120) return 'SENIOR DETECTIVE';
  if (clearedScenes >= 40) return 'DETECTIVE';
  if (clearedScenes >= 10) return 'JUNIOR DETECTIVE';
  if (totalStars > 0) return 'TRAINEE';
  return 'ROOKIE';
}

export function dailyKeyFor(date) {
  return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
}
