// main.js — bootstrap and the game loop for "The Last Light of Gull Rock".
// Owns the state, builds the hotspot buttons over the painted canvas, wires
// clicks (mouse + keyboard), the combination lock, the win screen and the
// screenshot staging. All rules live in puzzles.js; all words in dialogue.js.

import { paintScene, SCENE_W, SCENE_H } from './art.js';
import { ROOMS, START_ROOM, hotspotsOf } from './rooms.js';
import { ITEMS, createInventory, inventoryHas, inventorySelect, inventorySelectedItem } from './items.js';
import { tryUseItem, useHotspot, tryDoorCode } from './puzzles.js';
import { INTRO_LINE, lookLine } from './dialogue.js';
import { nextHint, currentObjective } from './hints.js';
import { playClick, playSuccess, playError, playWin, setMuted, isMuted } from './audio.js';
import { stageShot } from './shots.js';

const $ = (id) => document.getElementById(id);

/** A fresh game state. */
export function createState() {
  return {
    room: START_ROOM,
    inv: createInventory(),
    flags: {
      catFed: false,
      keyTaken: false,
      drawerOpen: false,
      doorOpen: false,
      lampFilled: false,
      lampLit: false,
      lensClean: false,
      crankOn: false,
      won: false,
    },
    mode: 'use', // 'use' or 'look'
    clicks: 0,
    hintsUsed: 0,
    startedAt: Date.now(),
    wonAt: null,
    dialogue: { ...INTRO_LINE },
  };
}

const state = createState();
let lockOpen = false;

function say(line) {
  if (!line) return;
  state.dialogue = line;
  $('speaker').textContent = line.speaker;
  $('dialogue-text').textContent = line.text;
  $('status').textContent = `${line.speaker}: ${line.text}`;
}

function renderInventory() {
  const strip = $('inventory');
  strip.innerHTML = '';
  const selected = inventorySelectedItem(state.inv);
  if (state.inv.items.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'inv-empty';
    empty.textContent = 'Inventory is empty — click things in the scene to pick them up.';
    strip.appendChild(empty);
  }
  for (const id of state.inv.items) {
    const item = ITEMS[id];
    const slot = document.createElement('button');
    slot.type = 'button';
    slot.className = 'inv-slot' + (selected && selected.id === id ? ' selected' : '');
    slot.setAttribute('aria-pressed', selected && selected.id === id ? 'true' : 'false');
    slot.title = `${item.name} — ${item.blurb}`;
    slot.innerHTML = `<span class="inv-icon" aria-hidden="true">${item.icon}</span><span class="inv-name">${item.name}</span>`;
    slot.addEventListener('click', () => {
      inventorySelect(state.inv, id);
      const now = inventorySelectedItem(state.inv);
      playClick();
      if (now) say({ speaker: 'Mira', text: `${now.name} selected. ${now.blurb}` });
      else say({ speaker: 'Mira', text: 'Put away. What next?' });
      renderInventory();
      renderHintLine();
    });
    strip.appendChild(slot);
  }
  renderHintLine();
}

function renderHintLine() {
  const selected = inventorySelectedItem(state.inv);
  $('selected-line').textContent = selected
    ? `Holding: ${selected.name} — click something in the scene to use it on. Click the item again to put it away.`
    : state.mode === 'look'
      ? 'Look mode: clicks describe things instead of using them. Click the eye again to go back.'
      : 'Click a glowing spot to interact. Pick up items, then click an item and click a spot to use it there.';
}

function renderHeader() {
  const room = ROOMS[state.room];
  $('room-name').textContent = room.name;
  $('room-blurb').textContent = room.blurb;
  $('objective').textContent = currentObjective(state);
  const minutes = Math.floor((Date.now() - state.startedAt) / 60000);
  const seconds = Math.floor(((Date.now() - state.startedAt) % 60000) / 1000);
  $('clock').textContent = `⏱ ${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')} · ${state.clicks} clicks`;
}

function renderHotspots() {
  const layer = $('hotspots');
  layer.innerHTML = '';
  for (const spot of hotspotsOf(state.room)) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'hotspot' + (spot.id.startsWith('exit-') ? ' exit' : '');
    btn.style.left = `${spot.x}%`;
    btn.style.top = `${spot.y}%`;
    btn.style.width = `${spot.w}%`;
    btn.style.height = `${spot.h}%`;
    btn.setAttribute('aria-label', spot.label);
    btn.dataset.spot = spot.id;
    const tag = document.createElement('span');
    tag.className = 'hotspot-tag';
    tag.textContent = spot.label;
    btn.appendChild(tag);
    btn.addEventListener('click', () => onHotspot(spot));
    layer.appendChild(btn);
  }
}

function goTo(roomId) {
  if (!ROOMS[roomId]) return;
  // The tower stairs are locked until the door is open.
  if (roomId === 'lamp' && !state.flags.doorOpen) {
    say({ speaker: 'Mira', text: 'The tower door is locked. Four numbers stand between me and the lamp room.' });
    playError();
    return;
  }
  state.room = roomId;
  state.inv.selected = null;
  playClick();
  renderAll();
}

function onHotspot(spot) {
  state.clicks += 1;
  if (spot.id.startsWith('exit-')) {
    goTo(spot.to);
    return;
  }
  const selected = inventorySelectedItem(state.inv);
  if (state.mode === 'look' && !selected) {
    say(lookLine(spot.id));
    playClick();
    renderHeader();
    return;
  }
  if (selected) {
    const result = tryUseItem(state, selected.id, spot.id);
    if (result.handled) {
      say(result.line);
      if (result.ok) playSuccess();
      else playError();
      if (result.win) showWin();
      state.inv.selected = null;
      renderAll();
      return;
    }
    say({ speaker: 'Mira', text: `The ${selected.name.toLowerCase()} does nothing with the ${spot.label.toLowerCase()}.` });
    playError();
    renderAll();
    return;
  }
  const result = useHotspot(state, spot.id);
  if (result.needsLock) {
    openLock();
    say(result.line);
    renderAll();
    return;
  }
  if (result.line) say(result.line);
  if (result.ok) playSuccess();
  else playClick();
  renderAll();
}

function renderAll() {
  renderHeader();
  renderHotspots();
  renderInventory();
  $('look-toggle').textContent = state.mode === 'look' ? '👁 Looking — click to Use' : '👁 Look';
  $('look-toggle').setAttribute('aria-pressed', state.mode === 'look' ? 'true' : 'false');
}

// ---- the tower door combination lock ----

function openLock() {
  lockOpen = true;
  $('lock-panel').hidden = false;
  $('lock-code').textContent = '– – – –';
  document.querySelectorAll('.dial').forEach((dial) => { dial.dataset.value = '0'; dial.textContent = '0'; });
  $('lock-message').textContent = 'Four numbers — the year the lamp was first lit.';
}

function closeLock() {
  lockOpen = false;
  $('lock-panel').hidden = true;
}

function lockDigits() {
  return [...document.querySelectorAll('.dial')].map((dial) => dial.dataset.value).join('');
}

function wireLock() {
  document.querySelectorAll('.dial').forEach((dial) => {
    dial.addEventListener('click', () => {
      const value = (Number(dial.dataset.value) + 1) % 10;
      dial.dataset.value = String(value);
      dial.textContent = String(value);
      $('lock-code').textContent = lockDigits().split('').join(' ');
      playClick();
    });
  });
  $('lock-try').addEventListener('click', () => {
    state.clicks += 1;
    if (tryDoorCode(state, lockDigits())) {
      closeLock();
      say({ speaker: 'Mira', text: 'Click — the lock gives! 1847, the year the lamp was first lit. The tower door swings open.' });
      playSuccess();
      renderAll();
    } else {
      $('lock-message').textContent = `That is not the year. The dials read ${lockDigits()} — try again.`;
      $('lock-panel').classList.add('shake');
      setTimeout(() => $('lock-panel').classList.remove('shake'), 450);
      playError();
    }
  });
  $('lock-close').addEventListener('click', () => {
    closeLock();
    say({ speaker: 'Mira', text: 'The lock can wait. The code is out there somewhere — the logbook said it is a year.' });
  });
}

// ---- the win screen ----

function showWin() {
  state.wonAt = Date.now();
  playWin();
  const seconds = Math.round((state.wonAt - state.startedAt) / 1000);
  $('win-stats').textContent = `The light is turning in ${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')} — ${state.clicks} clicks, ${state.hintsUsed} hints.`;
  $('win-screen').hidden = false;
}

function hideWin() {
  $('win-screen').hidden = true;
}

// ---- paint loop ----

function startLoop() {
  const canvas = $('scene');
  const ctx = canvas.getContext('2d');
  const start = performance.now();
  function frame(now) {
    const time = (now - start) / 1000;
    paintScene(ctx, state, time);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  void SCENE_W;
  void SCENE_H;
}

function wireChrome() {
  $('hint-button').addEventListener('click', () => {
    state.hintsUsed += 1;
    state.clicks += 1;
    say(nextHint(state));
    playClick();
    renderHeader();
  });
  $('look-toggle').addEventListener('click', () => {
    state.mode = state.mode === 'look' ? 'use' : 'look';
    state.inv.selected = null;
    renderAll();
  });
  $('mute-button').addEventListener('click', () => {
    setMuted(!isMuted());
    $('mute-button').textContent = isMuted() ? '🔇 Sound off' : '🔊 Sound on';
  });
  $('restart-button').addEventListener('click', () => {
    const fresh = createState();
    Object.assign(state, fresh);
    state.inv = fresh.inv;
    hideWin();
    closeLock();
    say({ ...INTRO_LINE });
    renderAll();
  });
  $('play-again').addEventListener('click', () => {
    $('restart-button').click();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && lockOpen) closeLock();
    else if (event.key === 'h' || event.key === 'H') $('hint-button').click();
    else if (event.key === 'm' || event.key === 'M') $('mute-button').click();
    else if (event.key === 'r' || event.key === 'R') $('restart-button').click();
  });
  setInterval(renderHeader, 1000);
}

function boot() {
  wireChrome();
  wireLock();
  const shot = new URLSearchParams(window.location.search).get('shot');
  if (shot) stageShot(shot, state, { say, renderAll, showWin, openLock });
  else say({ ...INTRO_LINE });
  renderAll();
  startLoop();
}

document.addEventListener('DOMContentLoaded', boot);
