// hints.js — progressive hints: only the next step, never the whole solution.
// The hint follows the furthest unsolved step of the chain.

export function nextHint(state) {
  const f = state.flags;
  if (!f.toolboxOpen) {
    return f.toolboxOiled
      ? 'The toolbox is oiled — lift its lid and see what is inside.'
      : 'Something in my workshop is rusted shut. The oil can on the bench might free it.';
  }
  if (!f.crowFed) {
    return 'Corvus the crow guards the tower key, and he loves shiny things. The brass button would tempt him.';
  }
  if (!f.doorOpen) {
    return f.boltUnlocked
      ? 'The bolt is open. The dials want the festival rhyme: three bells, one owl, seven stars.'
      : 'The tower door needs its key first — then the three dials.';
  }
  if (!f.panelOpen) return 'The clock panel is screwed shut. My screwdriver is on the workshop tool rack.';
  if (!f.gearFitted) return 'Fit the brass gear from the toolbox into the empty socket behind the panel.';
  if (!f.gearsOiled) return 'Dry gears would seize. The oil can again — on the gears this time.';
  if (!f.wound) return 'The crank handle hangs on the tower wall. Fit it to the winder and turn.';
  return 'Everything is ready. Pull the strike lever and let the clock sing.';
}

/** One-line objective shown under the room name. */
export function objective(state) {
  const f = state.flags;
  if (f.won) return 'The clock strikes twelve — the festival is saved!';
  if (f.wound) return 'Pull the strike lever.';
  if (f.gearsOiled) return 'Wind the clock with the crank.';
  if (f.gearFitted) return 'Oil the gears.';
  if (f.doorOpen) return 'Repair the clock: open the panel.';
  if (f.boltUnlocked) return 'Turn the dials: 3 — 1 — 7.';
  if (f.crowFed) return 'Unlock the tower door with the key.';
  if (f.toolboxOpen) return 'Trade something shiny with Corvus the crow.';
  return 'Open the rusted toolbox.';
}
