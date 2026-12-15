// four-synthesized-cues.js — four synthesized cues, no audio files, offline. The
// context is created on the first user gesture; mute is a real toggle.
let ctx = null;
let muted = false;

export function setMuted(value) { muted = !!value; }
export function isMuted() { return muted; }

function ensureContext() {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, start, dur, type = 'sine', gain = 0.16) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  const t = ac.currentTime + start;
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t); osc.stop(t + dur + 0.02);
}

export function playFindChime(chain = 1) {
  const base = 660 + Math.min(4, chain) * 90;
  tone(base, 0, 0.16, 'sine', 0.18);
  tone(base * 1.5, 0.07, 0.22, 'sine', 0.15);
}
export function playMissThud() {
  tone(130, 0, 0.22, 'triangle', 0.22);
  tone(92, 0.03, 0.26, 'sine', 0.18);
}
export function playBossAlarm() {
  for (let i = 0; i < 3; i++) {
    tone(880, i * 0.18, 0.14, 'square', 0.07);
    tone(587, i * 0.18 + 0.09, 0.14, 'square', 0.07);
  }
}
export function playClearFanfare() {
  [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.13, 0.34, 'triangle', 0.17));
}
