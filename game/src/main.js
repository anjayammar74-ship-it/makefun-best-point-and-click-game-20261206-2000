// main.js — bootstrap and UI for "Tilda and the Midnight Clock".
// Owns the DOM only: the scene canvas, the hotspot buttons, the dialogue
// bar, the inventory strip, the combination lock and the win screen.
// All game rules live in puzzles.js; all painting in paint.js.

import { drawScene } from './paint.js';
import { ROOMS } from './rooms.js';
import { ITEMS, readNote } from './items.js';
import { freshState, useHotspot, tryUseItem, tryDoorCode } from './puzzles.js';
import { introLine, lookLine } from './dialogue.js';
import { nextHint, objective } from './hints.js';
import { sfx, toggleMute, isMuted } from './audio.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');

const canvas = document.getElementById('scene');
const sceneBox = document.getElementById('scene-box');
const dialogueEl = document.getElementById('dialogue');
const speakerEl = document.getElementById('speaker');
const lineEl = document.getElementById('line');
const invEl = document.getElementById('inventory');
const roomNameEl = document.getElementById('room-name');
const objectiveEl = document.getElementById('objective');
const lockEl = document.getElementById('lock');
const winEl = document.getElementById('win');
const statusEl = document.getElementById('status');

const state = freshState();
let selected = null;
let lookMode = false;

/** The callbacks shots.js stages through — the same paths a player uses. */
const ui = {
  say(line) { showLine(line); },
  openLock() { openLock(); },
  renderAll() { renderAll(); },
  showWin() { showWin(); },
  state,
};

function showLine(line) {
  speakerEl.textContent = line.speaker;
  lineEl.textContent = line.text;
  dialogueEl.classList.add('fresh');
  setTimeout(() => dialogueEl.classList.remove('fresh'), 400);
  statusEl.textContent = `${line.speaker}: ${line.text}`;
}

function renderHotspots() {
  sceneBox.querySelectorAll('.hotspot').forEach((el) => el.remove());
  for (const spot of ROOMS[state.room].hotspots) {
    // Taken pickups vanish from the scene.
    if (spot.kind === 'pickup' && state.taken[spot.id]) continue;
    const btn = document.createElement('button');
    btn.className = `hotspot kind-${spot.kind}`;
    btn.style.left = `${spot.x}%`;
    btn.style.top = `${spot.y}%`;
    btn.style.width = `${spot.w}%`;
    btn.style.height = `${spot.h}%`;
    btn.textContent = spot.label;
    btn.setAttribute('aria-label', spot.label);
    btn.addEventListener('click', () => onHotspot(spot.id));
    sceneBox.appendChild(btn);
  }
}

function renderInventory() {
  invEl.innerHTML = '';
  if (state.inv.length === 0) {
    const empty = document.createElement('span');
    empty.className = 'inv-empty';
    empty.textContent = 'Pockets empty — click things in the scene to pick them up.';
    invEl.appendChild(empty);
    return;
  }
  for (const id of state.inv) {
    const item = ITEMS[id];
    const btn = document.createElement('button');
    btn.className = 'inv-item' + (selected === id ? ' selected' : '');
    btn.innerHTML = `<span class="inv-icon">${item.icon}</span><span class="inv-name">${item.name}</span>`;
    btn.title = item.blurb;
    btn.setAttribute('aria-label', item.name);
    btn.addEventListener('click', () => onInventory(id));
    invEl.appendChild(btn);
  }
}

function renderAll() {
  roomNameEl.textContent = ROOMS[state.room].name;
  objectiveEl.textContent = '★ ' + objective(state);
  drawScene(canvas, state);
  renderHotspots();
  renderInventory();
}

function onInventory(id) {
  sfx.click();
  if (id === 'torn-note') {
    showLine(readNote());
    return;
  }
  selected = selected === id ? null : id;
  showLine(selected
    ? { speaker: 'Tilda', text: `${ITEMS[id].name} selected — now click something in the scene to use it there.` }
    : { speaker: 'Tilda', text: `${ITEMS[id].name} put away.` });
  renderInventory();
}

function onHotspot(spotId) {
  const result = selected
    ? tryUseItem(state, selected, spotId)
    : useHotspot(state, spotId);
  selected = null;
  showLine(result.line);
  if (result.ok) sfx.success();
  else sfx.fail();
  if (result.openLock) openLock();
  if (result.win) showWin();
  renderAll();
}

// ---- combination lock (three dials, code 317) ----

const dialValues = [0, 0, 0];
function openLock() {
  dialValues[0] = 0;
  dialValues[1] = 0;
  dialValues[2] = 0;
  document.querySelectorAll('.dial').forEach((d, i) => {
    d.dataset.value = '0';
    d.textContent = '0';
  });
  lockEl.classList.remove('hidden');
  sfx.click();
}

function closeLock() {
  lockEl.classList.add('hidden');
}

document.querySelectorAll('.dial').forEach((dial, i) => {
  dial.addEventListener('click', () => {
    dialValues[i] = (dialValues[i] + 1) % 10;
    dial.dataset.value = String(dialValues[i]);
    dial.textContent = String(dialValues[i]);
    sfx.click();
  });
});
document.getElementById('lock-try').addEventListener('click', () => {
  const code = dialValues.join('');
  const result = tryDoorCode(state, code);
  showLine(result.line);
  if (result.ok) {
    sfx.win();
    closeLock();
    showLine(result.line);
  } else {
    sfx.fail();
  }
  renderAll();
});
document.getElementById('lock-close').addEventListener('click', () => {
  closeLock();
  sfx.click();
});

// ---- win screen ----

function showWin() {
  sfx.win();
  document.getElementById('win-clicks').textContent = String(state.clicks);
  document.getElementById('win-hints').textContent = String(state.hintsUsed);
  winEl.classList.remove('hidden');
}

document.getElementById('win-again').addEventListener('click', () => {
  Object.assign(state, freshState());
  selected = null;
  lookMode = false;
  winEl.classList.add('hidden');
  showLine(introLine());
  renderAll();
});

// ---- toolbar: hint, look, sound, restart ----

document.getElementById('btn-hint').addEventListener('click', () => {
  state.hintsUsed += 1;
  sfx.click();
  showLine({ speaker: 'Hint', text: nextHint(state) });
});
document.getElementById('btn-look').addEventListener('click', (e) => {
  lookMode = !lookMode;
  e.currentTarget.classList.toggle('active', lookMode);
  showLine(lookMode
    ? { speaker: 'Tilda', text: 'Looking closely now — click something to examine it.' }
    : { speaker: 'Tilda', text: 'Back to using things.' });
});
document.getElementById('btn-sound').addEventListener('click', (e) => {
  const muted = toggleMute();
  e.currentTarget.textContent = muted ? '🔇 Sound off' : '🔊 Sound on';
});
document.getElementById('btn-restart').addEventListener('click', () => {
  Object.assign(state, freshState());
  selected = null;
  winEl.classList.add('hidden');
  closeLock();
  showLine(introLine());
  renderAll();
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'h' || e.key === 'H') document.getElementById('btn-hint').click();
  else if (e.key === 'm' || e.key === 'M') document.getElementById('btn-sound').click();
  else if (e.key === 'r' || e.key === 'R') document.getElementById('btn-restart').click();
  else if (e.key === 'Escape') closeLock();
});

// Look mode: a click examines instead of using.
const realOnHotspot = onHotspot;
onHotspot = function onHotspotLook(spotId) {
  if (lookMode && !selected) {
    state.clicks += 1;
    sfx.click();
    showLine(lookLine(spotId, state));
    renderAll();
    return;
  }
  realOnHotspot(spotId);
};

// ---- boot ----

showLine(introLine());
if (shot) {
  stageShot(shot, state, ui);
  let painted = 0;
  const paint = () => {
    drawScene(canvas, state);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  };
  requestAnimationFrame(paint);
} else {
  renderAll();
  const loop = () => {
    drawScene(canvas, state);
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}
