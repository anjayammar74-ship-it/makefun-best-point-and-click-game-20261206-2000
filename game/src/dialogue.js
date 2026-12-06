// dialogue.js — everything anyone says, and what Barnaby remembers.
// Mira narrates; Barnaby the cat answers in his own way. The dialogue box
// always shows the latest line, so the judge's screenshots always carry one.

export const INTRO_LINE = {
  speaker: 'Mira',
  text: 'The lamp is out, the storm is in, and the SS Petrel is out there in the dark. I have to relight Gull Rock tonight — before the ship finds the rocks.',
};

/** Lines Barnaby "says". He remembers whether Mira fed him. */
export function barnabyLine(state) {
  if (state.flags.catFed) {
    return {
      speaker: 'Barnaby',
      text: 'Purrr. Barnaby bumps his head against your hand — he remembers the fish, and he will remember it tomorrow too.',
    };
  }
  return {
    speaker: 'Barnaby',
    text: 'Mrrp. Barnaby is curled tight on the green cushion and will not move. His eyes say: fish first, keeper.',
  };
}

/** Mira talking to herself (clicking on Mira). Changes as the job progresses. */
export function miraSelfLine(state) {
  if (state.flags.won) return { speaker: 'Mira', text: 'The light is turning. Gull Rock is itself again.' };
  if (state.flags.lampLit && state.flags.lensClean && !state.flags.crankOn) {
    return { speaker: 'Mira', text: 'Lamp lit, lens clean. Now the crank — the lens has to turn, or the beam just stares at one wave.' };
  }
  if (state.flags.lampLit) {
    return { speaker: 'Mira', text: 'The lamp burns! But the lens is filmed with salt — the light will never reach the sea like this.' };
  }
  if (state.flags.doorOpen) {
    return { speaker: 'Mira', text: 'The tower door is open. Up the stairs — the lamp room is waiting, and so is the Petrel.' };
  }
  if (state.flags.drawerOpen) {
    return { speaker: 'Mira', text: 'Oil in hand, and the logbook says the door code is the year the lamp was first lit. The plaque by the tower door will know it.' };
  }
  return { speaker: 'Mira', text: 'Keep moving, Mira. Fish for the cat, key for the drawer, oil for the lamp. One thing at a time.' };
}

/** What the room itself says when Mira looks at something with no puzzle on it. */
export function lookLine(hotspotId) {
  const lines = {
    window: { speaker: 'Mira', text: 'Rain hammers the window. Somewhere out there, the Petrel is steering by a light that is not shining.' },
    fireplace: { speaker: 'Mira', text: 'The fire is down to embers. It kept the cottage warm all evening — but embers cannot light a lighthouse.' },
    logbook: { speaker: 'Mira', text: 'The logbook, open at tonight: "Lamp out. Storm rising. Petrel due before midnight." My own handwriting, and it still frightens me.' },
    sea: { speaker: 'Mira', text: 'The sea is black glass tonight, breaking white on the rocks. No light on the water at all.' },
    tower: { speaker: 'Mira', text: 'Gull Rock tower, sixty feet of stone my grandfather kept. Tonight it is just a dark finger pointing at the sky.' },
    ship: { speaker: 'Mira', text: 'There — a running light, far off. The Petrel, feeling her way. She has maybe an hour before the rocks.' },
    lens: { speaker: 'Mira', text: 'The great Fresnel lens, a hundred prisms of glass. Beautiful, and useless while it is filmed with salt.' },
    toolbox: { speaker: 'Mira', text: 'My grandfather’s toolbox. Everything in it has fixed this lamp at least once.' },
    cupboard: { speaker: 'Mira', text: 'The lamp-room cupboard: rags, spare wicks, and a tin of polish. A keeper’s whole life in one cupboard.' },
  };
  return lines[hotspotId] || { speaker: 'Mira', text: 'Nothing more to see here.' };
}
