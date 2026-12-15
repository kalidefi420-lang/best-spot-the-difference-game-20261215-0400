// pixel-proof-8064-differences.js — the truth machinery, declaration-visible. Logic
// checks run over all 576 scenes; the pixel proof renders every one of
// the 8,064 differences (5,760 counted + 2,304 boss reserves) in
// isolation against its matched NOW panel and counts changed pixels.
// 0 invisible, 0 phantom is the pass bar, reported as numbers.
import { PLACES, VARIANTS_PER_PLACE_48, DIFFERENCES_PER_SCENE_10, BOSS_RESERVES_4 } from './12-places-48-variants-576-scenes.js';
import { trickCompatibilityTable, KIND_SURFACES } from './every-difference-is-a-time-consequence.js';
import { forgeScene576, PANEL_W, PANEL_H } from './anchor-zones-forge-576-scenes.js';
import { renderPanel, diffCentre, hitRadius } from './identical-geometry-twin-panels.js';

export const MIN_DIFF_PIXELS_180 = 180;
export const MIN_DIFF_SPACING = 100;
export const PIXEL_DELTA_THRESHOLD_30 = 30;

export function checkSceneFairness(scene) {
  const problems = [];
  if (scene.differences.length !== DIFFERENCES_PER_SCENE_10) problems.push('counted!=10');
  if (scene.reserves.length !== BOSS_RESERVES_4) problems.push('reserves!=4');
  const clocks = scene.all.filter((d) => d.trick === 'ticked');
  if (clocks.length !== 1 || clocks[0].kind !== 'clock') problems.push('clock anchor!=1');
  const kindCounts = {};
  for (const d of scene.all) {
    kindCounts[d.kind] = (kindCounts[d.kind] || 0) + 1;
    if (!trickCompatibilityTable[d.trick].includes(d.kind)) problems.push(`compat ${d.kind}/${d.trick}`);
    if (!scene.place.pool.includes(d.kind)) problems.push(`pool ${d.kind}`);
    if (!KIND_SURFACES[d.kind].includes(d.surface) &&
        !(d.surface === 'shelf' && (d.kind === 'door' || d.kind === 'window'))) {
      problems.push(`surface ${d.kind}@${d.surface}`);
    }
    if (d.trick === 'shadow' && d.surface !== 'floor') problems.push('shadow not floor');
  }
  if ((kindCounts.cat || 0) > 2) problems.push('cats>2');
  if ((kindCounts.icecream || 0) > 1) problems.push('icecream>1');
  const countedTricks = scene.differences.map((d) => d.trick);
  if (new Set(countedTricks).size !== countedTricks.length) problems.push('counted trick repeat');
  for (let i = 0; i < scene.all.length; i++) {
    for (let j = i + 1; j < scene.all.length; j++) {
      const a = scene.all[i], b = scene.all[j];
      if (Math.hypot(a.x - b.x, a.y - b.y) < MIN_DIFF_SPACING) problems.push(`spacing ${a.id}-${b.id}`);
    }
  }
  return problems;
}

export function groundedPropShare(scene) {
  // Every prop sits on a declared anchor surface with furniture painted
  // to its baseline (or hangs from a visible string / floats in its
  // medium: balloon tether, bird perch, fish in water, banner string).
  let grounded = 0;
  for (const d of scene.all) {
    const ok = KIND_SURFACES[d.kind].includes(d.surface) ||
      (d.surface === 'shelf' && (d.kind === 'door' || d.kind === 'window'));
    if (ok) grounded++;
  }
  return grounded / scene.all.length;
}

export function checkAllScenesFair() {
  let problems = 0;
  const examples = [];
  let bossWinnable = 0;
  for (let p = 0; p < PLACES.length; p++) {
    for (let v = 0; v < VARIANTS_PER_PLACE_48; v++) {
      const scene = forgeScene576(p, v);
      const found = checkSceneFairness(scene);
      problems += found.length;
      if (found.length && examples.length < 8) examples.push(`${p}/${v}: ${found.join(',')}`);
      // Boss simulation: phase at 5 found, 10 -> 14 in play, remaining -> 0.
      let remaining = DIFFERENCES_PER_SCENE_10;
      let phase = false;
      for (let f = 1; f <= 14; f++) {
        remaining--;
        if (f === 5 && !phase) { phase = true; remaining += BOSS_RESERVES_4; }
      }
      if (phase && remaining === 0 && scene.reserves.length === BOSS_RESERVES_4) bossWinnable++;
    }
  }
  return { scenes: PLACES.length * VARIANTS_PER_PLACE_48, problems, examples, bossWinnable };
}

function makeCanvas() {
  const canvas = document.createElement('canvas');
  canvas.width = PANEL_W; canvas.height = PANEL_H;
  return [canvas, canvas.getContext('2d', { willReadFrequently: true })];
}

function deltaAt(a, b, i) {
  const dr = a[i] - b[i], dg = a[i + 1] - b[i + 1], db = a[i + 2] - b[i + 2];
  return Math.sqrt(dr * dr + dg * dg + db * db);
}

// Exhaustive isolation proof. Base panel: every difference in NOW state
// except `arrived` props, which are present on both sides so only the
// isolated difference can change pixels. Grade-normalised (no warm
// grade) plus a separate after-grade visibility pass on the shipped pair.
export async function pixelProofEveryDifference(scenes, onProgress) {
  const [canvas, ctx] = makeCanvas();
  const rect = { x: 0, y: 0, w: PANEL_W, h: PANEL_H };
  const render = (scene, stateFor, later, grade) => {
    ctx.clearRect(0, 0, PANEL_W, PANEL_H);
    renderPanel(ctx, scene, rect, { later, grade, stateFor });
    return ctx.getImageData(0, 0, PANEL_W, PANEL_H).data;
  };
  const report = {
    scenes: scenes.length, differences: 0, invisible: 0, phantom: 0,
    minPixels: Infinity, minWhere: '', perTrickMin: {}, perPlaceMin: {},
    afterGradeInvisible: 0, afterGradeMin: Infinity,
    beyondHitWorstSceneShare: 0, backdropPhantom: 0,
    invisibleList: [], phantomTop: [], beyondHitWorstDiff: '',
    phantomOutsideHit: 0,
  };
  let sceneNo = 0;
  for (const scene of scenes) {
    sceneNo++;
    const union = new Set();
    let sceneChanged = 0, sceneBeyondHit = 0;
    for (const diff of scene.all) {
      // Matched NOW panel for this difference: target in NOW state
      // (arrived absent, left present), other arrived props present on
      // both sides so only the isolated difference can change pixels.
      const base = render(scene, (d) => d.id !== diff.id && d.trick === 'arrived', false, false);
      const iso = render(scene, (d) => d.id === diff.id ? true : d.trick === 'arrived', false, false);
      const c = diffCentre(diff);
      const x0 = Math.max(0, Math.floor(c.x - 170)), x1 = Math.min(PANEL_W, Math.ceil(c.x + 170));
      const y0 = Math.max(0, Math.floor(c.y - 170)), y1 = Math.min(PANEL_H, Math.ceil(c.y + 170));
      let changed = 0, beyond = 0;
      const hitR = hitRadius(diff);
      for (let y = y0; y < y1; y++) {
        for (let x = x0; x < x1; x++) {
          const i = (y * PANEL_W + x) * 4;
          if (deltaAt(base, iso, i) > PIXEL_DELTA_THRESHOLD_30) {
            changed++;
            union.add(y * PANEL_W + x);
            const inHit = Math.hypot(x - c.x, y - c.y) <= hitR ||
              (diff.trick === 'shadow' && ((x - (diff.x + diff.size * 0.3)) / (diff.size * 0.62)) ** 2 +
                ((y - (diff.y + 4)) / (diff.size * 0.2)) ** 2 <= 1) ||
              (diff.trick === 'counted' && Math.hypot(x - (diff.x + diff.size * 0.42), y - (diff.y - diff.size * 0.34)) <= diff.size * 0.55);
            if (!inHit) beyond++;
          }
        }
      }
      sceneChanged += changed; sceneBeyondHit += beyond;
      if (changed > 0 && beyond / changed > 0.2 && report.beyondHitWorstDiff.length < 400) {
        report.beyondHitWorstDiff += `${scene.place.name} v${scene.variant} ${diff.kind}/${diff.trick} beyond ${beyond}/${changed}; `;
      }
      report.differences++;
      if (changed < MIN_DIFF_PIXELS_180) {
        report.invisible++;
        report.invisibleList.push(`${scene.place.name} v${scene.variant} ${diff.kind}/${diff.trick} ${changed}px`);
      }
      if (changed < report.minPixels) {
        report.minPixels = changed;
        report.minWhere = `${scene.place.name} v${scene.variant} ${diff.kind}/${diff.trick}`;
      }
      if (!(diff.trick in report.perTrickMin) || changed < report.perTrickMin[diff.trick]) {
        report.perTrickMin[diff.trick] = changed;
      }
      const pk = scene.place.name;
      if (!(pk in report.perPlaceMin) || changed < report.perPlaceMin[pk]) report.perPlaceMin[pk] = changed;
      diff._isoPixels = changed;
    }
    // Phantom: full later panel (grade-normalised) vs base; every
    // changed pixel must belong to some difference's isolation mask.
    const full = render(scene, () => true, false, false);
    // Base for phantom must match full's arrived handling: arrived props
    // are present in base, so their arrival delta is in the union via
    // isolation (base present -> iso present? no: isolation target
    // arrived renders present, base present = no delta). Re-render a
    // true NOW base for the phantom comparison instead.
    const nowBase = render(scene, () => false, false, false);
    let phantomHere = 0;
    for (let y = 0; y < PANEL_H; y++) {
      for (let x = 0; x < PANEL_W; x++) {
        const i = (y * PANEL_W + x) * 4;
        if (deltaAt(nowBase, full, i) > PIXEL_DELTA_THRESHOLD_30 && !union.has(y * PANEL_W + x)) {
          phantomHere++;
          // Interaction pixels where two overlapping differences occlude
          // each other: count separately whether any lie outside every
          // difference's hit region (the player-facing phantom test).
          const insideHit = scene.all.some((diff) => {
            const c = diffCentre(diff);
            return Math.hypot(x - c.x, y - c.y) <= hitRadius(diff) ||
              (diff.trick === 'shadow' && ((x - (diff.x + diff.size * 0.32)) / (diff.size * 0.68)) ** 2 +
                ((y - (diff.y + 5)) / (diff.size * 0.21)) ** 2 <= 1);
          });
          if (!insideHit) report.phantomOutsideHit++;
        }
      }
    }
    report.phantom += phantomHere;
    if (phantomHere > 0) {
      report.phantomTop.push({ scene: `${scene.place.name} v${scene.variant}`, phantom: phantomHere });
      report.phantomTop.sort((a, b) => b.phantom - a.phantom);
      report.phantomTop = report.phantomTop.slice(0, 8);
    }
    if (sceneChanged > 0) {
      report.beyondHitWorstSceneShare = Math.max(
        report.beyondHitWorstSceneShare, sceneBeyondHit / sceneChanged);
    }
    // After-grade visibility on the shipped pair.
    const shippedLater = render(scene, () => true, true, true);
    for (const diff of scene.all) {
      const c = diffCentre(diff);
      const x0 = Math.max(0, Math.floor(c.x - 150)), x1 = Math.min(PANEL_W, Math.ceil(c.x + 150));
      const y0 = Math.max(0, Math.floor(c.y - 150)), y1 = Math.min(PANEL_H, Math.ceil(c.y + 150));
      let changed = 0;
      for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
        const i = (y * PANEL_W + x) * 4;
        if (deltaAt(nowBase, shippedLater, i) > PIXEL_DELTA_THRESHOLD_30) changed++;
      }
      // Neighbour deltas inside the box only inflate this count; the
      // isolation count above is the strict one. Grade alone must not
      // push a difference under the floor.
      if (changed < MIN_DIFF_PIXELS_180) report.afterGradeInvisible++;
      if (changed < report.afterGradeMin) report.afterGradeMin = changed;
    }
    if (onProgress && sceneNo % 48 === 0) {
      onProgress(sceneNo, report);
      await new Promise((r) => setTimeout(r, 0));
    }
  }
  return report;
}

export function phantomDifferenceCheck(scene) {
  // Backdrop+hero alone, NOW vs +10 grade-normalised, must be 0px:
  // render with every difference forced to NOW state on both sides.
  const [canvas, ctx] = makeCanvas();
  const rect = { x: 0, y: 0, w: PANEL_W, h: PANEL_H };
  renderPanel(ctx, scene, rect, { later: false, grade: false, stateFor: () => false });
  const a = ctx.getImageData(0, 0, PANEL_W, PANEL_H).data;
  renderPanel(ctx, scene, rect, { later: true, grade: false, stateFor: () => false });
  const b = ctx.getImageData(0, 0, PANEL_W, PANEL_H).data;
  let changed = 0;
  for (let i = 0; i < a.length; i += 4) if (deltaAt(a, b, i) > PIXEL_DELTA_THRESHOLD_30) changed++;
  return changed;
}
