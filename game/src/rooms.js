// rooms.js — the three connected rooms of Brindlewick and their hotspots.
// Coordinates are percentages of the scene area, so the layout scales.
// kind: 'pickup' | 'puzzle' | 'look' | 'exit' | 'npc'

export const ROOMS = {
  workshop: {
    name: "Tilda's Workshop",
    exits: { courtyard: 'door-courtyard' },
    hotspots: [
      { id: 'oil-can', kind: 'pickup', label: 'Oil can', x: 6, y: 58, w: 9, h: 16 },
      { id: 'button', kind: 'pickup', label: 'Shiny button', x: 30, y: 30, w: 7, h: 12 },
      { id: 'screwdriver', kind: 'pickup', label: 'Screwdriver', x: 44, y: 52, w: 7, h: 14 },
      { id: 'toolbox', kind: 'puzzle', label: 'Rusted toolbox', x: 18, y: 62, w: 14, h: 18 },
      { id: 'wall-clock', kind: 'look', label: 'Practice clock', x: 63, y: 12, w: 12, h: 20 },
      { id: 'workshop-window', kind: 'look', label: 'Rainy window', x: 82, y: 14, w: 14, h: 30 },
      { id: 'door-courtyard', kind: 'exit', label: 'To the courtyard', x: 88, y: 52, w: 10, h: 34 },
    ],
  },
  courtyard: {
    name: 'Market Courtyard',
    exits: { workshop: 'door-workshop', tower: 'tower-door' },
    hotspots: [
      { id: 'crow', kind: 'npc', label: 'Corvus the crow', x: 42, y: 30, w: 12, h: 18 },
      { id: 'fountain', kind: 'look', label: 'Dry fountain', x: 34, y: 52, w: 28, h: 22 },
      { id: 'notice-board', kind: 'look', label: 'Festival poster', x: 8, y: 22, w: 12, h: 24 },
      { id: 'plaque', kind: 'look', label: 'Brass plaque', x: 70, y: 44, w: 8, h: 12 },
      { id: 'tower-door', kind: 'exit', label: 'Tower door', x: 78, y: 30, w: 14, h: 44 },
      { id: 'door-workshop', kind: 'exit', label: 'Back to workshop', x: 2, y: 55, w: 9, h: 32 },
    ],
  },
  tower: {
    name: 'The Clock Tower',
    exits: { courtyard: 'tower-stairs' },
    hotspots: [
      { id: 'panel', kind: 'puzzle', label: 'Clock panel', x: 30, y: 18, w: 22, h: 26 },
      { id: 'gears', kind: 'puzzle', label: 'Great gears', x: 34, y: 46, w: 24, h: 24 },
      { id: 'crank', kind: 'pickup', label: 'Crank handle', x: 8, y: 40, w: 8, h: 16 },
      { id: 'winder', kind: 'puzzle', label: 'Winding socket', x: 62, y: 48, w: 10, h: 16 },
      { id: 'lever', kind: 'puzzle', label: 'Strike lever', x: 80, y: 44, w: 8, h: 26 },
      { id: 'tower-window', kind: 'look', label: 'Town below', x: 86, y: 10, w: 12, h: 26 },
      { id: 'tower-stairs', kind: 'exit', label: 'Stairs down', x: 2, y: 62, w: 10, h: 26 },
    ],
  },
};

/** The room a hotspot's exit leads to, or null when it is not an exit. */
export function exitTarget(roomId, spotId) {
  const room = ROOMS[roomId];
  if (!room) return null;
  for (const [target, exitSpot] of Object.entries(room.exits)) {
    if (exitSpot === spotId) return target;
  }
  return null;
}
