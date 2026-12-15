// painterly-depth-planes-one-light.js — painted 2.5D depth, never projected. Three depth
// planes (architecture, hero+furniture, floor+foreground crops), one
// light source per place, and a warm NOW -> +10 MIN grade over identical
// geometry. Any camera or parallax offset between panels would
// manufacture phantom differences, so depth here is paint, not math.
import { PANEL_W, PANEL_H } from './anchor-zones-forge-576-scenes.js';

function hexRgb(hex) {
  if (hex.startsWith('rgb')) return hex.match(/\d+/g).slice(0, 3).map(Number);
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function mixHex(a, b, t) {
  const A = hexRgb(a), B = hexRgb(b);
  const c = A.map((v, i) => Math.round(v + (B[i] - v) * t));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
}
// The +10 MIN palette: every dressing colour warmed toward amber by the
// same small step (RGB distance stays under the pixel-proof threshold,
// so the grade reads as time passing, never as a nameable difference).
export function warmGradeTenMinutesLater(pal) {
  const out = {};
  for (const [k, v] of Object.entries(pal)) out[k] = mixHex(v, '#ff9a3c', 0.1);
  out.ink = pal.ink;
  return out;
}

function rect(ctx, x, y, w, h, fill) { ctx.fillStyle = fill; ctx.fillRect(x, y, w, h); }
function circ(ctx, x, y, r, fill) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = fill; ctx.fill(); }
function ell(ctx, x, y, rx, ry, fill, rot = 0) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); ctx.fillStyle = fill; ctx.fill();
}
function poly(ctx, pts, fill) {
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
}
function line(ctx, x1, y1, x2, y2, colour, w) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
  ctx.strokeStyle = colour; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.stroke();
}
function arch(ctx, x, y, w, h, fill) {
  ctx.beginPath();
  ctx.moveTo(x, y + h); ctx.lineTo(x, y + w / 2);
  ctx.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0);
  ctx.lineTo(x + w, y + h); ctx.closePath();
  ctx.fillStyle = fill; ctx.fill();
}

// ---- depth plane 1: architecture -------------------------------------
function paintArchitecture(ctx, place, pal) {
  const bands = [pal.sky, pal.sky2, pal.wall2, pal.wall, pal.wall2, pal.wall];
  for (let i = 0; i < 6; i++) rect(ctx, 0, i * 74, PANEL_W, 74, bands[i]);
  // vertical paneling stripes break every band into flat regions
  ctx.save(); ctx.globalAlpha = 0.16; ctx.fillStyle = pal.arch;
  for (let x = 24; x < PANEL_W; x += 58) ctx.fillRect(x, 0, 17, 432);
  ctx.restore();
  const A = pal.arch, A2 = pal.wall2;
  switch (place.arch) {
    case 'arches': {
      for (const wx of [52, 238, 424]) {
        arch(ctx, wx, 36, 124, 330, A);
        arch(ctx, wx + 12, 50, 100, 302, mixHex(pal.sky2, pal.accent, 0.25));
        line(ctx, wx + 62, 56, wx + 62, 352, A, 7);
        line(ctx, wx + 14, 176, wx + 110, 176, A, 6);
        line(ctx, wx + 14, 262, wx + 110, 262, A, 6);
      }
      rect(ctx, 0, 366, PANEL_W, 12, A);
      for (let x = 18; x < PANEL_W; x += 42) rect(ctx, x, 378, 7, 42, A);
      break;
    }
    case 'ridges': {
      circ(ctx, 492, 84, 40, '#fff3c2'); circ(ctx, 492, 84, 56, 'rgba(255,243,194,0.35)');
      poly(ctx, [[0, 300], [130, 150], [250, 270], [370, 130], [500, 260], [600, 180], [600, 432], [0, 432]], mixHex(A, pal.sky, 0.35));
      poly(ctx, [[0, 360], [160, 230], [300, 340], [440, 220], [600, 330], [600, 432], [0, 432]], A);
      for (const [px, py] of [[130, 150], [370, 130]]) poly(ctx, [[px - 26, py + 34], [px, py], [px + 26, py + 34], [px + 8, py + 26], [px, py + 36], [px - 10, py + 24]], '#ffffff');
      break;
    }
    case 'orchard': {
      circ(ctx, 92, 78, 38, '#fff3c2');
      for (let i = 0; i < 6; i++) {
        const tx = 30 + i * 104;
        rect(ctx, tx + 22, 250, 12, 150, '#6e4a2a');
        circ(ctx, tx + 28, 216, 56, mixHex(A, pal.sky, 0.2));
        circ(ctx, tx - 6, 248, 38, A); circ(ctx, tx + 62, 248, 38, A);
      }
      rect(ctx, 0, 392, PANEL_W, 9, '#8a6844'); rect(ctx, 0, 420, PANEL_W, 9, '#8a6844');
      for (let x = 12; x < PANEL_W; x += 56) rect(ctx, x, 378, 9, 62, '#9a7448');
      break;
    }
    case 'tent': {
      for (let i = 0; i < 8; i++) {
        poly(ctx, [[i * 78 - 20, 432], [i * 78 + 18, 60], [i * 78 + 56, 60], [i * 78 + 58, 432]],
          i % 2 ? mixHex(A, pal.cream, 0.55) : mixHex(A, pal.cream, 0.15));
      }
      poly(ctx, [[0, 64], [300, 8], [600, 64], [600, 92], [300, 40], [0, 92]], A);
      circ(ctx, 300, 26, 13, pal.accent);
      break;
    }
    case 'tunnel': {
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.arc(300, 470, 330 - i * 62, Math.PI, 0);
        ctx.strokeStyle = i % 2 ? A2 : A; ctx.lineWidth = 34; ctx.stroke();
      }
      for (const [bx, by, br] of [[90, 120, 7], [150, 210, 5], [470, 150, 6], [520, 260, 5], [250, 90, 4], [390, 110, 5]]) {
        circ(ctx, bx, by, br, 'rgba(220,245,255,0.5)');
      }
      break;
    }
    case 'parlor': {
      for (let y = 0; y < 432; y += 54) rect(ctx, 0, y, PANEL_W, 5, 'rgba(255,255,255,0.45)');
      arch(ctx, 196, 30, 208, 210, A);
      arch(ctx, 212, 46, 176, 178, mixHex(pal.cream, pal.accent, 0.18));
      for (let i = 0; i < 5; i++) circ(ctx, 232 + i * 34, 44, 19, pal.accent2);
      for (const px of [92, 300, 508]) {
        line(ctx, px, 0, px, 58, pal.ink, 4);
        poly(ctx, [[px - 26, 88], [px + 26, 88], [px + 13, 56], [px - 13, 56]], pal.accent);
      }
      break;
    }
    case 'shelter': {
      arch(ctx, 404, 34, 150, 230, A);
      arch(ctx, 418, 48, 122, 202, mixHex(pal.sky2, pal.accent, 0.2));
      line(ctx, 479, 52, 479, 250, A, 7);
      poly(ctx, [[418, 48], [452, 48], [442, 190], [418, 190]], pal.accent2);
      poly(ctx, [[540, 48], [506, 48], [516, 190], [540, 190]], pal.accent2);
      rect(ctx, 36, 196, 300, 12, pal.furn);
      for (let i = 0; i < 7; i++) rect(ctx, 52 + i * 40, 150 - (i % 3) * 9, 24, 46 + (i % 3) * 9,
        [pal.accent, pal.accent2, pal.hero][i % 3]);
      for (const [px, py] of [[120, 300], [250, 340], [90, 380]]) {
        ell(ctx, px, py, 17, 13, 'rgba(160,110,70,0.35)');
        for (let i = -1; i <= 1; i++) circ(ctx, px + i * 15, py - 17, 6, 'rgba(160,110,70,0.35)');
      }
      break;
    }
    case 'glasshouse': {
      for (let i = 0; i < 4; i++) {
        ctx.beginPath(); ctx.arc(300, 452, 350 - i * 66, Math.PI, 0);
        ctx.strokeStyle = mixHex(A, pal.cream, 0.3); ctx.lineWidth = 9; ctx.stroke();
      }
      for (let i = 0; i < 7; i++) {
        const a = Math.PI + i * Math.PI / 6;
        line(ctx, 300 + Math.cos(a) * 120, 452 + Math.sin(a) * 120,
          300 + Math.cos(a) * 348, 452 + Math.sin(a) * 348, mixHex(A, pal.cream, 0.3), 6);
      }
      for (let i = 0; i < 8; i++) {
        const tx = 16 + i * 76;
        circ(ctx, tx + 30, 386, 44, mixHex(A, pal.sky, 0.25));
        circ(ctx, tx + 4, 410, 30, A);
      }
      break;
    }
    case 'tramwin': {
      for (let i = 0; i < 3; i++) {
        const wx = 36 + i * 196;
        rect(ctx, wx, 44, 164, 196, A);
        rect(ctx, wx + 10, 54, 144, 176, mixHex(pal.sky, pal.cream, 0.3));
        poly(ctx, [[wx + 10, 230], [wx + 10, 150], [wx + 58, 118], [wx + 96, 150], [wx + 96, 230]], mixHex(A, pal.sky, 0.45));
        poly(ctx, [[wx + 96, 230], [wx + 96, 132], [wx + 128, 106], [wx + 154, 132], [wx + 154, 230]], mixHex(A, pal.sky, 0.3));
        circ(ctx, wx + 128, 92, 15, pal.accent);
      }
      rect(ctx, 0, 262, PANEL_W, 10, pal.furn);
      for (let x = 60; x < PANEL_W; x += 92) {
        line(ctx, x, 272, x, 302, pal.ink, 4);
        ctx.beginPath(); ctx.arc(x, 316, 13, 0, Math.PI * 2);
        ctx.strokeStyle = pal.accent; ctx.lineWidth = 6; ctx.stroke();
      }
      break;
    }
    case 'dome': {
      for (let i = 0; i < 4; i++) {
        ctx.beginPath(); ctx.arc(300, 480, 360 - i * 64, Math.PI, 0);
        ctx.strokeStyle = i % 2 ? A2 : A; ctx.lineWidth = 26; ctx.stroke();
      }
      poly(ctx, [[392, 0], [470, 0], [392, 300], [330, 300]], '#0e1638');
      for (const [sx, sy] of [[410, 60], [438, 130], [398, 190], [428, 240], [120, 90], [210, 60], [90, 200], [520, 110]]) {
        circ(ctx, sx, sy, 3.5, '#fdf6dc');
      }
      circ(ctx, 436, 84, 17, '#fdf6dc'); circ(ctx, 428, 78, 15, '#0e1638');
      break;
    }
    case 'bakery': {
      arch(ctx, 30, 36, 196, 260, A);
      arch(ctx, 44, 50, 168, 232, mixHex(pal.sky2, pal.accent, 0.22));
      for (let i = 0; i < 6; i++) circ(ctx, 58 + i * 30, 46, 17, pal.accent);
      for (let r = 0; r < 3; r++) {
        rect(ctx, 404, 118 + r * 92, 176, 11, pal.furn);
        for (let i = 0; i < 3; i++) {
          ell(ctx, 438 + i * 56, 104 + r * 92, 24, 15, mixHex(pal.hero, pal.cream, 0.25));
          line(ctx, 424 + i * 56, 98 + r * 92, 452 + i * 56, 98 + r * 92, pal.hero2, 4);
        }
      }
      break;
    }
    case 'rooftops': {
      circ(ctx, 96, 80, 36, '#fff3c2');
      poly(ctx, [[0, 432], [0, 300], [90, 252], [180, 300], [180, 432]], mixHex(A, pal.sky, 0.3));
      poly(ctx, [[420, 432], [420, 286], [510, 238], [600, 286], [600, 432]], mixHex(A, pal.sky, 0.3));
      poly(ctx, [[150, 432], [150, 340], [240, 300], [330, 340], [330, 432]], mixHex(A, pal.sky, 0.45));
      for (const [wx, wy] of [[52, 330], [116, 356], [466, 322], [532, 350], [212, 366]]) {
        rect(ctx, wx, wy, 26, 36, mixHex(pal.cream, pal.accent, 0.15));
      }
      break;
    }
    default: break;
  }
}

// ---- depth plane 2: hero silhouettes ---------------------------------
const HERO_PAINTERS = {
  skeleton(ctx, pal) {
    // plinth first: the skeleton stands on it, props anchor in front
    poly(ctx, [[52, 432], [548, 432], [528, 392], [72, 392]], pal.furn);
    rect(ctx, 72, 392, 456, 10, mixHex(pal.furn, pal.cream, 0.25));
    rr2(ctx, 262, 406, 76, 18, 4, pal.accent);
    const bone = pal.hero, shade = pal.hero2;
    // tail -> spine thick tapered band, tail low-left, skull high-right
    ctx.beginPath();
    ctx.moveTo(66, 356);
    ctx.quadraticCurveTo(240, 250, 428, 168);
    ctx.lineTo(442, 192);
    ctx.quadraticCurveTo(260, 282, 88, 376);
    ctx.closePath(); ctx.fillStyle = bone; ctx.fill();
    ctx.strokeStyle = pal.ink; ctx.lineWidth = 3; ctx.stroke();
    for (let i = 0; i < 5; i++) { // rib arcs hanging below the spine
      const rx = 186 + i * 54, ry = 286 - i * 26;
      ctx.beginPath(); ctx.arc(rx, ry, 86 - i * 6, 0.15, Math.PI - 0.35);
      ctx.strokeStyle = shade; ctx.lineWidth = 17; ctx.stroke();
      ctx.beginPath(); ctx.arc(rx, ry, 86 - i * 6, 0.15, Math.PI - 0.35);
      ctx.strokeStyle = bone; ctx.lineWidth = 11; ctx.stroke();
    }
    for (let i = 0; i < 6; i++) { // vertebrae bumps
      const t = i / 5;
      circ(ctx, 110 + t * 320, 344 - t * 164, 10 - t * 2, shade);
    }
    // legs to plinth
    line(ctx, 238, 330, 222, 392, bone, 17); line(ctx, 222, 392, 248, 392, bone, 11);
    line(ctx, 368, 262, 392, 392, bone, 17); line(ctx, 392, 392, 420, 392, bone, 11);
    line(ctx, 150, 352, 128, 392, shade, 12);
    // skull with eye socket + jaw
    ell(ctx, 478, 158, 56, 40, bone, -0.25);
    poly(ctx, [[500, 128], [566, 152], [558, 182], [498, 182]], bone);
    poly(ctx, [[496, 196], [552, 190], [546, 212], [492, 212]], shade);
    circ(ctx, 478, 148, 14, pal.ink);
    circ(ctx, 536, 158, 7, pal.ink);
    for (let i = 0; i < 5; i++) poly(ctx, [[508 + i * 11, 184], [516 + i * 11, 184], [512 + i * 11, 198]], pal.cream);
    ctx.beginPath(); ctx.arc(470, 140, 48, Math.PI * 1.05, Math.PI * 1.6);
    ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 5; ctx.stroke();
  },
  cablecar(ctx, pal) {
    line(ctx, -10, 96, 610, 300, pal.ink, 6);
    line(ctx, -10, 128, 610, 332, 'rgba(23,58,74,0.5)', 4);
    rect(ctx, 36, 300, 16, 132, pal.furn); rect(ctx, 548, 300, 16, 132, pal.furn);
    poly(ctx, [[0, 316], [600, 316], [600, 348], [0, 348]], pal.furn);
    for (let x = 20; x < 600; x += 46) rect(ctx, x, 348, 8, 84, mixHex(pal.furn, pal.ink, 0.25));
    // cabin hanging from the cable, passengers inside
    line(ctx, 300, 196, 300, 238, pal.ink, 9);
    rr2(ctx, 196, 238, 208, 128, 16, pal.hero);
    rr2(ctx, 196, 238, 208, 26, 12, pal.hero2);
    for (let i = 0; i < 3; i++) {
      rr2(ctx, 216 + i * 62, 276, 48, 56, 7, mixHex(pal.sky2, pal.cream, 0.4));
      circ(ctx, 240 + i * 62, 306, 13, pal.ink);
      ell(ctx, 240 + i * 62, 332, 16, 12, pal.ink);
    }
    rect(ctx, 196, 340, 208, 10, pal.cream);
  },
  hives(ctx, pal) {
    const stacks = [[120, 3], [252, 4], [392, 3]];
    for (const [hx, n] of stacks) {
      rect(ctx, hx - 8, 404, 116, 14, pal.furn);
      line(ctx, hx + 6, 418, hx + 6, 432, pal.furn, 9);
      line(ctx, hx + 94, 418, hx + 94, 432, pal.furn, 9);
      for (let i = 0; i < n; i++) {
        const by = 404 - (i + 1) * 52;
        rr2(ctx, hx, by, 100, 52, 6, [pal.hero, pal.cream, pal.accent2][i % 3]);
        rect(ctx, hx + 34, by + 34, 32, 9, pal.ink);
        line(ctx, hx + 8, by + 14, hx + 92, by + 14, 'rgba(44,68,32,0.35)', 5);
      }
      poly(ctx, [[hx - 12, 404 - n * 52], [hx + 112, 404 - n * 52], [hx + 88, 404 - n * 52 - 30], [hx + 12, 404 - n * 52 - 30]], pal.hero2);
    }
    // beekeeper hat + veil on a post
    line(ctx, 532, 432, 532, 300, pal.furn, 10);
    ell(ctx, 532, 292, 52, 15, pal.cream);
    poly(ctx, [[502, 292], [562, 292], [548, 252], [516, 252]], pal.cream);
    poly(ctx, [[500, 296], [564, 296], [556, 356], [508, 356]], 'rgba(255,251,232,0.55)');
  },
  ferris(ctx, pal) {
    const cx = 300, cy = 252, r = 178;
    line(ctx, cx, cy, cx - 120, 432, pal.hero2, 15);
    line(ctx, cx, cy, cx + 120, 432, pal.hero2, 15);
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = pal.hero; ctx.lineWidth = 15; ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, r - 34, 0, Math.PI * 2);
    ctx.strokeStyle = mixHex(pal.hero, pal.sky, 0.35); ctx.lineWidth = 8; ctx.stroke();
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4 + 0.2;
      line(ctx, cx, cy, cx + Math.cos(a) * r, cy + Math.sin(a) * r, pal.hero, 10);
      const gx = cx + Math.cos(a) * r, gy = cy + Math.sin(a) * r;
      line(ctx, gx, gy, gx, gy + 16, pal.hero2, 6);
      rr2(ctx, gx - 27, gy + 16, 54, 42, 9, [pal.accent, pal.accent2, '#f0a13c', '#2e86e8'][i % 4]);
      poly(ctx, [[gx - 30, gy + 18], [gx + 30, gy + 18], [gx, gy + 2]], pal.hero2);
      rect(ctx, gx - 19, gy + 26, 15, 20, 'rgba(255,255,255,0.75)');
      rect(ctx, gx + 4, gy + 26, 15, 20, 'rgba(255,255,255,0.75)');
    }
    circ(ctx, cx, cy, 24, pal.accent); circ(ctx, cx, cy, 11, pal.cream);
  },
  whale(ctx, pal) {
    // hazed whale in the water behind the glass
    ell(ctx, 330, 208, 196, 74, mixHex(pal.hero, pal.sky, 0.3), -0.08);
    poly(ctx, [[150, 196], [66, 138], [78, 216], [60, 268], [152, 240]], mixHex(pal.hero, pal.sky, 0.3));
    ell(ctx, 330, 238, 170, 44, mixHex(pal.cream, pal.sky, 0.35), -0.06);
    for (let i = 0; i < 4; i++) {
      ctx.beginPath(); ctx.arc(400 + i * 26, 226, 30, 0.3, 2.4);
      ctx.strokeStyle = mixHex(pal.hero2, pal.sky, 0.3); ctx.lineWidth = 5; ctx.stroke();
    }
    circ(ctx, 468, 192, 8, pal.ink);
    poly(ctx, [[300, 268], [356, 330], [392, 268]], pal.hero2);
    // rock formations + bench
    poly(ctx, [[0, 432], [0, 330], [70, 288], [128, 344], [140, 432]], pal.furn);
    poly(ctx, [[600, 432], [600, 318], [524, 282], [468, 348], [462, 432]], pal.furn);
    for (const [cx2, cy2] of [[52, 352], [548, 340], [96, 392], [508, 396]]) {
      circ(ctx, cx2, cy2, 17, pal.accent); circ(ctx, cx2 + 20, cy2 + 12, 12, '#e83e8c');
    }
    rect(ctx, 206, 398, 188, 14, pal.furn);
    rect(ctx, 222, 412, 12, 20, pal.furn); rect(ctx, 366, 412, 12, 20, pal.furn);
  },
  sundaesign(ctx, pal) {
    // counter with glass case + giant sundae sign
    poly(ctx, [[58, 432], [542, 432], [522, 336], [78, 336]], pal.furn);
    rect(ctx, 58, 322, 484, 16, mixHex(pal.furn, pal.cream, 0.3));
    rr2(ctx, 96, 248, 408, 76, 10, 'rgba(220,242,248,0.75)');
    for (let i = 0; i < 4; i++) {
      const sx = 150 + i * 100;
      poly(ctx, [[sx - 26, 292], [sx + 26, 292], [sx + 12, 318], [sx - 12, 318]], 'rgba(255,255,255,0.8)');
      circ(ctx, sx - 13, 282, 15, [pal.accent, pal.accent2, '#f0a13c', '#7b4de8'][i]);
      circ(ctx, sx + 13, 282, 15, [pal.accent2, '#ffd23f', pal.accent, '#2ec4b6'][i]);
      circ(ctx, sx, 264, 13, pal.cream);
    }
    // hero sign above the case
    ell(ctx, 300, 196, 74, 52, pal.hero);
    circ(ctx, 258, 158, 34, pal.accent); circ(ctx, 342, 158, 34, pal.accent2);
    circ(ctx, 300, 126, 36, pal.cream);
    circ(ctx, 300, 84, 13, '#d92b3a');
    line(ctx, 300, 84, 314, 62, '#2c7a3c', 6);
    line(ctx, 348, 140, 392, 84, '#d9a45e', 13);
    for (const sx of [120, 480]) { // stools
      ell(ctx, sx, 392, 40, 13, pal.accent);
      line(ctx, sx, 398, sx, 432, pal.ink, 9);
    }
  },
  cattree(ctx, pal) {
    // sofa right
    rr2(ctx, 392, 300, 196, 96, 22, pal.hero);
    rr2(ctx, 380, 336, 44, 96, 18, pal.hero2);
    rr2(ctx, 556, 336, 44, 96, 18, pal.hero2);
    rr2(ctx, 424, 356, 132, 44, 14, mixHex(pal.hero, pal.cream, 0.25));
    // cat tree centre-left: post, three platforms, hidey box
    rect(ctx, 196, 150, 30, 282, '#c9a878');
    for (let y = 170; y < 420; y += 26) line(ctx, 196, y, 226, y + 10, '#a8855a', 5);
    ell(ctx, 211, 150, 86, 20, pal.accent);
    ell(ctx, 150, 258, 70, 17, pal.accent2);
    ell(ctx, 272, 330, 74, 17, pal.accent);
    rr2(ctx, 128, 356, 120, 76, 12, '#b08858');
    arch(ctx, 162, 380, 52, 52, pal.ink);
    line(ctx, 262, 168, 262, 206, pal.ink, 4);
    circ(ctx, 262, 216, 13, '#e83e6b');
    ell(ctx, 300, 448, 190, 26, mixHex(pal.accent, pal.cream, 0.45));
    ell(ctx, 300, 448, 140, 17, mixHex(pal.accent2, pal.cream, 0.4));
  },
  glasstree(ctx, pal) {
    // potting bench + pots row
    rect(ctx, 66, 352, 330, 16, pal.furn);
    rect(ctx, 84, 368, 14, 64, pal.furn); rect(ctx, 364, 368, 14, 64, pal.furn);
    rect(ctx, 66, 404, 330, 11, mixHex(pal.furn, pal.ink, 0.2));
    for (let i = 0; i < 4; i++) {
      const px = 104 + i * 78;
      poly(ctx, [[px - 24, 316], [px + 24, 316], [px + 17, 352], [px - 17, 352]], '#b45a3a');
      circ(ctx, px, 292, 27, i % 2 ? pal.hero : pal.hero2);
      circ(ctx, px - 20, 306, 18, pal.hero2); circ(ctx, px + 20, 306, 18, pal.hero);
    }
    // tall tree in a tub, hero right
    poly(ctx, [[452, 364], [560, 364], [544, 432], [468, 432]], '#a85f3a');
    rect(ctx, 444, 348, 124, 18, '#c96a44');
    poly(ctx, [[498, 352], [514, 352], [510, 240], [502, 240]], '#6e4a2a');
    circ(ctx, 506, 168, 86, pal.hero);
    circ(ctx, 438, 216, 56, pal.hero2); circ(ctx, 574, 216, 56, pal.hero2);
    circ(ctx, 506, 108, 58, mixHex(pal.hero, pal.cream, 0.18));
    for (const [fx, fy] of [[466, 150], [540, 190], [500, 226], [556, 128]]) circ(ctx, fx, fy, 10, pal.accent);
    // watering can on the bench
    ell(ctx, 420, 330, 26, 20, pal.accent2);
    poly(ctx, [[398, 322], [368, 300], [362, 312], [396, 338]], pal.accent2);
  },
  tramcab(ctx, pal) {
    // bench seats + poles + driver cab arch far centre
    arch(ctx, 232, 120, 136, 300, mixHex(pal.hero, pal.ink, 0.25));
    arch(ctx, 248, 136, 104, 268, mixHex(pal.sky, pal.cream, 0.35));
    circ(ctx, 300, 250, 30, pal.ink);
    ell(ctx, 300, 306, 42, 34, pal.ink);
    for (const sx of [40, 428]) {
      rr2(ctx, sx, 300, 132, 54, 12, pal.hero);
      rr2(ctx, sx, 346, 132, 30, 9, pal.hero2);
      rect(ctx, sx + 8, 376, 12, 56, pal.furn); rect(ctx, sx + 112, 376, 12, 56, pal.furn);
      line(ctx, sx + 66, 300, sx + 66, 376, mixHex(pal.hero, pal.ink, 0.3), 6);
    }
    for (const px of [196, 404]) {
      rect(ctx, px, 60, 11, 372, '#c9a44a');
      circ(ctx, px + 5, 66, 10, '#c9a44a');
    }
    rect(ctx, 0, 432, PANEL_W, 8, pal.furn);
  },
  telescope(ctx, pal) {
    // chart table + ladder + the great scope diagonal
    rect(ctx, 52, 356, 210, 15, pal.furn);
    rect(ctx, 68, 371, 13, 61, pal.furn); rect(ctx, 233, 371, 13, 61, pal.furn);
    poly(ctx, [[76, 356], [150, 330], [226, 356]], pal.cream);
    for (const [sx, sy] of [[110, 348], [150, 340], [188, 350]]) circ(ctx, sx, sy, 4, pal.accent2);
    line(ctx, 500, 432, 452, 150, pal.furn, 11);
    line(ctx, 556, 432, 508, 150, pal.furn, 11);
    for (let i = 0; i < 5; i++) line(ctx, 492 - i * 9, 386 - i * 52, 548 - i * 9, 386 - i * 52, pal.furn, 8);
    line(ctx, 300, 330, 226, 432, pal.ink, 13);
    line(ctx, 300, 330, 374, 432, pal.ink, 13);
    line(ctx, 300, 330, 300, 432, pal.ink, 10);
    ctx.save(); ctx.translate(300, 282); ctx.rotate(-0.58);
    rr2(ctx, -168, -30, 336, 60, 26, pal.hero);
    rr2(ctx, 118, -37, 58, 74, 14, pal.hero2);
    rr2(ctx, -198, -19, 34, 38, 10, pal.ink);
    rect(ctx, -120, -30, 20, 60, pal.hero2); rect(ctx, 40, -30, 20, 60, pal.hero2);
    line(ctx, -150, -16, 150, -16, 'rgba(255,255,255,0.6)', 9);
    ctx.restore();
    circ(ctx, 300, 330, 21, pal.furn); circ(ctx, 300, 330, 10, pal.accent);
  },
  oven(ctx, pal) {
    // brick oven hero centre-right, glow disc fixed dressing both panels
    poly(ctx, [[286, 432], [286, 220], [330, 150], [470, 150], [514, 220], [514, 432]], pal.hero);
    for (let y = 196; y < 432; y += 42) line(ctx, 292, y, 508, y, pal.hero2, 6);
    for (let x = 330; x < 500; x += 56) line(ctx, x, 160, x, 432, 'rgba(143,66,40,0.5)', 5);
    rect(ctx, 452, 66, 42, 96, pal.hero2);
    ell(ctx, 473, 52, 26, 15, 'rgba(255,255,255,0.65)');
    ell(ctx, 486, 30, 19, 12, 'rgba(255,255,255,0.5)');
    arch(ctx, 336, 252, 128, 150, pal.ink);
    arch(ctx, 350, 268, 100, 120, '#5a2a1a');
    ell(ctx, 400, 372, 44, 26, '#f0762e');
    ell(ctx, 400, 380, 30, 17, '#ffd76a');
    rect(ctx, 316, 402, 168, 14, pal.furn);
    // counter with cake dome left
    poly(ctx, [[36, 432], [252, 432], [238, 344], [50, 344]], pal.furn);
    rect(ctx, 36, 330, 216, 15, mixHex(pal.furn, pal.cream, 0.3));
    ctx.beginPath(); ctx.arc(144, 330, 62, Math.PI, 0);
    ctx.fillStyle = 'rgba(220,242,248,0.7)'; ctx.fill();
    ctx.strokeStyle = pal.ink; ctx.lineWidth = 3; ctx.stroke();
    rr2(ctx, 102, 292, 84, 38, 8, pal.accent);
    rr2(ctx, 96, 282, 96, 14, 6, pal.cream);
    circ(ctx, 144, 272, 10, '#d92b3a');
  },
  clocktower(ctx, pal) {
    // tower hero centre; big face is static dressing with NO hands —
    // hands live only on the counted clock prop
    poly(ctx, [[238, 432], [254, 150], [346, 150], [362, 432]], pal.hero);
    for (let y = 210; y < 432; y += 46) line(ctx, 246, y, 354, y, pal.hero2, 5);
    poly(ctx, [[232, 156], [368, 156], [300, 62]], pal.accent);
    circ(ctx, 300, 52, 11, pal.accent2);
    line(ctx, 300, 62, 300, 40, pal.ink, 5);
    circ(ctx, 300, 206, 44, pal.cream);
    ctx.beginPath(); ctx.arc(300, 206, 44, 0, Math.PI * 2);
    ctx.strokeStyle = pal.ink; ctx.lineWidth = 6; ctx.stroke();
    for (let i = 0; i < 12; i++) {
      const a = i * Math.PI / 6;
      line(ctx, 300 + Math.sin(a) * 34, 206 - Math.cos(a) * 34,
        300 + Math.sin(a) * 40, 206 - Math.cos(a) * 40, pal.ink, 4);
    }
    arch(ctx, 272, 344, 56, 88, pal.furn);
    arch(ctx, 282, 282, 36, 48, mixHex(pal.sky, pal.cream, 0.3));
    // cafe awning + tables lower MG
    for (let i = 0; i < 6; i++) {
      poly(ctx, [[28 + i * 34, 330], [62 + i * 34, 330], [56 + i * 34, 362], [34 + i * 34, 362]],
        i % 2 ? pal.cream : pal.furn);
    }
    for (const tx of [86, 486]) {
      ell(ctx, tx, 392, 46, 12, pal.cream);
      line(ctx, tx, 398, tx, 432, pal.ink, 8);
    }
    poly(ctx, [[404, 330], [572, 330], [560, 362], [416, 362]], pal.furn);
  },
};
function rr2(ctx, x, y, w, h, r, fill) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
}

export const PLACE_PAINTERS = {
  paintDinosaurMuseum: HERO_PAINTERS.skeleton,
  paintCableCarNoon: HERO_PAINTERS.cablecar,
  paintBeekeeperApiary: HERO_PAINTERS.hives,
  paintDaytimeCircus: HERO_PAINTERS.ferris,
  paintAquariumTunnel: HERO_PAINTERS.whale,
  paintIceCreamParlor: HERO_PAINTERS.sundaesign,
  paintCatShelter: HERO_PAINTERS.cattree,
  paintGreenhouse: HERO_PAINTERS.glasstree,
  paintTramInterior: HERO_PAINTERS.tramcab,
  paintObservatory: HERO_PAINTERS.telescope,
  paintBakeryDawn: HERO_PAINTERS.oven,
  paintClocktowerSquare: HERO_PAINTERS.clocktower,
};

// ---- depth plane 3: floor bands + foreground crops --------------------
function paintFloorAndCrops(ctx, place, pal) {
  const bands = [pal.floor, pal.floor2, pal.floor, pal.floor2];
  const heights = [34, 40, 44, 46];
  let y = 426;
  for (let i = 0; i < 4; i++) { rect(ctx, 0, y, PANEL_W, heights[i], bands[i]); y += heights[i]; }
  ctx.save(); ctx.globalAlpha = 0.28; ctx.strokeStyle = pal.ink; ctx.lineWidth = 3;
  for (let x = -120; x < PANEL_W + 120; x += 92) {
    ctx.beginPath(); ctx.moveTo(x, 426); ctx.lineTo(x - 46, PANEL_H); ctx.stroke();
  }
  ctx.restore();
  // two foreground crops, largest scale, darkest value, edge-cropped
  const dark = mixHex(pal.arch, pal.ink, 0.45);
  if (place.hero === 'skeleton' || place.hero === 'glasstree' || place.hero === 'cattree') {
    for (let i = 0; i < 6; i++) {
      const a = -Math.PI / 2 + (i - 2.5) * 0.38;
      ctx.beginPath(); ctx.moveTo(-6, 596);
      ctx.quadraticCurveTo(Math.cos(a) * 70, 596 + Math.sin(a) * 90, Math.cos(a) * 128, 596 + Math.sin(a) * 150 + 26);
      ctx.strokeStyle = dark; ctx.lineWidth = 15; ctx.lineCap = 'round'; ctx.stroke();
    }
  } else {
    poly(ctx, [[-8, 590], [-8, 486], [66, 462], [104, 590]], dark);
    rect(ctx, -8, 512, 96, 13, mixHex(dark, pal.cream, 0.18));
    rect(ctx, -8, 548, 104, 13, mixHex(dark, pal.cream, 0.18));
  }
  // sleeping cat crop right edge (silhouette, darkest value)
  ell(ctx, 578, 566, 62, 27, dark);
  circ(ctx, 532, 552, 23, dark);
  poly(ctx, [[518, 536], [522, 514], [536, 532]], dark);
  poly(ctx, [[540, 532], [552, 514], [554, 538]], dark);
  ctx.beginPath(); ctx.arc(596, 560, 26, 0.6, 2.8);
  ctx.strokeStyle = dark; ctx.lineWidth = 11; ctx.stroke();
}

// One light source: three flat cone bands, fixed geometry both panels.
export function paintOneLightSource(ctx, place, pal) {
  const [lx, ly] = place.light;
  const x = lx * PANEL_W, y = ly * PANEL_H;
  ctx.save();
  for (const [spread, alpha] of [[300, 0.07], [215, 0.09], [135, 0.11]]) {
    ctx.globalAlpha = alpha; ctx.fillStyle = '#fff2c8';
    poly(ctx, [[x - 26, y], [x + 26, y], [x + spread, 470], [x - spread, 470]], '#fff2c8');
  }
  ctx.restore();
  circ(ctx, x, y + 6, 17, 'rgba(255,243,194,0.85)');
}

export function paintDepthPlanes(ctx, place, pal) {
  paintArchitecture(ctx, place, pal);
  const hero = HERO_PAINTERS[place.hero];
  if (hero) hero(ctx, pal);
  paintFloorAndCrops(ctx, place, pal);
  paintOneLightSource(ctx, place, pal);
  // fixed vignette, identical geometry both panels
  const g = ctx.createRadialGradient(300, 280, 260, 300, 300, 520);
  g.addColorStop(0, 'rgba(10,6,26,0)');
  g.addColorStop(1, 'rgba(10,6,26,0.22)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, PANEL_W, PANEL_H);
}

// Furniture that meets each anchor baseline, so every prop is grounded
// on a named surface and an arrived/left ring still contains its
// surface in both panels — never an empty disc.
export function paintAnchorFurniture(ctx, diff, pal) {
  const { x, y, size, surface, kind } = diff;
  if (surface === 'shelf' && kind !== 'door' && kind !== 'window') {
    rect(ctx, x - size * 0.72, y, size * 1.44, 9, pal.furn);
    rect(ctx, x - size * 0.72, y, size * 1.44, 3, mixHex(pal.furn, pal.cream, 0.35));
    poly(ctx, [[x - size * 0.58, y + 9], [x - size * 0.42, y + 9], [x - size * 0.58, y + 26]], pal.furn);
    poly(ctx, [[x + size * 0.58, y + 9], [x + size * 0.42, y + 9], [x + size * 0.58, y + 26]], pal.furn);
  } else if (surface === 'surface') {
    const w = size * 1.5;
    rect(ctx, x - w / 2, y, w, 10, pal.furn);
    rect(ctx, x - w / 2, y, w, 3, mixHex(pal.furn, pal.cream, 0.35));
    rect(ctx, x - w / 2 + 7, y + 10, 10, 74, mixHex(pal.furn, pal.ink, 0.2));
    rect(ctx, x + w / 2 - 17, y + 10, 10, 74, mixHex(pal.furn, pal.ink, 0.2));
    rect(ctx, x - w / 2 + 7, y + 62, w - 14, 8, mixHex(pal.furn, pal.ink, 0.12));
  } else if (surface === 'floor') {
    ell(ctx, x, y + 7, size * 0.66, size * 0.15, mixHex(pal.floor2, pal.accent, 0.28));
    ell(ctx, x, y + 7, size * 0.5, size * 0.105, mixHex(pal.floor, pal.accent2, 0.22));
  } else if (surface === 'hang') {
    line(ctx, x, 34, x, y - size * 0.92, pal.ink, 3.5);
    circ(ctx, x, 34, 6, pal.furn);
  } else if (surface === 'wall') {
    rect(ctx, x - 5, y - size * 1.24, 10, 16, pal.furn);
  }
}
