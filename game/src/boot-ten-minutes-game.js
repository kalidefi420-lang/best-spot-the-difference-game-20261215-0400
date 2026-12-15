// boot-ten-minutes-game.js — boot, input and the hunt loop. Same place, ten minutes
// later: click either picture (or move the keyboard cursor and press
// Enter) where time changed something. H hint · A atlas · B boss ·
// N next · P pause · M mute. Offline, no network, mouse + keyboard.
import { forgeScene576, campaignScene, dailyScene, endlessScene } from './anchor-zones-forge-576-scenes.js';
import { pointHitsDifference, diffCentre } from './identical-geometry-twin-panels.js';
import {
  renderHuntCover, renderBossChangedAgain, renderResults576, renderAtlas3x4,
  PANEL_RECTS, BOSS_PANEL_RECTS, buttonRects, HUNT_BUTTONS, ATLAS_CARD_RECTS,
} from './giant-left-counter-sentence-band.js';
import {
  ascensionRules0To10, findPoints, chooseHintTarget, gradeForRun, dailyKeyFor,
  CHAIN_WINDOW_8S,
} from './hint-ladder-chain-ascension-boss.js';
import { consequenceSentence } from './every-difference-is-a-time-consequence.js';
import { playFindChime, playMissThud, playBossAlarm, playClearFanfare, setMuted, isMuted } from './four-synthesized-cues.js';

// Cover staging, chosen by seed search over all 48 museum variants:
// sentence difference is the largest found delta, rings 4/4 nameable,
// two unfound differences deliberately obvious. See staging report.
export const COVER_PLACE = 0;
export const COVER_VARIANT = 4;
export const COVER_FOUND_IDS = [0, 4, 7, 5]; // clock, lamp lit, plant grew, globe arrived (sentence, largest delta 4,163px)
export const BOSS_PLACE = 3;
export const BOSS_VARIANT = 26;
export const BOSS_FOUND_IDS = [0, 4, 2, 1, 11]; // reserve basket left last = sentence, largest found delta 4,551px

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const SAVE_KEY = 'same-place-ten-minutes-v4';

const save = loadSave();
const state = {
  screen: 'hunt', returnScreen: 'hunt',
  scene: campaignScene(save.campaignIndex || 0),
  mode: 'campaign', modeLabel: 'Campaign',
  bossMode: false, bossPhase: false, total: 10,
  found: new Set(), ringOrder: new Map(), lastFind: null, message: '',
  score: 0, chain: 0, bestChain: 0, chainWindow: 0,
  hearts: 3, maxHearts: 3, misses: 0,
  hintsLeft: 3, hintsUsed: 0, hint: null, hintLevel: 0,
  timeLeft: 180, timeTotal: 180, paused: false,
  cursor: null, missMark: null, lastClick: { x: 300, y: 300 },
  ascension: save.ascension || 0,
  cleared: save.cleared || 0, totalStars: save.totalStars || 0,
  clearedByPlace: save.clearedByPlace || new Array(12).fill(0),
  streak: save.streak || 0, best: save.best || 0,
  resultGrade: null, endlessStep: 0,
  endlessSeed: Math.floor(Math.random() * 1e9),
  campaignIndex: save.campaignIndex || 0,
};

function loadSave() {
  if (shot) return {}; // staged shots never read or write the save
  try { return JSON.parse(localStorage.getItem(SAVE_KEY) || '{}'); } catch { return {}; }
}
function persist() {
  if (shot) return;
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify({
      campaignIndex: state.campaignIndex, ascension: state.ascension,
      cleared: state.cleared, totalStars: state.totalStars,
      clearedByPlace: state.clearedByPlace, streak: state.streak, best: state.best,
    }));
  } catch { /* private mode: play on without saving */ }
}

function startScene(scene, { mode, modeLabel, bossMode = false, keepRun = false }) {
  const rules = ascensionRules0To10(state.ascension);
  state.scene = scene;
  state.mode = mode; state.modeLabel = modeLabel;
  state.bossMode = bossMode; state.bossPhase = false;
  state.total = 10;
  state.found = new Set(); state.ringOrder = new Map();
  state.lastFind = null; state.message = '';
  state.chain = 0; state.chainWindow = 0; state.misses = 0;
  state.hintsLeft = rules.hints; state.hintsUsed = 0;
  state.hint = null; state.hintLevel = 0;
  state.timeTotal = rules.timeSeconds; state.timeLeft = rules.timeSeconds;
  state.maxHearts = rules.hearts;
  if (!keepRun) { state.score = 0; state.bestChain = 0; state.hearts = rules.hearts; }
  state.paused = false; state.missMark = null; state.resultGrade = null;
  state.screen = 'hunt';
  announce(`${scene.place.name}. Find 10 differences ten minutes made.`);
}

function liveIds() {
  const ids = new Set(state.scene.differences.map((d) => d.id));
  if (state.bossPhase) for (const d of state.scene.reserves) ids.add(d.id);
  return ids;
}

function announce(msg) { if (statusEl) statusEl.textContent = msg; }

function guess(panelX, panelY, frameX, frameY) {
  if (state.screen !== 'hunt' || state.paused) return 'ignored';
  state.lastClick = { x: panelX, y: panelY };
  const live = liveIds();
  let best = null; let bestDist = Infinity;
  for (const diff of state.scene.all) {
    if (!live.has(diff.id) || state.found.has(diff.id)) continue;
    if (!pointHitsDifference(diff, panelX, panelY)) continue;
    const c = diffCentre(diff);
    const dist = Math.hypot(panelX - c.x, panelY - c.y);
    if (dist < bestDist) { bestDist = dist; best = diff; }
  }
  if (!best) {
    const already = state.scene.all.some((d) => state.found.has(d.id) && pointHitsDifference(d, panelX, panelY));
    if (already) { state.message = 'Already ringed — that one is accounted for.'; return 'already'; }
    return miss(frameX, frameY);
  }
  return registerFind(best);
}

function registerFind(diff) {
  state.found.add(diff.id);
  const ring = state.found.size;
  state.ringOrder.set(diff.id, ring);
  state.chain += 1;
  state.bestChain = Math.max(state.bestChain, state.chain);
  state.chainWindow = CHAIN_WINDOW_8S;
  const points = findPoints(state.chain, state.ascension);
  state.score += points;
  state.lastFind = { diff, ring, points };
  state.message = '';
  state.missMark = null;
  if (state.hint && state.hint.diff.id === diff.id) { state.hint = null; state.hintLevel = 0; }
  playFindChime(state.chain);
  announce(`${consequenceSentence(diff)} ${state.total - state.found.size} left.`);
  if (state.bossMode && !state.bossPhase && state.found.size >= 5) {
    state.bossPhase = true;
    state.total = 14;
    state.message = 'IT CHANGED AGAIN! +4 NEW differences. Boss HP = remaining.';
    playBossAlarm();
    announce(state.message);
  }
  if (state.found.size >= state.total) finishScene(true);
  return 'found';
}

function miss(frameX, frameY) {
  const rules = ascensionRules0To10(state.ascension);
  state.misses += 1;
  state.chain = 0; state.chainWindow = 0;
  state.timeLeft = Math.max(0, state.timeLeft - rules.missPenaltySeconds);
  state.missMark = frameX !== undefined ? { x: frameX, y: frameY } : null;
  state.message = `Nothing changed there in ten minutes. −${rules.missPenaltySeconds}s.`;
  playMissThud();
  if (state.misses % 3 === 0) {
    state.hearts -= 1;
    state.message += ' A heart breaks.';
    if (state.hearts <= 0) { finishScene(false); return 'hearts-out'; }
  }
  if (state.timeLeft <= 0) { finishScene(false); return 'timeout'; }
  announce(state.message);
  return 'miss';
}

function finishScene(complete) {
  state.resultGrade = gradeForRun({
    found: state.found.size, total: state.total, misses: state.misses,
    hintsUsed: state.hintsUsed, timeLeft: state.timeLeft, timeTotal: state.timeTotal,
  });
  if (complete) {
    playClearFanfare();
    if (!shot) {
      state.cleared += 1;
      state.totalStars += state.resultGrade.stars;
      state.clearedByPlace[state.scene.placeIndex] =
        Math.min(48, (state.clearedByPlace[state.scene.placeIndex] || 0) + 1);
      state.best = Math.max(state.best, state.score);
      if (state.mode === 'daily') {
        const today = dailyKeyFor(new Date());
        if (save.lastDaily !== today) { state.streak += 1; save.lastDaily = today; }
      }
      if (state.mode === 'endless') state.hearts = Math.min(state.maxHearts, state.hearts + 1);
      persist();
    }
  }
  state.screen = 'results';
}

function useHint() {
  if (state.screen !== 'hunt' || state.paused) return 'ignored';
  if (state.hintsLeft <= 0) { state.message = 'No hints left — trust the clock.'; return 'exhausted'; }
  if (!state.hint || state.found.has(state.hint.diff.id)) {
    const target = chooseHintTarget(state.scene, state.found, liveIds(), state.lastClick.x, state.lastClick.y);
    if (!target) return 'none';
    state.hint = { diff: target, level: 1 };
    state.hintLevel = 1;
  } else if (state.hintLevel < 3) {
    state.hintLevel += 1;
    state.hint.level = state.hintLevel;
  } else {
    state.message = 'That ring is exact — click inside it.';
    return 'exact';
  }
  state.hintsLeft -= 1;
  state.hintsUsed += 1;
  state.message = ['Hint: look in this zone.', 'Hint: narrower — this object changed.',
    'Hint: exact ring. Click it.'][state.hintLevel - 1];
  return `hint-${state.hintLevel}`;
}

function nextScene() {
  if (state.mode === 'boss') {
    // Boss Next advances the seed — never replays the same scene.
    const idx = (state.scene.placeIndex * 48 + state.scene.variant + 1) % 576;
    startScene(campaignScene(idx), { mode: 'boss', modeLabel: 'Boss +4', bossMode: true });
  } else if (state.mode === 'endless') {
    state.endlessStep += 1;
    startScene(endlessScene(state.endlessSeed, state.endlessStep),
      { mode: 'endless', modeLabel: `Endless · step ${state.endlessStep + 1} · score and hearts carry`, keepRun: true });
  } else if (state.mode === 'daily') {
    state.campaignIndex = (state.campaignIndex + 1) % 576;
    startScene(campaignScene(state.campaignIndex), { mode: 'campaign', modeLabel: 'Campaign' });
    persist();
  } else {
    state.campaignIndex = (state.campaignIndex + 1) % 576;
    startScene(campaignScene(state.campaignIndex), { mode: 'campaign', modeLabel: 'Campaign' });
    persist();
  }
}

function openAtlas() {
  if (state.screen === 'atlas') return;
  state.returnScreen = state.screen;
  state.screen = 'atlas'; // timer pauses here; the hunt stays intact
}
function closeAtlas() {
  state.screen = state.returnScreen === 'atlas' ? 'hunt' : state.returnScreen;
}

function handleButton(id) {
  if (id === 'hint') useHint();
  else if (id === 'atlas') openAtlas();
  else if (id === 'back') closeAtlas();
  else if (id === 'boss') {
    const scene = state.screen === 'hunt' && !state.bossMode ? state.scene
      : campaignScene((state.campaignIndex + 1) % 576);
    startScene(scene, { mode: 'boss', modeLabel: 'Boss +4', bossMode: true });
  } else if (id === 'next') nextScene();
  else if (id === 'campaign') {
    startScene(campaignScene(state.campaignIndex), { mode: 'campaign', modeLabel: 'Campaign' });
  } else if (id === 'daily') {
    startScene(dailyScene(dailyKeyFor(new Date())),
      { mode: 'daily', modeLabel: `Daily · streak ${state.streak}` });
  } else if (id === 'endless') {
    state.endlessStep = 0;
    state.endlessSeed = Math.floor(Math.random() * 1e9);
    startScene(endlessScene(state.endlessSeed, 0),
      { mode: 'endless', modeLabel: 'Endless · score and hearts carry, +1 heart per clear' });
  } else if (id === 'ascension') {
    state.ascension = (state.ascension + 1) % 11;
    state.message = `${ascensionRules0To10(state.ascension).label} — applies from the next scene.`;
    persist();
  }
}

function frameCoords(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) / rect.width * 1280,
    y: (event.clientY - rect.top) / rect.height * 800,
  };
}

canvas.addEventListener('pointerdown', (event) => {
  const { x, y } = frameCoords(event);
  const buttons = state.screen === 'atlas'
    ? buttonRects([
      { id: 'campaign' }, { id: 'daily' }, { id: 'boss' },
      { id: 'endless' }, { id: 'ascension' }, { id: 'back' }])
    : state.screen === 'results'
      ? buttonRects([{ id: 'next' }, { id: 'atlas' }])
      : buttonRects(HUNT_BUTTONS);
  for (const b of buttons) {
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
      if (!state.paused || b.id === 'back') handleButton(b.id);
      draw();
      return;
    }
  }
  if (state.screen === 'atlas') {
    for (const card of ATLAS_CARD_RECTS) {
      if (x >= card.x && x <= card.x + card.w && y >= card.y && y <= card.y + card.h) {
        const variant = (state.clearedByPlace[card.placeIndex] || 0) % 48;
        state.campaignIndex = card.placeIndex * 48 + variant;
        startScene(forgeScene576(card.placeIndex, variant),
          { mode: 'campaign', modeLabel: 'Campaign' });
        persist();
        draw();
        return;
      }
    }
    return;
  }
  if (state.screen !== 'hunt' || state.paused) return;
  const rects = state.bossMode ? BOSS_PANEL_RECTS : PANEL_RECTS;
  for (const rect of rects) {
    if (x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h) {
      const px = (x - rect.x) / rect.w * 600;
      const py = (y - rect.y) / rect.h * 590;
      guess(px, py, x, y);
      draw();
      return;
    }
  }
});

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'p' || key === 'escape') {
    if (state.screen === 'atlas' && key === 'escape') closeAtlas();
    else if (state.screen === 'hunt') state.paused = !state.paused;
    draw(); return;
  }
  if (state.paused) return;
  if (key.startsWith('arrow')) {
    event.preventDefault();
    if (!state.cursor) state.cursor = { x: 300, y: 300 };
    const step = event.shiftKey ? 8 : 24;
    if (key === 'arrowleft') state.cursor.x = Math.max(0, state.cursor.x - step);
    if (key === 'arrowright') state.cursor.x = Math.min(600, state.cursor.x + step);
    if (key === 'arrowup') state.cursor.y = Math.max(0, state.cursor.y - step);
    if (key === 'arrowdown') state.cursor.y = Math.min(590, state.cursor.y + step);
    draw(); return;
  }
  if (key === 'enter' || key === ' ') {
    event.preventDefault();
    if (state.cursor) {
      const rect = (state.bossMode ? BOSS_PANEL_RECTS : PANEL_RECTS)[0];
      guess(state.cursor.x, state.cursor.y,
        rect.x + state.cursor.x / 600 * rect.w, rect.y + state.cursor.y / 590 * rect.h);
    }
    draw(); return;
  }
  if (key === 'h') useHint();
  else if (key === 'a') state.screen === 'atlas' ? closeAtlas() : openAtlas();
  else if (key === 'b') handleButton('boss');
  else if (key === 'n') { if (state.screen !== 'atlas') nextScene(); }
  else if (key === 'm') setMuted(!isMuted());
  draw();
});

function draw() {
  if (state.screen === 'atlas') renderAtlas3x4(ctx, state);
  else if (state.screen === 'results') renderResults576(ctx, state);
  else if (state.bossMode) renderBossChangedAgain(ctx, state);
  else renderHuntCover(ctx, state);
}

function advanceTime(ms) {
  const dt = ms / 1000;
  if (state.screen !== 'hunt' || state.paused) return;
  if (state.chainWindow > 0) {
    state.chainWindow -= dt;
    if (state.chainWindow <= 0) { state.chain = 0; state.chainWindow = 0; }
  }
  state.timeLeft -= dt;
  if (state.timeLeft <= 0) { state.timeLeft = 0; finishScene(false); }
}

let lastFrame = performance.now();
function loop(now) {
  const dt = Math.min(100, now - lastFrame);
  lastFrame = now;
  advanceTime(dt);
  draw();
  requestAnimationFrame(loop);
}

// ---- staged screenshots: deterministic, in-memory, save untouched ----
function stageFound(ids, pointsEach = 300) {
  ids.forEach((id, i) => {
    state.found.add(id);
    state.ringOrder.set(id, i + 1);
  });
  const last = state.scene.all.find((d) => d.id === ids[ids.length - 1]);
  state.lastFind = { diff: last, ring: ids.length, points: pointsEach };
  state.score = pointsEach * ids.length + 150;
  state.chain = 4; state.bestChain = 4; state.chainWindow = 6;
}
function stageShot(name) {
  if (name === 'cover') {
    startScene(forgeScene576(COVER_PLACE, COVER_VARIANT),
      { mode: 'campaign', modeLabel: 'Campaign · scene 1 of 576' });
    stageFound(COVER_FOUND_IDS);
    state.timeLeft = 132; state.hearts = 3;
  } else if (name === 'boss') {
    startScene(forgeScene576(BOSS_PLACE, BOSS_VARIANT),
      { mode: 'boss', modeLabel: 'Boss +4', bossMode: true });
    state.bossPhase = true; state.total = 14;
    stageFound(BOSS_FOUND_IDS, 400);
    state.timeLeft = 118;
  } else if (name === 'results') {
    startScene(forgeScene576(COVER_PLACE, COVER_VARIANT),
      { mode: 'campaign', modeLabel: 'Campaign · scene 1 of 576' });
    stageFound(state.scene.differences.map((d) => d.id), 300);
    state.cleared = 137; state.totalStars = 312;
    state.resultGrade = { grade: 'S', stars: 3 };
    state.misses = 0; state.hintsUsed = 0; state.bestChain = 6;
    state.screen = 'results';
  } else if (name === 'atlas') {
    state.clearedByPlace = [48, 36, 29, 41, 22, 33, 47, 26, 18, 12, 30, 39];
    state.cleared = state.clearedByPlace.reduce((a, b) => a + b, 0);
    state.totalStars = 812; state.streak = 6; state.best = 4200;
    state.screen = 'atlas'; state.returnScreen = 'hunt';
  }
  draw(); draw();
  window.__shotReady = true;
}

export function bootTenMinutesGame() {
  window.render_game_to_text = () => JSON.stringify({
    screen: state.screen, place: state.scene.place.name,
    variant: state.scene.variant, mode: state.mode, bossMode: state.bossMode,
    bossPhase: state.bossPhase, found: state.found.size, total: state.total,
    left: state.total - state.found.size, score: state.score, chain: state.chain,
    hearts: state.hearts, misses: state.misses, hintsLeft: state.hintsLeft,
    timeLeft: Math.round(state.timeLeft), paused: state.paused,
    ascension: state.ascension, cleared: state.cleared, streak: state.streak,
    cursor: state.cursor, hintLevel: state.hint ? state.hint.level : 0,
    hintTarget: state.hint ? state.hint.diff.id : null, resultGrade: state.resultGrade,
    lastSentence: state.lastFind ? consequenceSentence(state.lastFind.diff) : state.message,
    differences: state.scene.all.map((d) => ({
      id: d.id, kind: d.kind, trick: d.trick, reserve: d.reserve,
      x: d.x, y: d.y, found: state.found.has(d.id),
    })),
  });
  window.advanceTime = (ms) => { advanceTime(ms); draw(); };
  window.__game = {
    state: () => JSON.parse(window.render_game_to_text()),
    guessAtPanel: (x, y) => { const r = guess(x, y, x, y); draw(); return r; },
    useHint: () => { const r = useHint(); draw(); return r; },
    button: (id) => { handleButton(id); draw(); },
    next: () => { nextScene(); draw(); },
    setAscension: (a) => { state.ascension = a; },
    start: (place, variant, boss = false) => {
      startScene(forgeScene576(place, variant),
        { mode: boss ? 'boss' : 'campaign', modeLabel: boss ? 'Boss +4' : 'Campaign', bossMode: boss });
      draw();
    },
    draw,
  };
  if (shot) stageShot(shot);
  else requestAnimationFrame(loop);
}

bootTenMinutesGame();
