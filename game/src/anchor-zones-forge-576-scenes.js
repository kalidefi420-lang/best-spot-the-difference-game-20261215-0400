// anchor-zones-forge-576-scenes.js — anchor zones replace the slot grid. Fourteen named
// surfaces per panel (clock wall, shelves, a hanging rail, furniture
// tops, floor, foreground crops), seeded jitter, depth scale. The forge
// assigns kind+trick pairs under the compatibility table, kind caps and
// spacing rules, deterministically for all 576 campaign scenes.
import { PLACES, VARIANTS_PER_PLACE_48, DIFFERENCES_PER_SCENE_10, BOSS_RESERVES_4 } from './12-places-48-variants-576-scenes.js';
import { trickCompatibilityTable, KIND_SURFACES } from './every-difference-is-a-time-consequence.js';

export const PANEL_W = 600;
export const PANEL_H = 590;

// Deterministic RNG (mulberry32): same seed, same scene, every run.
export function seededRng(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function hashSeed(...parts) {
  let h = 2166136261;
  for (const p of parts) {
    const s = String(p);
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    h ^= 0x9e3779b9; h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

// Anchor template in panel reference pixels. Baseline y is where the
// prop sits; furniture is painted to meet it, so props are grounded by
// construction. Odd places mirror the template for composition variety.
const ANCHOR_TEMPLATE = [
  { surface: 'wall', accepts: ['wall'], x: 512, y: 114, size: 78 },      // clock anchor, always top-right clear of the NOW tag
  { surface: 'shelf', accepts: ['shelf', 'wall'], x: 92, y: 160, size: 64 },
  { surface: 'hang', accepts: ['hang'], x: 292, y: 150, size: 84 },
  { surface: 'shelf', accepts: ['shelf', 'wall'], x: 492, y: 224, size: 64 },
  { surface: 'surface', accepts: ['surface'], x: 88, y: 310, size: 78 },
  { surface: 'surface', accepts: ['surface'], x: 238, y: 340, size: 82 },
  { surface: 'surface', accepts: ['surface'], x: 388, y: 312, size: 78 },
  { surface: 'surface', accepts: ['surface'], x: 522, y: 346, size: 76 },
  { surface: 'floor', accepts: ['floor'], x: 92, y: 474, size: 84 },
  { surface: 'floor', accepts: ['floor'], x: 240, y: 504, size: 88 },
  { surface: 'floor', accepts: ['floor'], x: 386, y: 472, size: 84 },
  { surface: 'floor', accepts: ['floor'], x: 496, y: 494, size: 86 },
  { surface: 'fg', accepts: ['fg'], x: 50, y: 588, size: 96 },
  { surface: 'fg', accepts: ['fg'], x: 550, y: 590, size: 96 },
];

export function anchorZonesForPlace(placeIndex, variant) {
  const rng = seededRng(hashSeed('anchors', placeIndex, variant));
  // No mirroring: the clock anchor and shelf spacing are asymmetric by
  // design, and a mirrored template would collide with the fixed clock.
  // Place identity comes from dressing, hero and palette instead.
  return ANCHOR_TEMPLATE.map((a, i) => ({
    index: i,
    surface: a.surface,
    accepts: a.accepts,
    x: a.x + Math.round((rng() * 2 - 1) * 4),
    y: a.y + Math.round((rng() * 2 - 1) * 3),
    size: a.size,
  }));
}

const KIND_CAPS = {
  cat: 2, icecream: 1, sundae: 1, banner: 1, door: 1, window: 1,
  balloon: 2, star: 2, tree: 2, clock: 1, beehive: 2, telescope: 1,
};
function kindCap(kind) { return KIND_CAPS[kind] ?? 2; }

const NON_CLOCK_TRICKS = [
  'arrived', 'left', 'opened', 'eaten', 'melted', 'grown',
  'filled', 'ripened', 'lit', 'shadow', 'counted',
];

// Trick rotation keeps the histogram honest: each scene counts 9 of the
// 11 non-clock tricks, the excluded pair rotating by variant, so no
// trick exceeds ~10% of the 5,760. Reserves take the excluded pair
// plus two rotating extras.
export function trickRotationForScene(placeIndex, variant) {
  const start = (variant + placeIndex * 3) % NON_CLOCK_TRICKS.length;
  const rotated = NON_CLOCK_TRICKS.map((_, i) => NON_CLOCK_TRICKS[(start + i) % NON_CLOCK_TRICKS.length]);
  return {
    counted: rotated.slice(0, 9),
    reserves: [rotated[9], rotated[10], rotated[variant % 9], rotated[(variant + 4) % 9]],
  };
}

function candidatesFor(place, anchors, trick, usedAnchors, kindCounts) {
  const out = [];
  for (const kind of trickCompatibilityTable[trick]) {
    if (!place.pool.includes(kind)) continue;
    if ((kindCounts[kind] || 0) >= kindCap(kind)) continue;
    for (const anchor of anchors) {
      if (anchor.index === 0 || usedAnchors.has(anchor.index)) continue;
      if (!KIND_SURFACES[kind].some((s) => anchor.accepts.includes(s))) continue;
      if (trick === 'shadow' && anchor.surface !== 'floor') continue; // fg baseline clips the shadow ellipse
      if (trick === 'counted' && (anchor.x < 96 || anchor.x > PANEL_W - 96)) continue;
      if (kind === 'banner' && anchor.surface !== 'hang') continue;
      out.push({ kind, anchor });
    }
  }
  return out;
}

function assignSlots(place, anchors, slots, rng) {
  // slots: [{trick, reserve}] length 13. Greedy fewest-candidates-first
  // with randomized restarts: narrow tricks (the one candle that both
  // lit and melted need) claim their prop before wide tricks wander,
  // and a stuck attempt restarts cheaply instead of backtracking deep.
  for (let restart = 0; restart < 400; restart++) {
    const usedAnchors = new Set();
    const kindCounts = {};
    const result = new Array(slots.length).fill(null);
    let stuck = false;
    for (let step = 0; step < slots.length && !stuck; step++) {
      let best = -1; let bestCands = null;
      for (let i = 0; i < slots.length; i++) {
        if (result[i]) continue;
        const cands = candidatesFor(place, anchors, slots[i].trick, usedAnchors, kindCounts);
        if (!bestCands || cands.length < bestCands.length) { best = i; bestCands = cands; }
      }
      if (!bestCands || bestCands.length === 0) { stuck = true; break; }
      // Prefer candidates whose kind still has cap headroom and whose
      // anchor surface is not the scarce hang rail, unless needed.
      const scored = bestCands.map((cand) => ({
        cand,
        score: rng()
          - (cand.anchor.surface === 'hang' ? 0.65 : 0)
          - (cand.anchor.surface === 'fg' ? 0.2 : 0)
          + ((kindCounts[cand.kind] || 0) > 0 ? 0.3 : 0),
      })).sort((a, b) => a.score - b.score);
      const pick = scored[0].cand;
      result[best] = pick;
      usedAnchors.add(pick.anchor.index);
      kindCounts[pick.kind] = (kindCounts[pick.kind] || 0) + 1;
    }
    if (!stuck) return result;
  }
  return null;
}

export function forgeScene576(placeIndex, variant) {
  const place = PLACES[placeIndex];
  const anchors = anchorZonesForPlace(placeIndex, variant);
  const rotation = trickRotationForScene(placeIndex, variant);
  // Reserve duplicates only repeat tricks with at least three compatible
  // kinds in this place, so a narrow trick (lit/melted sharing the one
  // candle) can never demand a third identical prop.
  const wideTricks = rotation.counted.filter((trick) =>
    trickCompatibilityTable[trick].filter((k) => place.pool.includes(k)).length >= 3);
  const dupA = wideTricks[variant % wideTricks.length];
  const dupB = wideTricks[(variant + 3) % wideTricks.length];
  const reserveTricks = [rotation.reserves[0], rotation.reserves[1], dupA, dupB];
  const slots = [
    ...rotation.counted.map((trick) => ({ trick, reserve: false })),
    ...reserveTricks.map((trick) => ({ trick, reserve: true })),
  ];
  let assignment = null;
  for (let attempt = 0; attempt < 60 && !assignment; attempt++) {
    const rng = seededRng(hashSeed('forge', placeIndex, variant, attempt));
    assignment = assignSlots(place, anchors, slots, rng);
  }
  if (!assignment) throw new Error(`forge failed place ${placeIndex} variant ${variant}`);
  const rng = seededRng(hashSeed('style', placeIndex, variant));
  const differences = [];
  const clockAnchor = anchors[0];
  differences.push(makeDiff(0, 'clock', 'ticked', clockAnchor, rng, false));
  const reserves = [];
  slots.forEach((slot, i) => {
    const { kind, anchor } = assignment[i];
    const diff = makeDiff(i + 1, kind, slot.trick, anchor, rng, slot.reserve);
    if (slot.reserve) reserves.push(diff); else differences.push(diff);
  });
  // Ledger order: clock first (minute 1 witness), then by anchor depth.
  differences.sort((a, b) => (a.trick === 'ticked' ? -1 : b.trick === 'ticked' ? 1 : a.y - b.y));
  differences.forEach((d, i) => { d.minute = i + 1; d.id = i; });
  reserves.forEach((d, i) => { d.id = DIFFERENCES_PER_SCENE_10 + i; d.minute = 0; });
  return {
    placeIndex, variant, place,
    seed: hashSeed('scene', placeIndex, variant),
    differences, reserves,
    all: [...differences, ...reserves],
  };
}

function makeDiff(id, kind, trick, anchor, rng, reserve) {
  const size = kind === 'banner' ? 124 : kind === 'door' || kind === 'window' ? 88 : anchor.size;
  return {
    id, kind, trick, reserve,
    anchorIndex: anchor.index, surface: anchor.surface,
    x: anchor.x, y: anchor.y, size,
    colour: Math.floor(rng() * 10),
    pose: Math.floor(rng() * 3),
    flip: rng() < 0.5,
    minute: 0,
  };
}

export function campaignScene(sceneIndex) {
  const placeIndex = Math.floor(sceneIndex / VARIANTS_PER_PLACE_48) % PLACES.length;
  const variant = sceneIndex % VARIANTS_PER_PLACE_48;
  return forgeScene576(placeIndex, variant);
}

export function dailyScene(dateKey) {
  const h = hashSeed('daily', dateKey);
  return forgeScene576(h % PLACES.length, Math.floor(h / 12) % VARIANTS_PER_PLACE_48);
}

export function endlessScene(sessionSeed, step) {
  const h = hashSeed('endless', sessionSeed, step);
  return forgeScene576(h % PLACES.length, Math.floor(h / 12) % VARIANTS_PER_PLACE_48);
}

export function bossReserveDifferencesSpawnAtPhase(scene) {
  return scene.reserves.slice(0, BOSS_RESERVES_4);
}
