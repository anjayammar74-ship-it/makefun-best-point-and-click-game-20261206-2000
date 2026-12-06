// audio.js — all sound is synthesised with WebAudio: no audio files, no
// network. The context is created lazily on the first click (browsers block
// sound before interaction), and every call is guarded so a missing or
// blocked AudioContext can never break the game.

let audioContext = null;
let muted = false;

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}

function context() {
  if (muted) return null;
  try {
    if (!audioContext) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      audioContext = new AudioCtx();
    }
    if (audioContext.state === 'suspended') void audioContext.resume();
    return audioContext;
  } catch {
    return null;
  }
}

function tone(freq, seconds, type, gainValue, when = 0) {
  const ctx = context();
  if (!ctx) return;
  try {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(gainValue, ctx.currentTime + when);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + when + seconds);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(ctx.currentTime + when);
    osc.stop(ctx.currentTime + when + seconds);
  } catch {
    // Sound is garnish; the game plays on without it.
  }
}

/** A soft click for picking things up and opening things. */
export function playClick() {
  tone(660, 0.07, 'sine', 0.08);
}

/** A warm two-note chime when a puzzle step succeeds. */
export function playSuccess() {
  tone(523, 0.16, 'sine', 0.1);
  tone(784, 0.24, 'sine', 0.1, 0.12);
}

/** A low buzz when something does not work. */
export function playError() {
  tone(160, 0.18, 'sawtooth', 0.05);
}

/** The rising arpeggio when the light finally turns. */
export function playWin() {
  [523, 659, 784, 1047].forEach((freq, i) => tone(freq, 0.3, 'sine', 0.1, i * 0.14));
}
