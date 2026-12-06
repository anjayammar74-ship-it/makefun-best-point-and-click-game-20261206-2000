// rooms.js — the three connected rooms and their hotspots.
// A hotspot is { id, x, y, w, h, label, kind }: x/y/w/h are percentages of
// the 1280x720 scene, so the buttons track the painting at any window size.
// kind is 'take' (pick up), 'talk', 'open', 'exit', 'look' or 'puzzle'.
// Exits connect the rooms: cottage <-> cliff <-> lamp room.

export const ROOM_ORDER = ['cottage', 'cliff', 'lamp'];

export const ROOMS = {
  cottage: {
    name: "Keeper's Cottage",
    blurb: 'Warm lamplight, the smell of the sea, and a cat on the good cushion.',
    exits: [{ id: 'exit-cliff', label: 'Out to the cliff path →', to: 'cliff', x: 2, y: 86, w: 20, h: 10 }],
    hotspots: [
      { id: 'pantry', x: 68, y: 14, w: 13, h: 10, label: 'Pantry shelf', kind: 'take' },
      { id: 'matches', x: 7, y: 20, w: 13, h: 9, label: 'Matches on the mantel', kind: 'take' },
      { id: 'barnaby', x: 44, y: 66, w: 13, h: 14, label: 'Barnaby the cat', kind: 'talk' },
      { id: 'cushion', x: 42, y: 74, w: 17, h: 9, label: 'Green cushion', kind: 'puzzle' },
      { id: 'drawer', x: 73, y: 52, w: 18, h: 13, label: 'Desk drawer', kind: 'puzzle' },
      { id: 'logbook', x: 74, y: 42, w: 13, h: 8, label: 'Logbook', kind: 'look' },
      { id: 'fireplace', x: 7, y: 30, w: 17, h: 34, label: 'Fireplace', kind: 'look' },
      { id: 'window', x: 40, y: 12, w: 20, h: 30, label: 'Storm window', kind: 'look' },
      { id: 'mira', x: 29, y: 62, w: 9, h: 26, label: 'Mira', kind: 'talk' },
    ],
  },
  cliff: {
    name: 'Cliff Path',
    blurb: 'Rain, black sea, and the dark tower. The door waits for its code.',
    exits: [
      { id: 'exit-cottage', label: '← Back to the cottage', to: 'cottage', x: 2, y: 86, w: 20, h: 10 },
      { id: 'exit-lamp', label: 'Up the tower stairs →', to: 'lamp', x: 76, y: 86, w: 20, h: 10 },
    ],
    hotspots: [
      { id: 'door', x: 72, y: 56, w: 10, h: 24, label: 'Tower door', kind: 'puzzle' },
      { id: 'plaque', x: 66, y: 60, w: 6, h: 13, label: 'Brass plaque', kind: 'look' },
      { id: 'sea', x: 2, y: 62, w: 34, h: 22, label: 'The black sea', kind: 'look' },
      { id: 'tower', x: 71, y: 18, w: 13, h: 34, label: 'Lighthouse tower', kind: 'look' },
      { id: 'mira', x: 40, y: 66, w: 9, h: 26, label: 'Mira', kind: 'talk' },
    ],
  },
  lamp: {
    name: 'Lamp Room',
    blurb: 'Glass, brass and salt air. The great lens waits for its light.',
    exits: [{ id: 'exit-cliff', label: '← Down the tower stairs', to: 'cliff', x: 2, y: 86, w: 20, h: 10 }],
    hotspots: [
      { id: 'lamp', x: 44, y: 30, w: 13, h: 32, label: 'The great lamp', kind: 'puzzle' },
      { id: 'lens', x: 38, y: 11, w: 24, h: 15, label: 'Fresnel lens', kind: 'puzzle' },
      { id: 'crank-socket', x: 54, y: 64, w: 8, h: 14, label: 'Brass crank socket', kind: 'puzzle' },
      { id: 'toolbox', x: 9, y: 62, w: 14, h: 16, label: 'Toolbox', kind: 'take' },
      { id: 'cupboard', x: 78, y: 50, w: 13, h: 28, label: 'Cupboard', kind: 'take' },
      { id: 'ship', x: 76, y: 16, w: 18, h: 36, label: 'SS Petrel, out at sea', kind: 'look' },
      { id: 'mira', x: 23, y: 66, w: 9, h: 26, label: 'Mira', kind: 'talk' },
    ],
  },
};

/** The room the player starts in. */
export const START_ROOM = 'cottage';

/** Hotspots of a room, exits included, for the hotspot layer. */
export function hotspotsOf(roomId) {
  const room = ROOMS[roomId];
  return [...room.hotspots, ...room.exits];
}
