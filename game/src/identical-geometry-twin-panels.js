// identical-geometry-twin-panels.js — one panel, identical geometry in both states.
// NOW and +10 MIN differ only by the warm grade and the counted
// differences; the dressing, furniture and anchor positions are the
// same paint calls with the same coordinates.
import { PANEL_W, PANEL_H } from './anchor-zones-forge-576-scenes.js';
import { paintDepthPlanes, paintAnchorFurniture, warmGradeTenMinutesLater } from './painterly-depth-planes-one-light.js';
import { paintPropSilhouette, paintPropUnderlay } from './28-painted-prop-silhouettes.js';
import { RING_GREEN } from './12-places-48-variants-576-scenes.js';

export function diffCentre(diff) {
  const lift = diff.kind === 'banner' || diff.kind === 'clock' ||
    diff.kind === 'door' || diff.kind === 'window' ? 0.55 : 0.44;
  return { x: diff.x, y: diff.y - diff.size * lift };
}
export function hitRadius(diff) {
  // Grown props reach above the ring; the hit disc follows the delta.
  if (diff.trick === 'grown') return diff.size * 1.02;
  return Math.max(48, diff.size * 0.8);
}

// Is a panel-space point inside this difference's counted delta? The
// guess accepts the delta's own shape — shadow ellipse, counted twin
// disc, lit core — not just a circle around the prop centre.
export function pointHitsDifference(diff, px, py) {
  const c = diffCentre(diff);
  if (Math.hypot(px - c.x, py - c.y) <= hitRadius(diff)) return true;
  if (diff.trick === 'shadow') {
    const ex = diff.x + diff.size * 0.3, ey = diff.y + 4;
    const rx = diff.size * 0.62, ry = diff.size * 0.2;
    if (((px - ex) / rx) ** 2 + ((py - ey) / ry) ** 2 <= 1) return true;
  }
  if (diff.trick === 'counted') {
    const tx = diff.x + diff.size * 0.42, ty = diff.y - diff.size * 0.34;
    if (Math.hypot(px - tx, py - ty) <= diff.size * 0.5) return true;
  }
  if (diff.trick === 'lit') {
    if (Math.hypot(px - diff.x, py - (diff.y - diff.size * 0.52)) <= diff.size * 0.72) return true;
  }
  return false;
}

// opts: { later, grade=true, stateFor(diff)->bool, found:Set<id>,
//         ringOrder:Map<id,number>, burstId, hint:{diff,level}|null,
//         tag:'NOW'|'+10 MIN'|null, lod:boolean }
export function renderPanel(ctx, scene, rect, opts = {}) {
  const later = !!opts.later;
  const grade = opts.grade !== false;
  const pal = later && grade ? warmGradeTenMinutesLater(scene.place.pal) : scene.place.pal;
  ctx.save();
  ctx.translate(rect.x, rect.y);
  ctx.scale(rect.w / PANEL_W, rect.h / PANEL_H);
  ctx.beginPath();
  ctx.roundRect(0, 0, PANEL_W, PANEL_H, 18);
  ctx.clip();
  paintDepthPlanes(ctx, scene.place, pal);
  const diffs = scene.all.slice().sort((a, b) => a.y - b.y);
  for (const diff of diffs) paintAnchorFurniture(ctx, diff, pal);
  for (const diff of diffs) {
    const state = opts.stateFor ? opts.stateFor(diff) : later;
    paintPropUnderlay(ctx, diff, state);
  }
  for (const diff of diffs) {
    const state = opts.stateFor ? opts.stateFor(diff) : later;
    paintPropSilhouette(ctx, diff, state, pal);
  }
  if (later && grade) {
    ctx.fillStyle = 'rgba(255,150,60,0.05)';
    ctx.fillRect(0, 0, PANEL_W, PANEL_H);
  }
  if (opts.hint) paintHint(ctx, opts.hint);
  if (opts.found) {
    for (const diff of scene.all) {
      if (!opts.found.has(diff.id)) continue;
      const n = opts.ringOrder ? opts.ringOrder.get(diff.id) : diff.id + 1;
      paintRing(ctx, diff, n, opts.burstId === diff.id);
    }
  }
  if (opts.tag) paintTag(ctx, opts.tag, later);
  ctx.restore();
  if (opts.noFrame) return;
  // panel frame
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(rect.x, rect.y, rect.w, rect.h, 18 * rect.w / PANEL_W);
  ctx.strokeStyle = 'rgba(10,6,26,0.85)';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.restore();
}

function paintTag(ctx, tag, later) {
  ctx.save();
  ctx.beginPath(); ctx.roundRect(16, 14, 132, 42, 21);
  ctx.fillStyle = later ? '#e8833a' : '#2e86e8'; ctx.fill();
  ctx.strokeStyle = 'rgba(10,6,26,0.8)'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 25px system-ui, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(tag, 82, 36);
  ctx.restore();
}

export function paintRing(ctx, diff, number, burst) {
  const c = diffCentre(diff);
  const r = Math.min(64, Math.max(46, diff.size * 0.72));
  ctx.save();
  if (burst) { // frozen juice: rays that survive in a still screenshot
    ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4 + 0.4;
      ctx.beginPath();
      ctx.moveTo(c.x + Math.cos(a) * (r + 8), c.y + Math.sin(a) * (r + 8));
      ctx.lineTo(c.x + Math.cos(a) * (r + 30), c.y + Math.sin(a) * (r + 30));
      ctx.stroke();
    }
  }
  ctx.beginPath(); ctx.arc(c.x, c.y, r, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(10,40,20,0.85)'; ctx.lineWidth = 11; ctx.stroke();
  ctx.beginPath(); ctx.arc(c.x, c.y, r, 0, Math.PI * 2);
  ctx.strokeStyle = RING_GREEN; ctx.lineWidth = 7; ctx.stroke();
  const bx = Math.max(21, Math.min(PANEL_W - 21, c.x + r * 0.72));
  const by = Math.max(21, Math.min(PANEL_H - 21, c.y - r * 0.72));
  ctx.beginPath(); ctx.arc(bx, by, 19, 0, Math.PI * 2);
  ctx.fillStyle = RING_GREEN; ctx.fill();
  ctx.strokeStyle = 'rgba(10,40,20,0.9)'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#0a2814';
  ctx.font = '800 24px system-ui, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(String(number), bx, by + 1);
  ctx.restore();
}

function paintHint(ctx, hint) {
  const c = diffCentre(hint.diff);
  ctx.save();
  ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 5;
  ctx.setLineDash(hint.level === 1 ? [14, 12] : []);
  const r = hint.level === 1 ? 150 : hint.level === 2 ? 92 : 54;
  ctx.beginPath(); ctx.arc(c.x, c.y, r, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
}
