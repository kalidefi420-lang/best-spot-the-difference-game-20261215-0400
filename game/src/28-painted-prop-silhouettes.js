// 28-painted-prop-silhouettes.js — twenty-eight painted kinds, each a 3-5 shape
// silhouette: body, dark outline, highlight facet on the light side,
// one identity detail. Trick states are shape changes first, colour
// second, and every state carries a luminance step so no difference is
// hue-only. Coordinates: diff.x/diff.y is the grounded baseline centre
// in panel reference pixels; painters work in an 80-unit local space.
import { PROP_COLOURS } from './12-places-48-variants-576-scenes.js';

export const PAINTED_KINDS_28 = 28;

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function circ(ctx, x, y, r) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); }
function ell(ctx, x, y, rx, ry, rot = 0) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); }
function poly(ctx, pts) {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
}
function fillStroke(ctx, fill, ink, w = 3) {
  ctx.fillStyle = fill; ctx.fill();
  ctx.strokeStyle = ink; ctx.lineWidth = w; ctx.lineJoin = 'round'; ctx.stroke();
}
function thickLine(ctx, x1, y1, x2, y2, colour, w) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
  ctx.strokeStyle = colour; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.stroke();
}

// Contact shadow: soft ellipse under the base, identical both panels
// unless the counted trick is `shadow`, when it stretches diagonally
// along the floor inside its own hit ellipse.
export function contactShadow(ctx, diff, later) {
  const s = diff.size;
  const stretched = diff.trick === 'shadow' && later;
  ctx.save();
  ctx.globalAlpha = stretched ? 0.58 : 0.22;
  ctx.fillStyle = '#0d0920';
  ell(ctx, diff.x + (stretched ? s * 0.32 : s * 0.04), diff.y + 5,
    s * (stretched ? 0.68 : 0.42), s * (stretched ? 0.21 : 0.1));
  ctx.fill();
  ctx.restore();
}

const NO_SHADOW = new Set(['clock', 'banner', 'bird', 'fish', 'window', 'door', 'balloon']);

function isPresent(diff, later) {
  return diff.trick === 'arrived' ? later
    : diff.trick === 'left' ? !later : true;
}

// Underlay pass: every contact shadow and lit halo is painted before
// any prop body, so a halo can never stack over a neighbour that also
// changed — that interaction is what manufactures phantom pixels.
export function paintPropUnderlay(ctx, diff, later) {
  if (!isPresent(diff, later)) return;
  if (!NO_SHADOW.has(diff.kind)) contactShadow(ctx, diff, later);
  const s = diff.size;
  // Lit halo, capped: radius 0.62x prop size, three flat bands.
  if (diff.trick === 'lit' && later) {
    ctx.save();
    const cy = diff.y - s * 0.52;
    for (const [r, a] of [[0.62, 0.08], [0.46, 0.14], [0.36, 0.24]]) {
      ctx.globalAlpha = a; ctx.fillStyle = '#ffd76a';
      circ(ctx, diff.x, cy, s * r); ctx.fill();
    }
    ctx.restore();
  }
}

export function paintPropSilhouette(ctx, diff, later, pal) {
  if (!isPresent(diff, later)) return;
  const s = diff.size;
  if (diff.trick === 'counted' && !['egg', 'flower'].includes(diff.kind)) {
    // The pair shares the anchor: first prop left of centre in both
    // panels, twin arrives right of centre, clear of the first so the
    // pair reads as two and the delta is the whole second prop.
    drawBody(ctx, diff, later, pal, diff.x - s * 0.2, diff.y, s * 0.92);
    if (later) drawBody(ctx, diff, false, pal, diff.x + s * 0.42, diff.y, s * 0.85);
    return;
  }
  drawBody(ctx, diff, later, pal, diff.x, diff.y, s);
}

function drawBody(ctx, diff, later, pal, x, y, s) {
  const c = PROP_COLOURS[diff.colour % PROP_COLOURS.length];
  const c2 = PROP_COLOURS[(diff.colour + 3) % PROP_COLOURS.length];
  ctx.save();
  ctx.translate(x, y);
  ctx.scale((diff.flip ? -1 : 1) * s / 80, s / 80);
  const ink = pal.ink;
  const P = PAINTERS[diff.kind];
  if (P) P(ctx, diff, later, c, c2, pal, ink);
  ctx.restore();
}

const PAINTERS = {
  clock(ctx, d, later, c, c2, pal, ink) {
    poly(ctx, [[-20, 0], [20, 0], [14, -10], [-14, -10]]); fillStroke(ctx, pal.furn, ink);
    circ(ctx, 0, -44, 35); fillStroke(ctx, c, ink, 4);
    circ(ctx, 0, -44, 28); fillStroke(ctx, pal.cream, ink, 2);
    for (let i = 0; i < 12; i++) {
      const a = i * Math.PI / 6;
      thickLine(ctx, Math.sin(a) * 23, -44 - Math.cos(a) * 23,
        Math.sin(a) * 27, -44 - Math.cos(a) * 27, ink, 2.5);
    }
    const minute = later ? Math.PI / 3 : 0;           // +10 minutes = +60 degrees
    const hour = (4 + (later ? 10 / 60 : 0)) * Math.PI / 6;
    thickLine(ctx, 0, -44, Math.sin(hour) * 17, -44 - Math.cos(hour) * 17, ink, 8);
    thickLine(ctx, 0, -44, Math.sin(minute) * 25, -44 - Math.cos(minute) * 25, '#c93a4a', 7);
    circ(ctx, 0, -44, 4.5); fillStroke(ctx, ink, ink, 1);
    circ(ctx, 0, -83, 5); fillStroke(ctx, c2, ink, 2);
  },
  banner(ctx, d, later, c, c2, pal, ink) {
    ctx.beginPath(); ctx.moveTo(-60, -74);
    ctx.quadraticCurveTo(0, -52, 60, -74);
    ctx.strokeStyle = ink; ctx.lineWidth = 3; ctx.stroke();
    circ(ctx, -60, -74, 4); fillStroke(ctx, ink, ink, 1);
    circ(ctx, 60, -74, 4); fillStroke(ctx, ink, ink, 1);
    for (let i = 0; i < 5; i++) {
      const t = 0.12 + i * 0.19;
      const px = -60 + 120 * t;
      const py = -74 + 22 * (1 - Math.pow(2 * t - 1, 2)) * 0.92;
      let fill = i % 2 ? c2 : c;
      if (later && d.trick === 'ripened' && i === 2) fill = fill === '#2ec4b6' ? '#f0762e' : '#12b5a5';
      poly(ctx, [[px - 11, py], [px + 11, py], [px, py + 30]]);
      fillStroke(ctx, fill, ink, 2.5);
    }
  },
  balloon(ctx, d, later, c, c2, pal, ink) {
    ctx.beginPath(); ctx.moveTo(0, -26);
    ctx.quadraticCurveTo(8, -14, 0, -2);
    ctx.strokeStyle = ink; ctx.lineWidth = 2.5; ctx.stroke();
    ell(ctx, 0, -56, 25, 31); fillStroke(ctx, c, ink, 3);
    ell(ctx, -9, -68, 7, 13, -0.4); ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fill();
    poly(ctx, [[-5, -27], [5, -27], [0, -20]]); fillStroke(ctx, c2, ink, 2);
    rr(ctx, -7, -4, 14, 6, 2); fillStroke(ctx, pal.furn, ink, 2);
  },
  bird(ctx, d, later, c, c2, pal, ink) {
    thickLine(ctx, -26, -2, 26, -2, pal.furn, 6);
    poly(ctx, [[-8, -34], [-34, -22], [-30, -12], [-6, -20]]); fillStroke(ctx, c2, ink, 2.5);
    ell(ctx, 0, -30, 24, 18, -0.25); fillStroke(ctx, c, ink, 3);
    ell(ctx, -2, -28, 14, 9, -0.5); fillStroke(ctx, c2, ink, 2);
    circ(ctx, 20, -46, 13); fillStroke(ctx, c, ink, 3);
    poly(ctx, [[31, -48], [44, -43], [31, -38]]); fillStroke(ctx, '#f0a13c', ink, 2);
    circ(ctx, 23, -49, 3); fillStroke(ctx, ink, ink, 1);
    thickLine(ctx, -4, -14, -4, -3, ink, 3);
    thickLine(ctx, 8, -14, 8, -3, ink, 3);
  },
  book(ctx, d, later, c, c2, pal, ink) {
    if (later && d.trick === 'opened') {
      poly(ctx, [[0, -52], [-38, -44], [-38, -4], [0, -12]]); fillStroke(ctx, pal.cream, ink, 3);
      poly(ctx, [[0, -52], [38, -44], [38, -4], [0, -12]]); fillStroke(ctx, '#f7ead0', ink, 3);
      for (let i = 0; i < 3; i++) {
        thickLine(ctx, -30, -36 + i * 10, -8, -40 + i * 10, c2, 3);
        thickLine(ctx, 8, -40 + i * 10, 30, -36 + i * 10, c, 3);
      }
      thickLine(ctx, 0, -52, 0, -12, ink, 3);
    } else {
      rr(ctx, -24, -62, 48, 62, 4); fillStroke(ctx, c, ink, 3);
      rr(ctx, 14, -58, 8, 54, 2); fillStroke(ctx, pal.cream, ink, 2);
      rr(ctx, -24, -62, 10, 62, 4); fillStroke(ctx, c2, ink, 2);
      circ(ctx, -2, -38, 10); fillStroke(ctx, pal.cream, ink, 2);
      thickLine(ctx, -14, -18, 8, -18, pal.cream, 4);
    }
  },
  candle(ctx, d, later, c, c2, pal, ink) {
    ell(ctx, 0, -3, 24, 6); fillStroke(ctx, pal.furn, ink, 2.5);
    const melted = later && d.trick === 'melted';
    const h = melted ? 20 : 44;
    if (melted) { ell(ctx, 0, -6, 26, 8); fillStroke(ctx, c, ink, 2.5); }
    rr(ctx, -11, -h - 4, 22, h, 5); fillStroke(ctx, c, ink, 3);
    ell(ctx, -11, -h + 4, 5, 9); ctx.fillStyle = c; ctx.fill();
    ell(ctx, 11, -h + 8, 5, 12); ctx.fillStyle = c; ctx.fill();
    thickLine(ctx, 0, -h - 4, 0, -h - 12, ink, 3);
    if (later && d.trick === 'lit') {
      ell(ctx, 0, -h - 27, 11, 19); fillStroke(ctx, '#ffd76a', '#e8833a', 2.5);
      ell(ctx, 0, -h - 22, 5.5, 11); ctx.fillStyle = '#fff3c2'; ctx.fill();
    }
  },
  cat(ctx, d, later, c, c2, pal, ink) {
    const pose = d.pose % 3;
    const stripes = pose !== 1;
    if (pose === 1) { // sleeping curl
      ell(ctx, 0, -14, 34, 16); fillStroke(ctx, c, ink, 3);
      circ(ctx, 26, -20, 14); fillStroke(ctx, c, ink, 3);
      poly(ctx, [[16, -30], [20, -42], [28, -32]]); fillStroke(ctx, c, ink, 2.5);
      poly(ctx, [[28, -32], [36, -42], [38, -28]]); fillStroke(ctx, c, ink, 2.5);
      ctx.beginPath(); ctx.arc(-24, -12, 14, 0.4, 2.6);
      ctx.strokeStyle = c2; ctx.lineWidth = 7; ctx.stroke();
      thickLine(ctx, 20, -20, 30, -20, ink, 2.5);
    } else if (pose === 2) { // standing
      ell(ctx, -2, -34, 30, 16); fillStroke(ctx, c, ink, 3);
      circ(ctx, 30, -48, 15); fillStroke(ctx, c, ink, 3);
      poly(ctx, [[20, -58], [23, -72], [31, -60]]); fillStroke(ctx, c, ink, 2.5);
      poly(ctx, [[33, -60], [40, -72], [43, -56]]); fillStroke(ctx, c, ink, 2.5);
      ctx.beginPath(); ctx.moveTo(-30, -40);
      ctx.quadraticCurveTo(-46, -58, -38, -74);
      ctx.strokeStyle = c; ctx.lineWidth = 8; ctx.stroke();
      for (const lx of [-20, -8, 14, 24]) thickLine(ctx, lx, -22, lx, -2, c, 8);
      circ(ctx, 34, -50, 3); fillStroke(ctx, ink, ink, 1);
      if (stripes) for (let i = 0; i < 3; i++) thickLine(ctx, -16 + i * 12, -48, -12 + i * 12, -34, c2, 4);
    } else { // sitting, looking up
      ell(ctx, 0, -22, 24, 24); fillStroke(ctx, c, ink, 3);
      circ(ctx, 0, -56, 17); fillStroke(ctx, c, ink, 3);
      poly(ctx, [[-15, -66], [-13, -82], [-3, -70]]); fillStroke(ctx, c, ink, 2.5);
      poly(ctx, [[15, -66], [13, -82], [3, -70]]); fillStroke(ctx, c, ink, 2.5);
      ctx.beginPath(); ctx.moveTo(20, -8);
      ctx.quadraticCurveTo(42, -6, 40, -26);
      ctx.strokeStyle = c; ctx.lineWidth = 8; ctx.stroke();
      ell(ctx, 0, -20, 11, 15); ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fill();
      circ(ctx, -6, -58, 3); fillStroke(ctx, ink, ink, 1);
      circ(ctx, 6, -58, 3); fillStroke(ctx, ink, ink, 1);
      if (stripes) for (let i = 0; i < 2; i++) thickLine(ctx, -20, -34 + i * 12, -8, -30 + i * 12, c2, 4);
    }
  },
  egg(ctx, d, later, c, c2, pal, ink) {
    // nest first: twig arcs the egg sits in, in both panels
    ell(ctx, 0, -8, 34, 13); fillStroke(ctx, '#8a6844', ink, 3);
    for (let i = 0; i < 4; i++) thickLine(ctx, -28 + i * 16, -14, -16 + i * 16, -4, '#6e5234', 3.5);
    if (later && d.trick === 'opened') {
      ell(ctx, 0, -30, 15, 17); fillStroke(ctx, '#ffd23f', ink, 3);       // chick
      circ(ctx, 0, -50, 11); fillStroke(ctx, '#ffd23f', ink, 3);
      poly(ctx, [[9, -52], [20, -48], [9, -44]]); fillStroke(ctx, '#f0762e', ink, 2);
      circ(ctx, 3, -53, 2.5); fillStroke(ctx, ink, ink, 1);
      poly(ctx, [[-20, -12], [-4, -22], [2, -10], [-8, -4], [-20, -4]]); fillStroke(ctx, pal.cream, ink, 2.5);
      poly(ctx, [[20, -12], [6, -20], [0, -10], [10, -4], [20, -4]]); fillStroke(ctx, '#f2e2bc', ink, 2.5);
    } else {
      ell(ctx, later && d.trick === 'counted' ? -13 : 0, -32, 17, 23); fillStroke(ctx, pal.cream, ink, 3);
      for (const [sx, sy] of [[-6, -42], [5, -30], [-2, -20]]) {
        circ(ctx, (later && d.trick === 'counted' ? -13 : 0) + sx, sy, 3);
        ctx.fillStyle = c; ctx.fill();
      }
      if (later && d.trick === 'counted') {
        ell(ctx, 15, -30, 15, 21); fillStroke(ctx, '#f7ead0', ink, 3);
        circ(ctx, 12, -38, 3); ctx.fillStyle = c2; ctx.fill();
        circ(ctx, 19, -24, 3); ctx.fillStyle = c2; ctx.fill();
      }
    }
  },
  flower(ctx, d, later, c, c2, pal, ink) {
    poly(ctx, [[-18, -26], [18, -26], [13, 0], [-13, 0]]); fillStroke(ctx, '#b45a3a', ink, 3);
    rr(ctx, -20, -32, 40, 9, 3); fillStroke(ctx, '#c96a44', ink, 2.5);
    const grown = later && d.trick === 'grown';
    const topY = grown ? -88 : -62;
    thickLine(ctx, 0, -30, 0, topY + 8, '#2c7a3c', 5);
    ell(ctx, -13, -42, 12, 6, -0.6); fillStroke(ctx, '#3ec85e', ink, 2);
    ell(ctx, 13, grown ? -58 : -48, 12, 6, 0.6); fillStroke(ctx, '#2c9e4e', ink, 2);
    if (grown) { ell(ctx, -14, -66, 13, 6, -0.6); fillStroke(ctx, '#3ec85e', ink, 2); }
    const petal = later && d.trick === 'ripened' ? (c === '#e83e6b' ? '#2e86e8' : '#e83e6b') : c;
    const pr = grown ? 15 : 12;
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3;
      circ(ctx, Math.cos(a) * pr, topY + Math.sin(a) * pr, pr * 0.78);
      fillStroke(ctx, petal, ink, 2);
    }
    circ(ctx, 0, topY, 8); fillStroke(ctx, '#ffd23f', ink, 2.5);
    if (later && d.trick === 'counted') {
      thickLine(ctx, 16, -30, 26, -58, '#2c7a3c', 4);
      for (let i = 0; i < 6; i++) {
        const a = i * Math.PI / 3;
        circ(ctx, 26 + Math.cos(a) * 8, -64 + Math.sin(a) * 8, 6.5);
        fillStroke(ctx, c2, ink, 2);
      }
      circ(ctx, 26, -64, 6); fillStroke(ctx, '#ffd23f', ink, 2);
    }
  },
  fruit(ctx, d, later, c, c2, pal, ink) {
    const ripe = later && d.trick === 'ripened';
    const body = ripe ? '#d92b3a' : '#7ac74f';
    if (later && d.trick === 'eaten') {
      ell(ctx, -8, -30, 24, 27); fillStroke(ctx, body, ink, 3);
      ell(ctx, 12, -30, 13, 24); fillStroke(ctx, '#fdf3d0', ink, 2.5);
      ell(ctx, 10, -38, 3.5, 6); fillStroke(ctx, '#6e4a2a', ink, 1.5);
      ell(ctx, 10, -22, 3.5, 6); fillStroke(ctx, '#6e4a2a', ink, 1.5);
    } else {
      circ(ctx, -13, -28, 21); fillStroke(ctx, body, ink, 3);
      circ(ctx, 13, -28, 21); fillStroke(ctx, body, ink, 3);
      ell(ctx, 0, -16, 22, 16); ctx.fillStyle = body; ctx.fill();
      ell(ctx, -14, -40, 7, 11, -0.5); ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fill();
    }
    thickLine(ctx, 0, -50, 3, -64, '#6e4a2a', 5);
    ell(ctx, 14, -62, 13, 6, 0.5); fillStroke(ctx, '#2c9e4e', ink, 2);
  },
  jar(ctx, d, later, c, c2, pal, ink) {
    const opened = later && d.trick === 'opened';
    rr(ctx, -22, -56, 44, 56, 9); fillStroke(ctx, 'rgba(200,230,240,0.85)', ink, 3);
    const level = d.trick === 'filled' ? (later ? 46 : 13) : 30;
    rr(ctx, -18, -4 - level, 36, level, 6); ctx.fillStyle = c; ctx.fill();
    for (const [bx, by] of [[-9, -16], [7, -26], [0, -10]]) {
      if (-by < level + 4) { circ(ctx, bx, by, 4); ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fill(); }
    }
    if (opened) {
      ell(ctx, 0, -56, 20, 6); fillStroke(ctx, ink, ink, 2);
      ctx.save(); ctx.translate(30, -62); ctx.rotate(0.7);
      rr(ctx, -20, -8, 40, 12, 4); fillStroke(ctx, c2, ink, 2.5);
      ctx.restore();
    } else {
      rr(ctx, -24, -68, 48, 13, 4); fillStroke(ctx, c2, ink, 3);
    }
    thickLine(ctx, -15, -48, -15, -14, 'rgba(255,255,255,0.8)', 5);
  },
  lamp(ctx, d, later, c, c2, pal, ink) {
    const lit = later && d.trick === 'lit';
    if (lit) { ell(ctx, 0, -2, 34, 8); ctx.fillStyle = 'rgba(255,214,106,0.75)'; ctx.fill(); }
    ell(ctx, 0, -3, 22, 6); fillStroke(ctx, pal.furn, ink, 2.5);
    thickLine(ctx, 0, -4, 0, -30, ink, 6);
    circ(ctx, 0, -36, 11); fillStroke(ctx, lit ? '#fff3a6' : '#d8d4c8', ink, 2.5);
    poly(ctx, [[-27, -42], [27, -42], [16, -74], [-16, -74]]);
    fillStroke(ctx, lit ? '#ffd23f' : c, ink, 3);
    poly(ctx, [[-16, -74], [16, -74], [12, -63], [-12, -63]]);
    ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.fill();
    if (lit) for (const a of [-0.7, -0.25, 0.25, 0.7]) {
      thickLine(ctx, Math.sin(a) * 30, -58 - Math.cos(a) * 6,
        Math.sin(a) * 44, -58 - Math.cos(a) * 16, '#ffd76a', 5);
    }
  },
  plant(ctx, d, later, c, c2, pal, ink) {
    poly(ctx, [[-20, -28], [20, -28], [15, 0], [-15, 0]]); fillStroke(ctx, '#b45a3a', ink, 3);
    rr(ctx, -22, -35, 44, 10, 3); fillStroke(ctx, '#c96a44', ink, 2.5);
    const grown = later && d.trick === 'grown';
    const fronds = grown ? 7 : 5;
    const len = grown ? 58 : 40;
    for (let i = 0; i < fronds; i++) {
      const a = -Math.PI / 2 + (i - (fronds - 1) / 2) * 0.42;
      const tx = Math.cos(a) * len, ty = -32 + Math.sin(a) * len;
      ctx.beginPath(); ctx.moveTo(0, -32);
      ctx.quadraticCurveTo(tx * 0.5, -32 + Math.sin(a) * len * 0.8, tx, ty + 10);
      ctx.strokeStyle = i % 2 ? '#2c9e4e' : '#3ec85e'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.stroke();
      ell(ctx, tx, ty + 8, 10, 5, a + 0.6); fillStroke(ctx, i % 2 ? '#3ec85e' : '#2c7a3c', ink, 1.5);
    }
  },
  basket(ctx, d, later, c, c2, pal, ink) {
    const filled = d.trick === 'filled' ? later : true;
    const opened = later && d.trick === 'opened';
    if (filled && !opened) {
      circ(ctx, -14, -46, 12); fillStroke(ctx, c, ink, 2.5);
      circ(ctx, 12, -48, 13); fillStroke(ctx, c2, ink, 2.5);
      circ(ctx, 0, -56, 12); fillStroke(ctx, '#f0a13c', ink, 2.5);
    }
    ctx.beginPath(); ctx.arc(0, -40, 30, Math.PI, 0);
    ctx.strokeStyle = '#8a6844'; ctx.lineWidth = 6; ctx.stroke();
    poly(ctx, [[-32, -42], [32, -42], [24, 0], [-24, 0]]); fillStroke(ctx, '#c99a5e', ink, 3);
    for (const wy of [-30, -18, -7]) thickLine(ctx, -29 + (wy + 42) * 0.18, wy, 29 - (wy + 42) * 0.18, wy, '#a87c44', 4);
    for (const wx of [-16, 0, 16]) thickLine(ctx, wx, -42, wx * 0.78, -2, '#a87c44', 3.5);
    if (opened) {
      ctx.save(); ctx.translate(-32, -42); ctx.rotate(-0.9);
      rr(ctx, 0, -9, 62, 11, 4); fillStroke(ctx, '#b8894e', ink, 2.5);
      ctx.restore();
      ell(ctx, 0, -42, 30, 7); fillStroke(ctx, '#5a4028', ink, 2);
    }
  },
  cake(ctx, d, later, c, c2, pal, ink) {
    ell(ctx, 0, -4, 36, 7); fillStroke(ctx, pal.cream, ink, 2.5);
    const eaten = later && d.trick === 'eaten';
    if (eaten) {
      poly(ctx, [[-30, -8], [4, -8], [4, -30], [-30, -30]]); fillStroke(ctx, c, ink, 3);
      poly(ctx, [[-22, -30], [0, -30], [0, -48], [-22, -48]]); fillStroke(ctx, c2, ink, 3);
      rr(ctx, -24, -54, 26, 8, 3); fillStroke(ctx, pal.cream, ink, 2);
      for (const [cx, cy] of [[16, -8], [24, -5], [12, -14]]) { circ(ctx, cx, cy, 3.5); ctx.fillStyle = c; ctx.fill(); }
    } else {
      rr(ctx, -32, -32, 64, 26, 4); fillStroke(ctx, c, ink, 3);
      rr(ctx, -24, -54, 48, 24, 4); fillStroke(ctx, c2, ink, 3);
      rr(ctx, -26, -60, 52, 10, 4); fillStroke(ctx, pal.cream, ink, 2.5);
      for (let i = 0; i < 4; i++) { circ(ctx, -18 + i * 12, -48, 4); ctx.fillStyle = pal.cream; ctx.fill(); }
    }
    circ(ctx, eaten ? -12 : 0, eaten ? -60 : -68, 7); fillStroke(ctx, '#d92b3a', ink, 2.5);
    thickLine(ctx, eaten ? -12 : 0, eaten ? -66 : -74, (eaten ? -8 : 4), eaten ? -74 : -82, '#2c7a3c', 3);
  },
  cup(ctx, d, later, c, c2, pal, ink) {
    ell(ctx, 0, -3, 28, 6); fillStroke(ctx, pal.cream, ink, 2.5);
    ctx.beginPath(); ctx.arc(26, -28, 13, -1.2, 1.2);
    ctx.strokeStyle = c; ctx.lineWidth = 7; ctx.stroke();
    poly(ctx, [[-24, -52], [24, -52], [19, -6], [-19, -6]]); fillStroke(ctx, c, ink, 3);
    const level = d.trick === 'filled' ? (later ? -48 : -22) : -42;
    ctx.save();
    poly(ctx, [[-24, -52], [24, -52], [19, -6], [-19, -6]]); ctx.clip();
    ctx.fillStyle = '#5a3a20';
    ctx.fillRect(-24, level, 48, -level - 4);
    ctx.restore();
    ell(ctx, 0, level, 21 - (level + 52) * 0.1, 5); fillStroke(ctx, '#8a5f36', ink, 2);
    thickLine(ctx, -14, -44, -12, -14, 'rgba(255,255,255,0.55)', 5);
    circ(ctx, 0, -30, 7); fillStroke(ctx, c2, ink, 2);
  },
  door(ctx, d, later, c, c2, pal, ink) {
    rr(ctx, -30, -92, 60, 92, 6); fillStroke(ctx, pal.furn, ink, 3);
    const opened = later && d.trick === 'opened';
    const lit = later && d.trick === 'lit';
    if (opened) {
      rr(ctx, -24, -86, 48, 86, 4); fillStroke(ctx, '#241a30', ink, 2);
      poly(ctx, [[-24, -86], [16, -76], [16, -8], [-24, 0]]); fillStroke(ctx, c, ink, 3);
      circ(ctx, 8, -42, 4); fillStroke(ctx, '#ffd23f', ink, 2);
    } else {
      rr(ctx, -24, -86, 48, 86, 4); fillStroke(ctx, c, ink, 3);
      rr(ctx, -16, -78, 32, 30, 3); fillStroke(ctx, lit ? '#ffe98a' : c2, ink, 2.5);
      rr(ctx, -16, -40, 32, 32, 3); fillStroke(ctx, c2, ink, 2.5);
      circ(ctx, 16, -44, 4.5); fillStroke(ctx, '#ffd23f', ink, 2);
    }
  },
  fish(ctx, d, later, c, c2, pal, ink) {
    poly(ctx, [[-18, -34], [-40, -52], [-38, -16]]); fillStroke(ctx, c2, ink, 2.5);
    ell(ctx, 2, -34, 30, 18); fillStroke(ctx, c, ink, 3);
    poly(ctx, [[-4, -50], [10, -64], [16, -48]]); fillStroke(ctx, c2, ink, 2.5);
    ell(ctx, 8, -26, 12, 7, 0.5); fillStroke(ctx, c2, ink, 2);
    circ(ctx, 20, -40, 4); fillStroke(ctx, ink, ink, 1);
    ctx.beginPath(); ctx.arc(12, -34, 12, -1, 1);
    ctx.strokeStyle = ink; ctx.lineWidth = 2.5; ctx.stroke();
    for (const bx of [-12, -2]) thickLine(ctx, bx, -48, bx, -20, 'rgba(255,255,255,0.6)', 5);
  },
  icecream(ctx, d, later, c, c2, pal, ink) {
    const melted = later && d.trick === 'melted';
    const eaten = later && d.trick === 'eaten';
    if (melted) ell(ctx, 0, -4, 30, 8), fillStroke(ctx, c, ink, 2.5);
    poly(ctx, [[-18, -34], [18, -34], [0, 0]]); fillStroke(ctx, '#d9a45e', ink, 3);
    thickLine(ctx, -12, -26, 8, -12, '#b88344', 3);
    thickLine(ctx, 12, -26, -8, -12, '#b88344', 3);
    if (melted) {
      ell(ctx, 0, -40, 26, 13); fillStroke(ctx, c, ink, 3);
      ell(ctx, -20, -30, 6, 14); ctx.fillStyle = c; ctx.fill();
      ell(ctx, 18, -28, 5, 11); ctx.fillStyle = c; ctx.fill();
    } else if (eaten) {
      circ(ctx, -8, -46, 17); fillStroke(ctx, c, ink, 3);
      circ(ctx, 14, -40, 11); fillStroke(ctx, c2, ink, 2.5);
    } else {
      circ(ctx, -13, -48, 16); fillStroke(ctx, c, ink, 3);
      circ(ctx, 13, -48, 16); fillStroke(ctx, c2, ink, 3);
      circ(ctx, 0, -64, 15); fillStroke(ctx, c, ink, 3);
      circ(ctx, 0, -82, 6); fillStroke(ctx, '#d92b3a', ink, 2);
    }
  },
  sundae(ctx, d, later, c, c2, pal, ink) {
    const melted = later && d.trick === 'melted';
    const eaten = later && d.trick === 'eaten';
    ell(ctx, 0, -3, 24, 5); fillStroke(ctx, pal.cream, ink, 2.5);
    thickLine(ctx, 0, -4, 0, -16, ink, 6);
    poly(ctx, [[-30, -44], [30, -44], [16, -14], [-16, -14]]);
    fillStroke(ctx, 'rgba(200,230,240,0.8)', ink, 3);
    if (melted) {
      ell(ctx, 0, -46, 28, 11); fillStroke(ctx, c, ink, 3);
      ell(ctx, -26, -34, 6, 15); ctx.fillStyle = c; ctx.fill();
      ell(ctx, 0, -6, 30, 6); fillStroke(ctx, c, ink, 2);
    } else if (eaten) {
      circ(ctx, -10, -52, 14); fillStroke(ctx, c, ink, 3);
    } else {
      circ(ctx, -15, -54, 15); fillStroke(ctx, c, ink, 3);
      circ(ctx, 15, -54, 15); fillStroke(ctx, c2, ink, 3);
      circ(ctx, 0, -70, 14); fillStroke(ctx, pal.cream, ink, 3);
      circ(ctx, 0, -86, 6); fillStroke(ctx, '#d92b3a', ink, 2);
      thickLine(ctx, 18, -66, 30, -88, '#d9a45e', 7);
    }
  },
  shell(ctx, d, later, c, c2, pal, ink) {
    ctx.beginPath();
    ctx.moveTo(0, -2);
    ctx.arc(0, -2, 40, Math.PI, 0);
    ctx.closePath(); fillStroke(ctx, c, ink, 3);
    for (let i = 0; i < 5; i++) {
      const a = Math.PI + (i + 0.5) * Math.PI / 5;
      thickLine(ctx, 0, -2, Math.cos(a) * 38, -2 + Math.sin(a) * 38, c2, 5);
    }
    ell(ctx, 0, -5, 19, 8); fillStroke(ctx, pal.cream, ink, 2.5);
    circ(ctx, 0, -16, 9); fillStroke(ctx, '#fff6e8', ink, 2);
  },
  star(ctx, d, later, c, c2, pal, ink) {
    poly(ctx, [[-16, 0], [16, 0], [10, -12], [-10, -12]]); fillStroke(ctx, pal.furn, ink, 2.5);
    const lit = later && d.trick === 'lit';
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5;
      const r = i % 2 ? 15 : 34;
      const px = Math.cos(a) * r, py = -46 + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    fillStroke(ctx, lit ? '#ffe98a' : '#ffd23f', ink, 3);
    circ(ctx, 0, -46, 7); fillStroke(ctx, c, ink, 2);
  },
  teapot(ctx, d, later, c, c2, pal, ink) {
    ell(ctx, 0, -26, 30, 24); fillStroke(ctx, c, ink, 3);
    poly(ctx, [[-26, -38], [-46, -52], [-40, -30], [-24, -24]]); fillStroke(ctx, c, ink, 2.5);
    ctx.beginPath(); ctx.arc(30, -30, 15, -1.3, 1.3);
    ctx.strokeStyle = c; ctx.lineWidth = 8; ctx.stroke();
    ell(ctx, 0, -50, 15, 6); fillStroke(ctx, c2, ink, 2.5);
    circ(ctx, 0, -58, 6); fillStroke(ctx, c2, ink, 2);
    const level = d.trick === 'filled' ? (later ? -44 : -20) : -34;
    ctx.save();
    ell(ctx, 0, -26, 30, 24); ctx.clip();
    ctx.fillStyle = 'rgba(110,74,42,0.85)';
    ctx.fillRect(-32, level, 64, -level);
    ctx.restore();
    ell(ctx, -13, -38, 7, 11, -0.4); ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fill();
    if (later && d.trick === 'filled') {
      for (const sx of [-8, 6]) {
        ctx.beginPath(); ctx.moveTo(sx, -66);
        ctx.quadraticCurveTo(sx + 8, -76, sx, -88);
        ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 4; ctx.stroke();
      }
    }
  },
  tree(ctx, d, later, c, c2, pal, ink) {
    poly(ctx, [[-7, 0], [7, 0], [4, -38], [-4, -38]]); fillStroke(ctx, '#6e4a2a', ink, 2.5);
    const grown = later && d.trick === 'grown';
    const r = grown ? 40 : 30;
    const cy = grown ? -72 : -58;
    circ(ctx, -r * 0.62, cy + 12, r * 0.72); fillStroke(ctx, '#2c7a3c', ink, 3);
    circ(ctx, r * 0.62, cy + 12, r * 0.72); fillStroke(ctx, '#35924a', ink, 3);
    circ(ctx, 0, cy - 8, r * 0.85); fillStroke(ctx, '#3ec85e', ink, 3);
    if (grown) for (const [fx, fy] of [[-18, -66], [10, -84], [22, -58], [-4, -52]]) {
      circ(ctx, fx, fy, 5.5); fillStroke(ctx, '#e83e4d', ink, 2);
    }
  },
  window(ctx, d, later, c, c2, pal, ink) {
    rr(ctx, -32, -92, 64, 92, 6); fillStroke(ctx, pal.furn, ink, 3);
    const opened = later && d.trick === 'opened';
    const lit = later && d.trick === 'lit';
    if (opened) {
      rr(ctx, -26, -86, 52, 86, 4); fillStroke(ctx, '#1c2438', ink, 2);
      poly(ctx, [[-26, -86], [8, -78], [8, -8], [-26, 0]]); fillStroke(ctx, 'rgba(160,210,235,0.9)', ink, 3);
      circ(ctx, 14, -60, 8); fillStroke(ctx, pal.cream, ink, 2);
    } else {
      rr(ctx, -26, -86, 52, 86, 4); fillStroke(ctx, lit ? '#ffe98a' : '#a8d8f0', ink, 2.5);
      thickLine(ctx, 0, -86, 0, 0, pal.furn, 6);
      thickLine(ctx, -26, -44, 26, -44, pal.furn, 6);
      poly(ctx, [[-26, -86], [-8, -86], [-14, -44], [-26, -44]]); fillStroke(ctx, c, ink, 2);
      poly(ctx, [[26, -86], [8, -86], [14, -44], [26, -44]]); fillStroke(ctx, c, ink, 2);
    }
  },
  beehive(ctx, d, later, c, c2, pal, ink) {
    const opened = later && d.trick === 'opened';
    const filled = later && d.trick === 'filled';
    poly(ctx, [[-24, 0], [-18, -12], [18, -12], [24, 0]]); fillStroke(ctx, pal.furn, ink, 2.5);
    const boxes = ['#f5d98a', '#f0c96a', '#eab84e'];
    for (let i = 0; i < 3; i++) {
      const by = -12 - (i + 1) * 20;
      if (opened && i === 2) {
        ctx.save(); ctx.translate(-28, by + 20); ctx.rotate(-0.55);
        rr(ctx, 0, -20, 56, 20, 3); fillStroke(ctx, boxes[i], ink, 3);
        ctx.restore();
        rr(ctx, -24, by + 8, 48, 12, 3); fillStroke(ctx, '#f0a13c', ink, 2.5);
      } else {
        rr(ctx, -28, by, 56, 20, 3); fillStroke(ctx, boxes[i], ink, 3);
      }
    }
    poly(ctx, [[-34, -72], [34, -72], [22, -88], [-22, -88]]); fillStroke(ctx, c2, ink, 3);
    rr(ctx, -12, -24, 24, 7, 3); fillStroke(ctx, ink, ink, 1.5);
    if (filled) {
      ell(ctx, 0, -8, 26, 7); fillStroke(ctx, '#f0a13c', ink, 2.5);
      ell(ctx, 18, -34, 5, 16); ctx.fillStyle = '#f0a13c'; ctx.fill();
    }
    for (const [bx, by] of [[-40, -56], [40, -66], [36, -40]]) {
      ell(ctx, bx, by, 6, 4.5); fillStroke(ctx, '#ffd23f', ink, 1.5);
      ell(ctx, bx, by - 6, 5, 3); ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.fill();
    }
  },
  telescope(ctx, d, later, c, c2, pal, ink) {
    thickLine(ctx, 0, -34, -26, 0, ink, 6);
    thickLine(ctx, 0, -34, 26, 0, ink, 6);
    thickLine(ctx, 0, -34, 0, 0, ink, 5);
    ctx.save(); ctx.translate(0, -44); ctx.rotate(-0.62);
    rr(ctx, -42, -11, 84, 22, 9); fillStroke(ctx, c, ink, 3);
    rr(ctx, 30, -13, 16, 26, 5); fillStroke(ctx, c2, ink, 2.5);
    rr(ctx, -52, -7, 12, 14, 4); fillStroke(ctx, ink, ink, 2);
    thickLine(ctx, -30, -6, 24, -6, 'rgba(255,255,255,0.55)', 5);
    ctx.restore();
    circ(ctx, 0, -38, 8); fillStroke(ctx, pal.furn, ink, 2.5);
  },
  globe(ctx, d, later, c, c2, pal, ink) {
    poly(ctx, [[-20, 0], [20, 0], [12, -10], [-12, -10]]); fillStroke(ctx, pal.furn, ink, 2.5);
    thickLine(ctx, 0, -10, 0, -18, ink, 6);
    circ(ctx, 0, -50, 32); fillStroke(ctx, '#2e86e8', ink, 3);
    ell(ctx, -12, -62, 13, 9, 0.4); fillStroke(ctx, '#3ec85e', ink, 2);
    ell(ctx, 14, -44, 11, 14, -0.3); fillStroke(ctx, '#7ac74f', ink, 2);
    ell(ctx, -6, -32, 9, 6, 0.2); fillStroke(ctx, '#3ec85e', ink, 2);
    ctx.beginPath(); ctx.arc(0, -50, 36, -0.4, Math.PI + 0.4);
    ctx.strokeStyle = '#c9a44a'; ctx.lineWidth = 4; ctx.stroke();
  },
};
