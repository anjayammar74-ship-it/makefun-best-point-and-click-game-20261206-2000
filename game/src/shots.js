// shots.js — screenshot staging for ?shot=start|courtyard|tower|win.
// Each shot plays the real game forward to a real, reachable state (the
// same functions a player uses), then leaves the dialogue, inventory and
// hotspots visible — so a screenshot is a true render of the game's code,
// not a mock-up. Unknown names fall back to the start shot.

import { inventoryAdd } from './items.js';
import { tryUseItem, useHotspot, tryDoorCode } from './puzzles.js';

/** Apply a staged state to `state`. `ui` carries the live callbacks. */
export function stageShot(name, state, ui) {
  // Staged pickups count as taken, so their scene hotspots vanish just as
  // they would after a real player picked them up.
  const SCENE_PICKUPS = ['oil-can', 'button', 'screwdriver', 'crank'];
  const give = (id) => {
    inventoryAdd(state.inv, id);
    if (SCENE_PICKUPS.includes(id)) state.taken[id] = true;
  };
  const use = (itemId, spotId) => tryUseItem(state, itemId, spotId);
  const click = (spotId) => useHotspot(state, spotId);

  // The full chain, shared by the later shots.
  const playToTowerDoor = () => {
    give('oil-can');
    give('button');
    give('screwdriver');
    use('oil-can', 'toolbox');
    click('toolbox');
    use('button', 'crow');
  };

  if (name === 'courtyard') {
    // Mid-game: toolbox open, crow traded, key in hand, at the tower door.
    playToTowerDoor();
    state.room = 'courtyard';
    ui.say({ speaker: 'Tilda', text: 'The tower key turns — the bolt slides back. Now the three dials: three bells, one owl, seven stars.' });
    const door = click('tower-door');
    if (door.openLock) ui.openLock();
    const dials = [...document.querySelectorAll('.dial')];
    '317'.split('').forEach((digit, i) => {
      if (dials[i]) {
        dials[i].dataset.value = digit;
        dials[i].textContent = digit;
      }
    });
    ui.renderAll();
    return;
  }

  if (name === 'tower') {
    // Late game: inside the tower, panel open, gear fitted, gears oiled.
    playToTowerDoor();
    click('tower-door');
    tryDoorCode(state, '317');
    state.room = 'tower';
    use('screwdriver', 'panel');
    use('brass-gear', 'gears');
    use('oil-can', 'gears');
    give('crank');
    ui.say({ speaker: 'Tilda', text: 'Gear fitted, gears oiled — the clock is whole again. Now the crank on the winder, then the lever.' });
    ui.renderAll();
    return;
  }

  if (name === 'win') {
    // The ending: wound, lever pulled, clock striking twelve.
    playToTowerDoor();
    click('tower-door');
    tryDoorCode(state, '317');
    state.room = 'tower';
    use('screwdriver', 'panel');
    use('brass-gear', 'gears');
    use('oil-can', 'gears');
    give('crank');
    use('crank', 'winder');
    const result = click('lever');
    ui.say(result.line);
    ui.renderAll();
    ui.showWin();
    return;
  }

  // 'start' (and anything else): the opening workshop, two items in hand.
  give('oil-can');
  give('button');
  ui.say({ speaker: 'Tilda', text: 'The town clock stopped at 11:47 and the midnight festival starts when it strikes twelve. I have one evening to wake it up again.' });
  ui.renderAll();
}
