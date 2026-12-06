// puzzles.js — the four linked puzzles of the Midnight Clock.
// Pure logic over `state`: no DOM here, so the Node smoke test plays the
// whole chain through these same functions a player uses.
// Every function returns { ok, line, win? } where line is { speaker, text }.

import { inventoryAdd, inventoryRemove, readNote } from './items.js';
import { crowLine, lookLine, pickupLine, winLine } from './dialogue.js';
import { exitTarget } from './rooms.js';

export const DOOR_CODE = '317';

/** A fresh game state. */
export function freshState() {
  return {
    room: 'workshop',
    inv: [],
    taken: {},
    flags: {
      toolboxOiled: false,
      toolboxOpen: false,
      crowFed: false,
      boltUnlocked: false,
      doorOpen: false,
      panelOpen: false,
      gearFitted: false,
      gearsOiled: false,
      wound: false,
      won: false,
    },
    clicks: 0,
    hintsUsed: 0,
  };
}

/** Click a hotspot with nothing selected (or with Look mode handled by the UI). */
export function useHotspot(state, spotId) {
  state.clicks += 1;
  const f = state.flags;

  switch (spotId) {
    case 'toolbox':
      if (f.toolboxOpen) return ok('Tilda', 'The toolbox stands open — the gear and the note came from inside it.');
      if (f.toolboxOiled) {
        f.toolboxOpen = true;
        inventoryAdd(state.inv, 'brass-gear');
        inventoryAdd(state.inv, 'torn-note');
        return ok('Tilda', 'The oiled lid swings open! Inside: a brass gear — the clock\'s missing tooth — and a torn note with a rhyme on it.');
      }
      return ok('Tilda', 'Rusted shut. The flood last spring seized the lid solid. It needs oil before it will budge.');
    case 'crow':
      return { ok: true, line: crowLine(state) };
    case 'panel':
      if (f.panelOpen) return ok('Tilda', 'The panel hangs open, the empty gear socket waiting inside.');
      return ok('Tilda', 'The clock panel is screwed shut. Four flat-head screws — I need a screwdriver.');
    case 'gears':
      if (f.gearFitted) {
        return ok('Tilda', f.gearsOiled
          ? 'The gears gleam with fresh oil, meshed and ready.'
          : 'The gear is fitted, but the old gears grind dry. They need oil before they will turn.');
      }
      return ok('Tilda', 'The great gears, still as a held breath. One socket stands empty — a gear is missing.');
    case 'winder':
      if (f.wound) return ok('Tilda', 'The winder is wound tight. The clock is ready to strike.');
      return ok('Tilda', 'The winding socket. It needs the crank handle to turn it.');
    case 'lever':
      if (f.won) return { ok: true, line: winLine(), win: true };
      if (!f.gearFitted) return ok('Tilda', 'Not yet — the clock is missing a gear. Pulling the lever now would only strain the works.');
      if (!f.gearsOiled) return ok('Tilda', 'Not yet — the dry gears would seize. Oil them first.');
      if (!f.wound) return ok('Tilda', 'Not yet — the clock has no power wound in. The crank handle turns the winder.');
      f.won = true;
      return { ok: true, line: winLine(), win: true };
    case 'tower-door': {
      if (f.doorOpen) {
        state.room = 'tower';
        return ok('Tilda', 'Up the winding stair, into the clock room.');
      }
      if (!state.inv.includes('tower-key')) {
        return ok('Tilda', 'The tower door is locked, bolted from the outside. The key must be somewhere in town — Corvus collects shiny things.');
      }
      if (!f.boltUnlocked) {
        f.boltUnlocked = true;
        return { ok: true, line: { speaker: 'Tilda', text: 'The tower key turns — the bolt slides back with a clunk. Now the three dials on the lock. The plaque and the note agree: three bells, one owl, seven stars.' }, openLock: true };
      }
      return { ok: true, line: { speaker: 'Tilda', text: 'The bolt is open. Only the three dials stand between me and the clock.' }, openLock: true };
    }
    case 'door-courtyard':
      state.room = 'courtyard';
      return ok('Tilda', 'Out into the courtyard. Festival lanterns everywhere — and Corvus on his fountain, as always.');
    case 'door-workshop':
      state.room = 'workshop';
      return ok('Tilda', 'Back in my workshop. The smell of oil and rain.');
    case 'tower-stairs':
      state.room = 'courtyard';
      return ok('Tilda', 'Down the stairs, back to the courtyard.');
    default: {
      const target = exitTarget(state.room, spotId);
      if (target) {
        state.room = target;
        return ok('Tilda', 'On my way.');
      }
      if (['oil-can', 'button', 'screwdriver', 'crank'].includes(spotId) && !state.taken[spotId]) {
        state.taken[spotId] = true;
        inventoryAdd(state.inv, spotId);
        return { ok: true, line: pickupLine(spotId) };
      }
      if (['workshop-window', 'wall-clock', 'fountain', 'notice-board', 'plaque', 'tower-window'].includes(spotId)) {
        return { ok: true, line: lookLine(spotId, state) };
      }
      return ok('Tilda', 'Nothing to do there.');
    }
  }
}

/** Use a selected inventory item on a hotspot. */
export function tryUseItem(state, itemId, spotId) {
  state.clicks += 1;
  const f = state.flags;
  const has = state.inv.includes(itemId);
  if (!has) return ok('Tilda', 'I am not carrying that.');

  // The note is read, not used on things.
  if (itemId === 'torn-note') return { ok: true, line: readNote() };

  switch (spotId) {
    case 'toolbox':
      if (itemId === 'oil-can') {
        if (f.toolboxOpen) return ok('Tilda', 'The toolbox is already open.');
        if (f.toolboxOiled) return ok('Tilda', 'Already oiled — now lift the lid.');
        f.toolboxOiled = true;
        return ok('Tilda', 'Oil seeps into the rusted hinge. The lid should lift now.');
      }
      break;
    case 'crow':
      if (itemId === 'button') {
        if (f.crowFed) return ok('Tilda', 'Corvus already traded with me — he keeps his bargains.');
        f.crowFed = true;
        inventoryRemove(state.inv, 'button');
        inventoryAdd(state.inv, 'tower-key');
        return { ok: true, line: { speaker: 'Corvus', text: 'Caw! He snatches the button, does a delighted hop — and drops the heavy tower key at my feet. A fair trade, by crow law.' } };
      }
      return ok('Tilda', 'Corvus eyes it, unimpressed. He only trades for something shiny.');
    case 'panel':
      if (itemId === 'screwdriver') {
        if (f.panelOpen) return ok('Tilda', 'The panel is already open.');
        f.panelOpen = true;
        return ok('Tilda', 'Four screws, out one by one. The panel swings open — there is the empty gear socket.');
      }
      break;
    case 'gears':
      if (itemId === 'brass-gear') {
        if (!f.panelOpen) return ok('Tilda', 'The panel is still screwed shut — I cannot reach the gears yet.');
        if (f.gearFitted) return ok('Tilda', 'The gear is already fitted.');
        f.gearFitted = true;
        inventoryRemove(state.inv, 'brass-gear');
        return ok('Tilda', 'The brass gear slides into the empty socket and meshes with a satisfying click.');
      }
      if (itemId === 'oil-can') {
        if (!f.gearFitted) return ok('Tilda', 'Oil will not help yet — the mechanism is missing its gear.');
        if (f.gearsOiled) return ok('Tilda', 'Already oiled — the gears gleam.');
        f.gearsOiled = true;
        return ok('Tilda', 'Oil on every tooth. The gears turn smooth as butter now.');
      }
      break;
    case 'winder':
      if (itemId === 'crank') {
        if (!f.gearFitted || !f.gearsOiled) return ok('Tilda', 'Not yet — winding a dry, gearless clock would only grind it. Fit the gear and oil it first.');
        if (f.wound) return ok('Tilda', 'Already wound tight.');
        f.wound = true;
        return ok('Tilda', 'The crank turns, the weights rise, the clock drinks in power. It is ready to strike.');
      }
      break;
    default:
      break;
  }
  return ok('Tilda', 'That does not work there.');
}

/** Try the three-dial combination on the tower door. */
export function tryDoorCode(state, code) {
  state.clicks += 1;
  if (code === DOOR_CODE) {
    state.flags.doorOpen = true;
    state.room = 'tower';
    return { ok: true, line: { speaker: 'Tilda', text: 'Three — one — seven. The dials click, the door swings open, and the clock room waits above.' } };
  }
  return { ok: false, line: { speaker: 'Tilda', text: 'Nothing. The dials are wrong — the rhyme says three bells, one owl, seven stars.' } };
}

function ok(speaker, text) {
  return { ok: true, line: { speaker, text } };
}
