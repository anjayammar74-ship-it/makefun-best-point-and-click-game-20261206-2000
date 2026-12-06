// items.js — the inventory: what Tilda can carry, and the operations on it.
// Pure data + pure functions, so the Node smoke test can drive them.

export const ITEMS = {
  'oil-can': { name: 'Oil Can', icon: '🛢️', blurb: 'Half full of fine clock oil.' },
  'button': { name: 'Brass Button', icon: '🔘', blurb: 'Shiny enough to bribe a crow.' },
  'screwdriver': { name: 'Screwdriver', icon: '🪛', blurb: 'Flat head, good grip.' },
  'brass-gear': { name: 'Brass Gear', icon: '⚙️', blurb: 'The missing gear of the town clock.' },
  'torn-note': { name: 'Torn Note', icon: '📜', blurb: 'A rhyme about the tower door.' },
  'tower-key': { name: 'Tower Key', icon: '🗝️', blurb: 'Heavy iron, from a crow\'s nest.' },
  'crank': { name: 'Crank Handle', icon: '🔧', blurb: 'Winds the great clock.' },
};

/** Add an item to the inventory (no duplicates). Returns true when added. */
export function inventoryAdd(inv, itemId) {
  if (!ITEMS[itemId] || inv.includes(itemId)) return false;
  inv.push(itemId);
  return true;
}

/** Remove an item from the inventory. Returns true when removed. */
export function inventoryRemove(inv, itemId) {
  const index = inv.indexOf(itemId);
  if (index === -1) return false;
  inv.splice(index, 1);
  return true;
}

/** Read the torn note aloud — the code clue, available whenever it is held. */
export function readNote() {
  return {
    speaker: 'Torn Note',
    text: '"Three bells at dusk, one owl at midnight, seven stars over the roof." Three dials on the tower door: 3 — 1 — 7.',
  };
}
