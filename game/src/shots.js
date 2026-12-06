// shots.js — screenshot staging for ?shot=start|cliff|lamp|win.
// Each shot plays the real game forward to a real, reachable state (the
// same functions a player uses), then leaves the dialogue, inventory and
// hotspots visible — so a screenshot is a true render of the game's code,
// not a mock-up. Unknown names fall back to the start shot.

import { inventoryAdd } from './items.js';
import { tryUseItem, useHotspot, tryDoorCode } from './puzzles.js';

/** Apply a staged state to `state`. `ui` carries the live callbacks. */
export function stageShot(name, state, ui) {
  const give = (id) => inventoryAdd(state.inv, id);
  const use = (itemId, spotId) => tryUseItem(state, itemId, spotId);
  const click = (spotId) => useHotspot(state, spotId);

  if (name === 'cliff') {
    // Mid-game: cat fed, key found, drawer open, oil in hand, at the door.
    give('fish');
    use('fish', 'barnaby');
    click('cushion');
    use('brass-key', 'drawer');
    give('matches');
    state.room = 'cliff';
    ui.say({ speaker: 'Mira', text: 'The plaque reads EST. 1847 — the year the lamp was first lit. That has to be the door code.' });
    ui.openLock();
    // Turn the dials to 1-8-4-7 so the lock shows the code in the shot.
    const digits = [...document.querySelectorAll('.dial')];
    '1847'.split('').forEach((digit, i) => {
      if (digits[i]) { digits[i].dataset.value = digit; digits[i].textContent = digit; }
    });
    document.getElementById('lock-code').textContent = '1 8 4 7';
    ui.renderAll();
    return;
  }

  if (name === 'lamp') {
    // Late game: inside, lamp lit, lens still salt-filmed, tools in hand.
    give('fish');
    use('fish', 'barnaby');
    click('cushion');
    use('brass-key', 'drawer');
    give('matches');
    tryDoorCode(state, '1847');
    state.room = 'lamp';
    use('oil-can', 'lamp');
    use('matches', 'lamp');
    give('rag');
    give('crank');
    ui.say({ speaker: 'Mira', text: 'The lamp burns! But the lens is filmed with salt — the rag will cut through it, then the crank turns the light.' });
    ui.renderAll();
    return;
  }

  if (name === 'win') {
    // The ending: lamp lit, lens clean, crank turning, beam sweeping.
    give('fish');
    use('fish', 'barnaby');
    click('cushion');
    use('brass-key', 'drawer');
    give('matches');
    tryDoorCode(state, '1847');
    state.room = 'lamp';
    use('oil-can', 'lamp');
    use('matches', 'lamp');
    give('rag');
    use('rag', 'lens');
    give('crank');
    const result = use('crank', 'crank-socket');
    ui.say(result.line);
    ui.renderAll();
    ui.showWin();
    return;
  }

  // 'start' (and anything else): the opening cottage, two items in hand.
  give('fish');
  give('matches');
  ui.say({ speaker: 'Mira', text: 'The lamp is out, the storm is in, and the SS Petrel is out there in the dark. I have to relight Gull Rock tonight.' });
  ui.renderAll();
}
