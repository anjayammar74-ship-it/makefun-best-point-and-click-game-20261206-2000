// puzzles.js — the four linked puzzles and the win.
// Every puzzle step is a small function that takes the state and answers
// { ok, line } — the line is what Mira says about it. The main loop only
// renders; all rules live here, so the walkthrough can be tested by calling
// these functions in order.
//
// The chain: fish -> Barnaby moves -> brass key -> drawer -> oil can +
// code clue -> plaque 1847 -> tower door -> lamp room -> oil + matches ->
// lamp lit -> rag -> clean lens -> crank -> the light turns (win).

import { ITEMS, inventoryAdd, inventoryHas, inventoryRemove } from './items.js';
import { barnabyLine, miraSelfLine } from './dialogue.js';

/** The tower door's combination, found on the brass plaque: EST. 1847. */
export const DOOR_CODE = '1847';

function line(speaker, text) {
  return { speaker, text };
}

/** Try to use `itemId` on `hotspotId`. Returns { handled, ok, line }. */
export function tryUseItem(state, itemId, hotspotId) {
  const item = ITEMS[itemId];
  if (!item) return { handled: false, ok: false, line: line('Mira', 'I am not carrying that.') };

  // Puzzle 1 — feed the cat.
  if (hotspotId === 'barnaby' && itemId === 'fish') {
    if (state.flags.catFed) return { handled: true, ok: false, line: line('Barnaby', 'Barnaby has already eaten. He blinks at you, full and smug.') };
    inventoryRemove(state.inv, 'fish');
    state.flags.catFed = true;
    return { handled: true, ok: true, line: line('Barnaby', 'Barnaby wolfs the fish, purrs like a small engine, and hops off the cushion. Something brass glints underneath.') };
  }

  // Puzzle 2 — the drawer takes the brass key.
  if (hotspotId === 'drawer' && itemId === 'brass-key') {
    if (state.flags.drawerOpen) return { handled: true, ok: false, line: line('Mira', 'The drawer is already open.') };
    inventoryRemove(state.inv, 'brass-key');
    state.flags.drawerOpen = true;
    inventoryAdd(state.inv, 'oil-can');
    return { handled: true, ok: true, line: line('Mira', 'The key turns! Inside: a can of lamp oil — and the logbook page: "Door code is the year the lamp was first lit."') };
  }

  // Puzzle 4a — fill the lamp with oil.
  if (hotspotId === 'lamp' && itemId === 'oil-can') {
    if (state.flags.lampFilled) return { handled: true, ok: false, line: line('Mira', 'The lamp is already full of oil.') };
    inventoryRemove(state.inv, 'oil-can');
    state.flags.lampFilled = true;
    return { handled: true, ok: true, line: line('Mira', 'Glug, glug. The lamp drinks the oil. Now it needs a flame.') };
  }

  // Puzzle 4b — light the filled lamp with matches.
  if (hotspotId === 'lamp' && itemId === 'matches') {
    if (state.flags.lampLit) return { handled: true, ok: false, line: line('Mira', 'The lamp is already burning.') };
    if (!state.flags.lampFilled) {
      return { handled: true, ok: false, line: line('Mira', 'The match flares and dies — the lamp is dry. It needs oil first.') };
    }
    inventoryRemove(state.inv, 'matches');
    state.flags.lampLit = true;
    return { handled: true, ok: true, line: line('Mira', 'The wick catches! Warm light fills the lamp room — but the lens is filmed with salt, and the beam is dim.') };
  }

  // Puzzle 4c — clean the salt-filmed lens with the rag.
  if (hotspotId === 'lens' && itemId === 'rag') {
    if (state.flags.lensClean) return { handled: true, ok: false, line: line('Mira', 'The lens already gleams.') };
    inventoryRemove(state.inv, 'rag');
    state.flags.lensClean = true;
    return { handled: true, ok: true, line: line('Mira', 'Stroke by stroke, the salt comes away. The prisms gleam — now the light can reach the sea.') };
  }

  // Puzzle 4d — fit the crank and turn the lens. This is the win.
  if (hotspotId === 'crank-socket' && itemId === 'crank') {
    if (state.flags.crankOn) return { handled: true, ok: false, line: line('Mira', 'The crank is already fitted.') };
    if (!state.flags.lampLit) {
      return { handled: true, ok: false, line: line('Mira', 'The crank fits — but there is no light to turn yet. The lamp first.') };
    }
    if (!state.flags.lensClean) {
      return { handled: true, ok: false, line: line('Mira', 'The crank fits — but the lens is still filmed with salt. Clean it first, or the beam will be a blur.') };
    }
    inventoryRemove(state.inv, 'crank');
    state.flags.crankOn = true;
    state.flags.won = true;
    return { handled: true, ok: true, win: true, line: line('Mira', 'The crank turns — the great lens swings round, and a blade of light sweeps the black sea. The Petrel will see it. She will see it!') };
  }

  return { handled: false, ok: false, line: line('Mira', `The ${item.name.toLowerCase()} does nothing here.`) };
}

/** Click a hotspot with no item selected: take / talk / open / look. */
export function useHotspot(state, hotspotId) {
  const f = state.flags;
  switch (hotspotId) {
    case 'pantry': {
      if (inventoryHas(state.inv, 'fish')) return { ok: false, line: line('Mira', 'The pantry is empty now — just the smell of dried fish.') };
      inventoryAdd(state.inv, 'fish');
      return { ok: true, line: line('Mira', 'A dried fish, from the pantry shelf. Somebody in this cottage will want this.') };
    }
    case 'matches': {
      if (inventoryHas(state.inv, 'matches') || f.lampLit) return { ok: false, line: line('Mira', 'The mantel is bare — just dust and a brass candlestick.') };
      inventoryAdd(state.inv, 'matches');
      return { ok: true, line: line('Mira', 'A box of matches. Dry, thank goodness.') };
    }
    case 'barnaby': return { ok: true, line: barnabyLine(state) };
    case 'cushion': {
      if (!f.catFed) return { ok: false, line: line('Mira', 'Barnaby is asleep on the cushion, and moving a sleeping cat is a crime in this house.') };
      if (f.keyTaken) return { ok: false, line: line('Mira', 'Just the cushion now, dented where Barnaby slept.') };
      f.keyTaken = true;
      inventoryAdd(state.inv, 'brass-key');
      return { ok: true, line: line('Mira', 'Under the cushion — a small brass key! Barnaby was sleeping on the answer all along.') };
    }
    case 'drawer': {
      if (f.drawerOpen) return { ok: false, line: line('Mira', 'The drawer stands open, empty but for the logbook page.') };
      return { ok: false, line: line('Mira', 'Locked. A small brass key would fit this — a very small one.') };
    }
    case 'door': {
      if (f.doorOpen) return { ok: true, line: line('Mira', 'The tower door stands open. Up the stairs to the lamp room.') };
      return { ok: false, needsLock: true, line: line('Mira', 'The tower door is locked with a brass combination dial. Four numbers. The logbook said: the year the lamp was first lit.') };
    }
    case 'plaque': {
      return { ok: true, line: line('Mira', 'The brass plaque reads: "GULL ROCK LIGHT — EST. 1847". Eighteen forty-seven. That must be the door code.') };
    }
    case 'lamp': {
      if (f.lampLit) return { ok: false, line: line('Mira', 'The lamp burns steady. What it needs now is a clean lens and a turning crank.') };
      if (f.lampFilled) return { ok: false, line: line('Mira', 'The lamp is full of oil. It only needs a flame — matches.') };
      return { ok: false, line: line('Mira', 'The great lamp is dark and dry. It needs oil, then a flame.') };
    }
    case 'lens': {
      if (f.lensClean) return { ok: false, line: line('Mira', 'The lens gleams, every prism clear.') };
      return { ok: false, line: line('Mira', 'The lens is filmed white with salt. A rag would cut through it — the cupboard keeps one.') };
    }
    case 'crank-socket': {
      if (f.crankOn) return { ok: false, line: line('Mira', 'The crank is fitted and the lens is turning.') };
      return { ok: false, line: line('Mira', 'A brass socket beside the lens, empty. A crank handle would fit here — the toolbox may hold one.') };
    }
    case 'toolbox': {
      if (inventoryHas(state.inv, 'crank') || f.crankOn) return { ok: false, line: line('Mira', 'The toolbox is open: spanners, wicks, and nothing else I need.') };
      inventoryAdd(state.inv, 'crank');
      return { ok: true, line: line('Mira', 'The crank handle! Heavy brass, worn smooth by my grandfather’s hands. It fits the socket by the lens.') };
    }
    case 'cupboard': {
      if (inventoryHas(state.inv, 'rag') || f.lensClean) return { ok: false, line: line('Mira', 'The cupboard holds spare wicks and polish — nothing else I need.') };
      inventoryAdd(state.inv, 'rag');
      return { ok: true, line: line('Mira', 'A clean rag, soft as a cloud. Just right for salt-filmed glass.') };
    }
    case 'mira': {
      return { ok: true, line: miraSelfLine(state) };
    }
    default:
      return { ok: false, line: null };
  }
}

/** Check a 4-digit code against the tower door. Returns true when it opens. */
export function tryDoorCode(state, code) {
  if (code === DOOR_CODE) {
    state.flags.doorOpen = true;
    return true;
  }
  return false;
}
