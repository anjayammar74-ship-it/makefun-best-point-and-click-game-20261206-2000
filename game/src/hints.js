// hints.js — progressive hints: each press of the Hint button gives the next
// step of the current puzzle, never the whole solution at once. The hint
// always follows what the player has already done, so it never spoils a
// puzzle that is already solved.

/** The ordered hint ladder, one entry per puzzle stage. */
const HINT_LADDER = [
  'Barnaby will not leave his cushion for anything — except supper. Something in the pantry smells of fish.',
  'The cushion hides a small brass key. A key that size opens one thing in this cottage: the desk drawer.',
  'The drawer holds lamp oil — and the logbook says the tower door code is the year the lamp was first lit. Read the brass plaque by the tower door.',
  'The plaque says EST. 1847. Turn the dials on the tower door to 1-8-4-7.',
  'The great lamp is dry. Fill it with the oil can, then light it with the matches.',
  'The lamp burns, but its light is dim behind salt-filmed glass. The cupboard holds a clean rag.',
  'Lens clean, lamp lit — one thing left: the crank handle in the toolbox fits the brass socket beside the lens. Turn it, and Gull Rock shines again.',
];

/** Which rung of the ladder the player stands on, from the flags. */
export function hintStage(state) {
  if (state.flags.crankOn || state.flags.won) return HINT_LADDER.length;
  if (state.flags.lensClean) return 6;
  if (state.flags.lampLit) return 5;
  if (state.flags.doorOpen) return 4;
  if (state.flags.drawerOpen) return 3;
  if (state.flags.keyTaken) return 2;
  if (state.flags.catFed) return 1;
  return 0;
}

/** The next hint for the current stage, or a congratulation when done. */
export function nextHint(state) {
  const stage = hintStage(state);
  if (stage >= HINT_LADDER.length) {
    return { speaker: 'Mira', text: 'The light is turning and the Petrel is safe. Nothing left to hint at — well done, keeper.' };
  }
  return { speaker: 'Hint', text: HINT_LADDER[stage] };
}

/** The current objective line for the header, from the same stages. */
export function currentObjective(state) {
  if (state.flags.won) return 'The light is turning — the SS Petrel is safe!';
  const objectives = [
    'Objective: find a way to move Barnaby off his cushion.',
    'Objective: see what the cushion was hiding.',
    'Objective: open the desk drawer — and read the logbook.',
    'Objective: open the tower door on the cliff path.',
    'Objective: climb to the lamp room and fill the great lamp.',
    'Objective: light the lamp, then clean the salt-filmed lens.',
    'Objective: fit the crank and turn the lens.',
  ];
  return objectives[hintStage(state)];
}
