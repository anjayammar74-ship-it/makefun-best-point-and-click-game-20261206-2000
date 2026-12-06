// dialogue.js — every spoken line in "Tilda and the Midnight Clock".
// Lines are functions of the game state so the crow (and Tilda herself)
// remember what the player has already done.

export function introLine() {
  return {
    speaker: 'Tilda',
    text: 'The town clock stopped at 11:47 and the midnight festival starts when it strikes twelve. I have one evening to wake it up again.',
  };
}

export function lookLine(spotId, state) {
  const lines = {
    'workshop-window': 'Rain on the glass, and the square below already stringing up festival lanterns. No time to watch it.',
    'wall-clock': 'My little practice clock. Also stopped — at 11:47, just like the big one. Whatever stopped the tower stopped them all.',
    'toolbox': state.flags.toolboxOpen
      ? 'The toolbox stands open, its rusted lid finally beaten. The gear and the torn note came from inside.'
      : 'My toolbox, rusted shut after the flood last spring. Oil might free the lid.',
    'fountain': 'The old fountain, dry since the clock stopped. Corvus the crow treats it as his throne.',
    'notice-board': 'Festival poster: "MIDNIGHT BELLS — the town clock strikes twelve and the lanterns rise!" If it never strikes, there is no festival.',
    'plaque': 'A brass plaque by the tower door: "The tower door remembers the festival rhyme — three bells, one owl, seven stars."',
    'tower-window': 'From up here the whole town glitters with lanterns. They are all waiting on me.',
    'gears': state.flags.gearFitted
      ? 'The brass gear sits in the mechanism, meshed and true.'
      : 'The great gears, still as a held breath. One tooth is missing a gear entirely — there is an empty socket.',
    'winder': state.flags.wound
      ? 'The winder is wound tight. The clock is ready to strike.'
      : 'The winding socket. It needs the crank handle to turn it.',
    'lever': 'The strike lever. Pull it only when the clock is whole — gear fitted, gears oiled, winder wound.',
    'crow': state.flags.crowFed
      ? 'Corvus hops from foot to foot, pleased with himself. He already gave me the tower key — crows remember a kindness.'
      : 'Corvus the crow, eyeing anything shiny. He collects treasures and guards them like a tiny feathered dragon.',
  };
  return { speaker: 'Tilda', text: lines[spotId] ?? 'Nothing unusual there.' };
}

export function crowLine(state) {
  if (state.flags.crowFed) {
    return {
      speaker: 'Corvus',
      text: 'Caw! (Translation: the key was a fair trade, and I shall tell the other crows you are a friend of shiny things.)',
    };
  }
  return {
    speaker: 'Corvus',
    text: 'Caw! Caw! (He puffs up proudly and points his beak at the shiny button, then at the tower key glinting in his nest.)',
  };
}

export function pickupLine(itemId) {
  const lines = {
    'oil-can': 'Oil can, taken. It sloshes — still half full.',
    'button': 'A shiny brass button from my grandfather\'s coat. Corvus would trade his own tail feathers for something this bright.',
    'screwdriver': 'Screwdriver, taken. Flat head, good grip.',
    'crank': 'The winding crank, hanging on its hook. Heavy, honest iron.',
  };
  return { speaker: 'Tilda', text: lines[itemId] ?? 'Taken.' };
}

export function winLine() {
  return {
    speaker: 'Tilda',
    text: 'The clock strikes twelve — and every lantern in Brindlewick rises at once. The festival is saved, and I did it with oil, a gear, and one very bribed crow.',
  };
}
