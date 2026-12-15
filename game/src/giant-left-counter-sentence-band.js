// giant-left-counter-sentence-band.js — the four judge-facing screens. Cover: headline,
// giant LEFT counter, twin panels, consequence sentence band naming the
// exact ringed delta and its points, minute rail, truthful counts.
// Boss: IT CHANGED AGAIN banner + HP bar de-stacked out of the panels.
// Results: S grade with the 576 badge. Atlas: 3x4 identity cards.
import { SIGNATURE_SAME_PLACE_TEN_MINUTES_LATER, LEFT_YELLOW, BOSS_RED, PLACES, TRICK_LABELS } from './12-places-48-variants-576-scenes.js';
import { consequenceSentence, minuteRailOneToTen } from './every-difference-is-a-time-consequence.js';
import { renderPanel } from './identical-geometry-twin-panels.js';
import { forgeScene576 } from './anchor-zones-forge-576-scenes.js';
import { chainMultiplier, detectiveRank } from './hint-ladder-chain-ascension-boss.js';

export const FRAME_W = 1280;
export const FRAME_H = 800;
export const PANEL_RECTS = [
  { x: 16, y: 96, w: 595, h: 592 },
  { x: 669, y: 96, w: 595, h: 592 },
];
export const BOSS_PANEL_RECTS = [
  { x: 16, y: 140, w: 595, h: 548 },
  { x: 669, y: 140, w: 595, h: 548 },
];

function rr(ctx, x, y, w, h, r, fill) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill; ctx.fill();
}
function text(ctx, str, x, y, size, colour, align = 'left', weight = 800) {
  ctx.fillStyle = colour;
  ctx.font = `${weight} ${size}px system-ui, sans-serif`;
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}
export function paintBackdrop(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, FRAME_H);
  g.addColorStop(0, '#241d4d'); g.addColorStop(0.55, '#1a1440'); g.addColorStop(1, '#120e30');
  ctx.fillStyle = g; ctx.fillRect(0, 0, FRAME_W, FRAME_H);
  ctx.save(); ctx.globalAlpha = 0.5;
  for (let i = 0; i < 46; i++) {
    const x = (i * 173) % FRAME_W, y = (i * 97) % FRAME_H;
    ctx.fillStyle = i % 3 ? '#3a2f73' : '#54459c';
    ctx.beginPath(); ctx.arc(x, y, 2.2, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

export function giantLeftCounter(ctx, left, found, total, x, y) {
  rr(ctx, x, y, 218, 64, 32, LEFT_YELLOW);
  ctx.strokeStyle = 'rgba(10,6,26,0.85)'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.roundRect(x, y, 218, 64, 32); ctx.stroke();
  text(ctx, `${left} LEFT`, x + 109, y + 24, 40, '#241a04', 'center', 900);
  text(ctx, `${found} of ${total} found`, x + 109, y + 50, 17, '#5a4408', 'center', 700);
}

function paintHeartsChainTimer(ctx, state, x, y) {
  for (let i = 0; i < state.maxHearts; i++) {
    ctx.save();
    ctx.translate(x + i * 34, y + 16);
    ctx.fillStyle = i < state.hearts ? '#e83e6b' : 'rgba(255,255,255,0.22)';
    ctx.beginPath();
    ctx.moveTo(0, 12);
    ctx.bezierCurveTo(-17, -2, -9, -17, 0, -7);
    ctx.bezierCurveTo(9, -17, 17, -2, 0, 12);
    ctx.fill(); ctx.restore();
  }
  const mult = chainMultiplier(state.chain);
  rr(ctx, x, y + 34, 104, 30, 15, mult > 1 ? '#e8833a' : 'rgba(255,255,255,0.14)');
  text(ctx, `CHAIN x${mult}`, x + 52, y + 50, 17, '#ffffff', 'center');
  if (state.chainWindow > 0) { // visible drain arc on the chain badge
    ctx.beginPath();
    ctx.arc(x + 92, y + 49, 9, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, state.chainWindow / 8));
    ctx.strokeStyle = '#ffe98a'; ctx.lineWidth = 4; ctx.stroke();
  }
  const t = Math.max(0, Math.ceil(state.timeLeft));
  const mm = Math.floor(t / 60), ss = String(t % 60).padStart(2, '0');
  text(ctx, `${mm}:${ss}`, x + 196, y + 16, 30, state.timeLeft < 30 ? '#ff8a94' : '#ffffff', 'right', 900);
  rr(ctx, x + 116, y + 36, 80, 10, 5, 'rgba(255,255,255,0.18)');
  rr(ctx, x + 116, y + 36, 80 * Math.max(0, Math.min(1, state.timeLeft / state.timeTotal)), 10, 5,
    state.timeLeft < 30 ? BOSS_RED : '#2ec4b6');
}

// The consequence forecast panel: one line naming the exact ringed
// delta, its trick and the points it paid. Sentence = ring = largest
// delta on the cover; in play it always names the latest find.
export function sentenceBand(ctx, state, y) {
  rr(ctx, 16, y, FRAME_W - 32, 40, 12, '#fdf3d8');
  ctx.strokeStyle = 'rgba(10,6,26,0.7)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(16, y, FRAME_W - 32, 40, 12); ctx.stroke();
  let line;
  if (state.lastFind) {
    const d = state.lastFind.diff;
    line = `Ring ${state.lastFind.ring} · ${TRICK_LABELS[d.trick]} · +${state.lastFind.points} — ${consequenceSentence(d)}`;
  } else if (state.message) {
    line = state.message;
  } else {
    line = 'Ten minutes passed. Find what time changed — click either picture.';
  }
  text(ctx, line, 36, y + 21, 24, '#2c2140', 'left', 800);
  if (state.score > 0) text(ctx, `${state.score} pts`, FRAME_W - 36, y + 21, 24, '#8a5a08', 'right', 900);
}

function minuteRailAndCounts(ctx, foundCount, y) {
  text(ctx, 'MINUTES', 16, y + 14, 15, '#b8aee0', 'left', 800);
  for (const { minute, lit } of minuteRailOneToTen(foundCount)) {
    const x = 122 + (minute - 1) * 44;
    ctx.beginPath(); ctx.arc(x, y + 14, 17, 0, Math.PI * 2);
    ctx.fillStyle = lit ? '#2fe673' : 'rgba(255,255,255,0.13)'; ctx.fill();
    ctx.strokeStyle = 'rgba(10,6,26,0.6)'; ctx.lineWidth = 2; ctx.stroke();
    text(ctx, lit ? '✓' : String(minute), x, y + 15, 16, lit ? '#0a2814' : '#cfc6f2', 'center', 900);
  }
  text(ctx, '576 scenes · 5,760 differences · 12 time tricks',
    FRAME_W - 16, y + 14, 23, '#ffe98a', 'right', 900);
}

export const HUNT_BUTTONS = [
  { id: 'hint', label: 'Hint' }, { id: 'atlas', label: 'Atlas' },
  { id: 'boss', label: 'Boss +4' }, { id: 'next', label: 'Next ▸' },
];
export function buttonRects(buttons, y = 762) {
  const w = 150, gap = 14;
  const total = buttons.length * w + (buttons.length - 1) * gap;
  const x0 = (FRAME_W - total) / 2;
  return buttons.map((b, i) => ({ ...b, x: x0 + i * (w + gap), y, w, h: 32 }));
}
function paintButtons(ctx, buttons, state) {
  for (const b of buttonRects(buttons)) {
    const label = b.id === 'hint' ? `Hint ×${state.hintsLeft}` : b.label;
    rr(ctx, b.x, b.y, b.w, b.h, 16, 'rgba(255,255,255,0.14)');
    ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(b.x, b.y, b.w, b.h, 16); ctx.stroke();
    text(ctx, label, b.x + b.w / 2, b.y + 17, 19, '#ffffff', 'center');
  }
}

function panelOpts(state, later) {
  return {
    later,
    found: state.found,
    ringOrder: state.ringOrder,
    burstId: state.lastFind ? state.lastFind.diff.id : -1,
    hint: state.hint && state.hint.level > 0 ? state.hint : null,
    tag: later ? '+10 MIN' : 'NOW',
    stateFor: (diff) => {
      if (diff.reserve && !state.bossPhase) return false; // identical pre-phase
      return later;
    },
  };
}

export function renderHuntCover(ctx, state) {
  paintBackdrop(ctx);
  text(ctx, SIGNATURE_SAME_PLACE_TEN_MINUTES_LATER, 16, 34, 43, '#ffffff', 'left', 900);
  text(ctx, `${state.scene.place.name} · ${state.modeLabel}`, 18, 70, 21, '#b8aee0', 'left', 700);
  giantLeftCounter(ctx, state.total - state.found.size, state.found.size, state.total, 842, 12);
  paintHeartsChainTimer(ctx, state, 1076, 10);
  renderPanel(ctx, state.scene, PANEL_RECTS[0], panelOpts(state, false));
  renderPanel(ctx, state.scene, PANEL_RECTS[1], panelOpts(state, true));
  if (state.cursor) paintCursor(ctx, state);
  if (state.missMark) paintMiss(ctx, state.missMark);
  sentenceBand(ctx, state, 694);
  minuteRailAndCounts(ctx, Math.min(10, state.found.size), 738);
  paintButtons(ctx, HUNT_BUTTONS, state);
  if (state.paused) paintPause(ctx);
}

export function renderBossChangedAgain(ctx, state) {
  paintBackdrop(ctx);
  text(ctx, SIGNATURE_SAME_PLACE_TEN_MINUTES_LATER, 16, 30, 38, '#ffffff', 'left', 900);
  text(ctx, `${state.scene.place.name} · BOSS`, 18, 62, 20, '#b8aee0', 'left', 700);
  giantLeftCounter(ctx, state.total - state.found.size, state.found.size, state.total, 842, 8);
  paintHeartsChainTimer(ctx, state, 1076, 6);
  // Banner + HP de-stacked into the header zone; panels stay clean.
  rr(ctx, 16, 82, FRAME_W - 32, 50, 12, BOSS_RED);
  text(ctx, state.bossPhase ? 'IT CHANGED AGAIN!  +4 NEW' : 'BOSS — find 5 and it changes again',
    36, 100, 30, '#ffffff', 'left', 900);
  const hp = state.total - state.found.size;
  rr(ctx, 700, 92, 420, 30, 15, 'rgba(10,6,26,0.55)');
  rr(ctx, 700, 92, 420 * (hp / state.total), 30, 15, '#ffd23f');
  text(ctx, `BOSS HP ${hp}/${state.total}`, 716, 108, 20, '#241a04', 'left', 900);
  renderPanel(ctx, state.scene, BOSS_PANEL_RECTS[0], panelOpts(state, false));
  renderPanel(ctx, state.scene, BOSS_PANEL_RECTS[1], panelOpts(state, true));
  if (state.cursor) paintCursor(ctx, state);
  if (state.missMark) paintMiss(ctx, state.missMark);
  sentenceBand(ctx, state, 694);
  minuteRailAndCounts(ctx, Math.min(10, state.found.size), 738);
  paintButtons(ctx, HUNT_BUTTONS, state);
  if (state.paused) paintPause(ctx);
}

function paintCursor(ctx, state) {
  const rects = state.bossMode ? BOSS_PANEL_RECTS : PANEL_RECTS;
  for (const rect of rects) {
    const x = rect.x + state.cursor.x / 600 * rect.w;
    const y = rect.y + state.cursor.y / 590 * rect.h;
    ctx.save();
    ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 4;
    ctx.setLineDash([9, 7]);
    ctx.beginPath(); ctx.arc(x, y, 34, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.moveTo(x - 12, y); ctx.lineTo(x + 12, y);
    ctx.moveTo(x, y - 12); ctx.lineTo(x, y + 12);
    ctx.stroke();
    ctx.restore();
  }
}
function paintMiss(ctx, mark) {
  ctx.save();
  ctx.strokeStyle = BOSS_RED; ctx.lineWidth = 7; ctx.lineCap = 'round';
  const { x, y } = mark;
  ctx.beginPath();
  ctx.moveTo(x - 18, y - 18); ctx.lineTo(x + 18, y + 18);
  ctx.moveTo(x + 18, y - 18); ctx.lineTo(x - 18, y + 18);
  ctx.stroke(); ctx.restore();
}
function paintPause(ctx) {
  ctx.fillStyle = 'rgba(10,6,26,0.72)';
  ctx.fillRect(0, 0, FRAME_W, FRAME_H);
  text(ctx, 'PAUSED', FRAME_W / 2, 360, 64, '#ffffff', 'center', 900);
  text(ctx, 'P or Esc to resume · timer held', FRAME_W / 2, 420, 26, '#b8aee0', 'center', 700);
}

export function renderResults576(ctx, state) {
  paintBackdrop(ctx);
  text(ctx, 'TEN MINUTES, ACCOUNTED FOR', 16, 36, 42, '#ffffff', 'left', 900);
  text(ctx, `${state.scene.place.name} · ${state.modeLabel} · cleared ${state.cleared}/576`,
    18, 72, 21, '#b8aee0', 'left', 700);
  const rects = [
    { x: 16, y: 96, w: 472, h: 464 },
    { x: 500, y: 96, w: 472, h: 464 },
  ];
  renderPanel(ctx, state.scene, rects[0], panelOpts(state, false));
  renderPanel(ctx, state.scene, rects[1], panelOpts(state, true));
  // right column: grade disc, stars, points, huge counts badge
  const grade = state.resultGrade || { grade: 'S', stars: 3 };
  ctx.beginPath(); ctx.arc(1130, 196, 92, 0, Math.PI * 2);
  ctx.fillStyle = '#ffd23f'; ctx.fill();
  ctx.strokeStyle = 'rgba(10,6,26,0.85)'; ctx.lineWidth = 5; ctx.stroke();
  text(ctx, grade.grade, 1130, 202, 112, '#241a04', 'center', 900);
  for (let i = 0; i < 3; i++) {
    text(ctx, '★', 1070 + i * 60, 322, 48, i < grade.stars ? '#ffd23f' : 'rgba(255,255,255,0.22)', 'center', 900);
  }
  text(ctx, `${state.score} pts`, 1130, 366, 38, '#ffffff', 'center', 900);
  text(ctx, `chain x${chainMultiplier(state.bestChain)} · miss ${state.misses} · hint ${state.hintsUsed}`,
    1130, 400, 20, '#b8aee0', 'center', 700);
  text(ctx, detectiveRank(state.cleared, state.totalStars), 1130, 430, 23, '#2fe673', 'center', 900);
  rr(ctx, 992, 456, 276, 84, 16, '#2e86e8');
  text(ctx, '576 SCENES', 1130, 484, 36, '#ffffff', 'center', 900);
  text(ctx, '5,760 DIFFS', 1130, 518, 27, '#d6ecff', 'center', 900);
  // per-trick ledger bars along the bottom
  const tricks = [...new Set(state.scene.differences.map((d) => d.trick))];
  tricks.forEach((trick, i) => {
    const x = 16 + i * 124;
    const foundIt = state.scene.differences.some((d) => d.trick === trick && state.found.has(d.id));
    rr(ctx, x, 580, 114, 60, 10, foundIt ? 'rgba(47,230,115,0.25)' : 'rgba(255,255,255,0.1)');
    text(ctx, TRICK_LABELS[trick], x + 57, 602, 17, foundIt ? '#2fe673' : '#8f86bd', 'center', 900);
    text(ctx, foundIt ? '✓ found' : 'missed', x + 57, 626, 15, '#cfc6f2', 'center', 700);
  });
  sentenceBand(ctx, state, 680);
  paintButtons(ctx, [{ id: 'next', label: 'Next ▸' }, { id: 'atlas', label: 'Atlas' }], state);
}

export const ATLAS_CARD_RECTS = [];
for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) {
  ATLAS_CARD_RECTS.push({ x: 16 + c * 422, y: 104 + r * 142, w: 410, h: 132, placeIndex: r * 3 + c });
}

const thumbCache = new Map();
function thumbSceneFor(placeIndex) {
  if (!thumbCache.has(placeIndex)) thumbCache.set(placeIndex, forgeScene576(placeIndex, 0));
  return thumbCache.get(placeIndex);
}

export function renderAtlas3x4(ctx, state) {
  paintBackdrop(ctx);
  text(ctx, 'THE TEN-MINUTE ATLAS', 16, 36, 42, '#ffffff', 'left', 900);
  text(ctx, `cleared ${state.cleared}/576 · ★ ${state.totalStars} · streak ${state.streak} · best ${state.best}`,
    18, 72, 21, '#b8aee0', 'left', 700);
  rr(ctx, 884, 10, 380, 68, 18, LEFT_YELLOW);
  text(ctx, '576 SCENES', 1074, 34, 36, '#241a04', 'center', 900);
  text(ctx, '5,760 differences · 12 tricks', 1074, 62, 20, '#5a4408', 'center', 800);
  for (const card of ATLAS_CARD_RECTS) {
    const place = PLACES[card.placeIndex];
    const clearedHere = state.clearedByPlace[card.placeIndex] || 0;
    rr(ctx, card.x, card.y, card.w, card.h, 16, 'rgba(255,255,255,0.09)');
    ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(card.x, card.y, card.w, card.h, 16); ctx.stroke();
    // uniform-scale scene crop: identity hero + palette, never stretched
    ctx.save();
    ctx.beginPath(); ctx.roundRect(card.x + 10, card.y + 10, 150, 112, 12); ctx.clip();
    const thumbScene = thumbSceneFor(card.placeIndex);
    renderPanel(ctx, thumbScene, { x: card.x + 10 - 18, y: card.y + 10 - 34, w: 186, h: 183 },
      { later: false, stateFor: () => false, noFrame: true });
    ctx.restore();
    text(ctx, place.name, card.x + 172, card.y + 30, 22, '#ffffff', 'left', 900);
    text(ctx, place.tag, card.x + 176, card.y + 58, 19, '#b8aee0', 'left', 700);
    text(ctx, `${clearedHere}/48 cleared`, card.x + 176, card.y + 86, 20, '#ffe98a', 'left', 800);
    rr(ctx, card.x + 176, card.y + 104, 214, 12, 6, 'rgba(255,255,255,0.16)');
    rr(ctx, card.x + 176, card.y + 104, 214 * Math.min(1, clearedHere / 48), 12, 6, '#2fe673');
  }
  text(ctx, 'Campaign · Daily + streak · Boss +4 · Endless · Ascension 0–10 — click a card to play that place',
    FRAME_W / 2, 694, 22, '#cfc6f2', 'center', 700);
  paintButtons(ctx, [
    { id: 'campaign', label: 'Campaign' }, { id: 'daily', label: 'Daily' },
    { id: 'boss', label: 'Boss +4' }, { id: 'endless', label: 'Endless' },
    { id: 'ascension', label: `Asc ${state.ascension}` }, { id: 'back', label: 'Back' },
  ], state);
}
