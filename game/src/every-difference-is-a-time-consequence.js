// every-difference-is-a-time-consequence.js — every difference is a time consequence with a
// ledger sentence. The sentence band, the ring and the biggest pixel
// delta are always one object: the ledger names what ten minutes did.
import { TIME_TRICKS } from './12-places-48-variants-576-scenes.js';

// Trick/prop compatibility, enforced by the scene forge. Removed pairings
// (hanging objects whose shadow never reaches the floor) stay removed:
// `shadow` lives only on floor-standing kinds, `ticked` only on the clock.
export const trickCompatibilityTable = {
  ticked: ['clock'],
  arrived: ['balloon', 'bird', 'book', 'cat', 'cup', 'egg', 'fruit', 'basket', 'star', 'globe', 'fish', 'cake', 'shell', 'teapot', 'telescope'],
  left: ['balloon', 'bird', 'book', 'cat', 'cup', 'egg', 'fruit', 'basket', 'star', 'globe', 'fish', 'plant', 'shell', 'teapot', 'telescope'],
  opened: ['book', 'door', 'window', 'jar', 'egg', 'basket', 'beehive'],
  eaten: ['cake', 'icecream', 'sundae', 'fruit'],
  melted: ['icecream', 'sundae', 'candle'],
  grown: ['plant', 'flower', 'tree'],
  filled: ['jar', 'cup', 'teapot', 'basket', 'beehive'],
  ripened: ['fruit', 'banner', 'flower'],
  lit: ['lamp', 'candle', 'window', 'star', 'door'],
  shadow: ['cat', 'plant', 'tree'],
  counted: ['egg', 'fruit', 'flower', 'star', 'shell', 'cup'],
};

// Which surfaces a kind may anchor to. Grounded is a rule, not a hope:
// lamps stand on tables, jars on shelves, eggs in nests, cats on
// plinths and floors, banners hang from a visible string.
export const KIND_SURFACES = {
  clock: ['wall'], banner: ['hang'], balloon: ['hang', 'floor', 'fg'],
  bird: ['hang', 'shelf', 'surface'], book: ['shelf', 'surface', 'floor'],
  candle: ['shelf', 'surface'], cat: ['surface', 'floor', 'fg'],
  egg: ['shelf', 'surface', 'floor'], flower: ['surface', 'floor', 'fg'],
  fruit: ['shelf', 'surface', 'floor'], jar: ['shelf', 'surface'],
  lamp: ['surface', 'floor'], plant: ['shelf', 'surface', 'floor', 'fg'],
  basket: ['surface', 'floor', 'fg'], cake: ['surface'],
  cup: ['shelf', 'surface'], door: ['wall'], fish: ['hang', 'surface', 'floor'],
  icecream: ['surface'], sundae: ['surface'], shell: ['shelf', 'surface', 'floor'],
  star: ['shelf', 'surface'], teapot: ['surface'], tree: ['floor', 'fg'],
  window: ['wall'], beehive: ['surface', 'floor'], telescope: ['floor'],
  globe: ['shelf', 'surface', 'floor'],
};

// One consequence sentence per trick, parameterised by the prop noun.
// These are the ledger lines the sentence band prints on a find.
const NOUNS = {
  clock: 'museum clock', banner: 'bunting', balloon: 'balloon', bird: 'bird',
  book: 'book', candle: 'candle', cat: 'cat', egg: 'egg', flower: 'flower',
  fruit: 'fruit', jar: 'jar', lamp: 'lamp', plant: 'fern', basket: 'basket',
  cake: 'cake', cup: 'cup', door: 'door', fish: 'fish', icecream: 'ice cream',
  sundae: 'sundae', shell: 'shell', star: 'star', teapot: 'teapot',
  tree: 'tree', window: 'window', beehive: 'hive', telescope: 'telescope',
  globe: 'globe',
};
export function nounFor(kind) { return NOUNS[kind] || kind; }

export function consequenceSentence(diff) {
  const n = nounFor(diff.kind);
  switch (diff.trick) {
    case 'ticked': return 'Ten minutes ticked by on the clock.';
    case 'arrived': return `In ten minutes, a ${n} arrived.`;
    case 'left': return `In ten minutes, the ${n} left.`;
    case 'opened': return diff.kind === 'egg'
      ? 'In ten minutes, the egg hatched.' : `In ten minutes, the ${n} opened.`;
    case 'eaten': return `In ten minutes, someone ate the ${n}.`;
    case 'melted': return `In ten minutes, the ${n} melted.`;
    case 'grown': return `In ten minutes, the ${n} grew.`;
    case 'filled': return `In ten minutes, the ${n} filled up.`;
    case 'ripened': return diff.kind === 'banner'
      ? 'In ten minutes, one pennant changed colour.'
      : `In ten minutes, the ${n} ripened.`;
    case 'lit': return `In ten minutes, the ${n} lit up.`;
    case 'shadow': return `In ten minutes, the ${n} shadow stretched.`;
    case 'counted': return `In ten minutes, one more ${n} appeared.`;
    default: return 'Ten minutes changed this place.';
  }
}

// The minute rail: finds light minutes 1..10 in ledger order, so the
// rail is a truthful checklist of the ten counted differences.
export function minuteRailOneToTen(foundCount) {
  const rail = [];
  for (let m = 1; m <= 10; m++) rail.push({ minute: m, lit: m <= foundCount });
  return rail;
}

export function ledgerSentenceForMinute(scene, minute) {
  const diff = scene.differences[minute - 1];
  return diff ? consequenceSentence(diff) : '';
}

export function clockAnchorDifference(scene) {
  return scene.differences.find((d) => d.trick === 'ticked') || null;
}

export function trickHistogram(scenes) {
  const hist = {};
  for (const t of TIME_TRICKS) hist[t] = 0;
  for (const s of scenes) for (const d of s.differences) hist[d.trick]++;
  return hist;
}
