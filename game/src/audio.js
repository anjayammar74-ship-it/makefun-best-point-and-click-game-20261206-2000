// audio.js — tiny synthesised sound effects via WebAudio. No audio files,
// no network: every sound is an oscillator blip shaped in code.

let ctx = null;
let muted = false;

function ensureCtx() {
  if (!ctx) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC();
    } catch {
      ctx = null;
    }
  }
  if (ctx && ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

/** Play a short tone. `freq` in Hz, `dur` in seconds, `type` oscillator shape. */
export function blip(freq, dur = 0.12, type = 'sine', gain = 0.08) {
  if (muted) return;
  const ac = ensureCtx();
  if (!ac) return;
  try {
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    g.gain.setValueAtTime(gain, ac.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
    osc.connect(g).connect(ac.destination);
    osc.start();
    osc.stop(ac.currentTime + dur);
  } catch {
    // Sound is garnish; a failure here must never break the game.
  }
}

export const sfx = {
  click: () => blip(660, 0.06, 'triangle', 0.05),
  pickup: () => { blip(520, 0.08, 'sine', 0.07); setTimeout(() => blip(780, 0.1, 'sine', 0.07), 70); },
  success: () => { blip(523, 0.12, 'sine', 0.08); setTimeout(() => blip(659, 0.12, 'sine', 0.08), 110); setTimeout(() => blip(784, 0.2, 'sine', 0.08), 220); },
  fail: () => blip(180, 0.18, 'sawtooth', 0.04),
  win: () => {
    [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => blip(f, 0.3, 'triangle', 0.09), i * 160));
  },
};

/** Toggle mute. Returns the new muted state. */
export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}
