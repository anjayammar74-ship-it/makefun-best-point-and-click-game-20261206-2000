// tests/smoke.mjs — scripted logic playthrough of the full puzzle chain,
// run in Node against the same modules the browser game uses.
// Usage: node tests/smoke.mjs
import { freshState, useHotspot, tryUseItem, tryDoorCode, DOOR_CODE } from '../game/src/puzzles.js';
import { inventoryAdd } from '../game/src/items.js';
import { nextHint } from '../game/src/hints.js';
import assert from 'node:assert/strict';

let pass = 0;
function check(name, fn) {
  fn();
  pass += 1;
  console.log(`ok ${pass} - ${name}`);
}

const s = freshState();

// --- wrong-order guards refuse correctly ---
check('toolbox closed before oil', () => {
  const r = useHotspot(s, 'toolbox');
  assert.equal(s.flags.toolboxOpen, false);
  assert.match(r.line.text, /Rusted shut/);
});
check('crow refuses a non-shiny item', () => {
  inventoryAdd(s.inv, 'oil-can');
  const r = tryUseItem(s, 'oil-can', 'crow');
  assert.equal(s.flags.crowFed, false);
  assert.match(r.line.text, /shiny/);
});
check('panel refuses without screwdriver use', () => {
  const r = useHotspot(s, 'panel');
  assert.equal(s.flags.panelOpen, false);
  assert.match(r.line.text, /screwdriver/);
});
check('lever refuses before the clock is whole', () => {
  const r = useHotspot(s, 'lever');
  assert.equal(s.flags.won, false);
  assert.match(r.line.text, /missing a gear/);
});
check('wrong door code refuses', () => {
  const r = tryDoorCode(s, '000');
  assert.equal(r.ok, false);
  assert.equal(s.flags.doorOpen, false);
});
check('hint points at the toolbox first', () => {
  assert.match(nextHint(s), /rusted|oil can/i);
});

// --- the winning chain, step by step ---
check('pick up oil can, button, screwdriver', () => {
  for (const id of ['oil-can', 'button', 'screwdriver']) {
    const r = useHotspot(s, id);
    assert.equal(r.ok, true);
    assert.ok(s.inv.includes(id), `${id} in inventory`);
  }
});
check('oil the toolbox, then open it', () => {
  const oiled = tryUseItem(s, 'oil-can', 'toolbox');
  assert.equal(s.flags.toolboxOiled, true);
  const opened = useHotspot(s, 'toolbox');
  assert.equal(s.flags.toolboxOpen, true);
  assert.ok(s.inv.includes('brass-gear'));
  assert.ok(s.inv.includes('torn-note'));
  assert.match(opened.line.text, /brass gear/);
});
check('feed the button to the crow, get the tower key', () => {
  const r = tryUseItem(s, 'button', 'crow');
  assert.equal(s.flags.crowFed, true);
  assert.ok(s.inv.includes('tower-key'));
  assert.ok(!s.inv.includes('button'), 'button is spent');
});
check('crow remembers being fed', () => {
  const r = useHotspot(s, 'crow');
  assert.match(r.line.text, /friend of shiny things/);
});
check('walk to the courtyard, unlock the bolt', () => {
  const r = useHotspot(s, 'door-courtyard');
  assert.equal(s.room, 'courtyard');
  const door = useHotspot(s, 'tower-door');
  assert.equal(s.flags.boltUnlocked, true);
  assert.equal(door.openLock, true);
});
check('door code is 317 from the rhyme', () => {
  assert.equal(DOOR_CODE, '317');
  const r = tryDoorCode(s, '317');
  assert.equal(r.ok, true);
  assert.equal(s.flags.doorOpen, true);
  assert.equal(s.room, 'tower');
});
check('crank will not wind a dry, gearless clock', () => {
  inventoryAdd(s.inv, 'crank');
  const r = tryUseItem(s, 'crank', 'winder');
  assert.equal(s.flags.wound, false);
  assert.match(r.line.text, /grind/);
});
check('screwdriver opens the panel, gear fits, oil follows', () => {
  assert.equal(tryUseItem(s, 'screwdriver', 'panel').ok, true);
  assert.equal(s.flags.panelOpen, true);
  const fit = tryUseItem(s, 'brass-gear', 'gears');
  assert.equal(s.flags.gearFitted, true);
  assert.ok(!s.inv.includes('brass-gear'), 'gear is spent');
  const oiled = tryUseItem(s, 'oil-can', 'gears');
  assert.equal(s.flags.gearsOiled, true);
  assert.match(oiled.line.text, /smooth as butter/);
});
check('wind with the crank, pull the lever, win', () => {
  const wound = tryUseItem(s, 'crank', 'winder');
  assert.equal(s.flags.wound, true);
  const won = useHotspot(s, 'lever');
  assert.equal(won.win, true);
  assert.equal(s.flags.won, true);
  assert.match(won.line.text, /strikes twelve/);
});
check('hint after winning says the festival is saved', () => {
  assert.match(nextHint(s), /strike lever|saved/i);
});

console.log(`\nSMOKE PASS: ${pass} checks, full chain fish-free, clicks=${s.clicks}`);
