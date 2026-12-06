// items.js — every object Mira can carry, and the inventory itself.
// An item is { id, name, icon, blurb }: the icon is a drawn glyph (no files),
// the blurb is what Mira says when she picks it up.

export const ITEMS = {
  fish: {
    id: 'fish',
    name: 'Dried fish',
    icon: '🐟',
    blurb: 'A dried fish from the pantry. Barnaby would trade his favourite cushion for this.',
  },
  matches: {
    id: 'matches',
    name: 'Matches',
    icon: '🔥',
    blurb: 'A box of matches from the mantel. Dry, thank goodness — the storm got everything else wet.',
  },
  'brass-key': {
    id: 'brass-key',
    name: 'Brass key',
    icon: '🗝️',
    blurb: 'A small brass key, warm from where Barnaby slept on it. It must open the desk drawer.',
  },
  'oil-can': {
    id: 'oil-can',
    name: 'Oil can',
    icon: '🛢️',
    blurb: 'A can of lamp oil from the desk drawer, still heavy. The great lamp drinks this.',
  },
  rag: {
    id: 'rag',
    name: 'Clean rag',
    icon: '🧽',
    blurb: 'A soft rag from the lamp-room cupboard. The lens is filmed with salt — this will cut through it.',
  },
  crank: {
    id: 'crank',
    name: 'Crank handle',
    icon: '⚙️',
    blurb: 'The crank handle from the toolbox. It fits the brass socket beside the lens.',
  },
};

/** The inventory: an ordered list of item ids, plus which one is selected. */
export function createInventory() {
  return { items: [], selected: null };
}

export function inventoryHas(inv, id) {
  return inv.items.includes(id);
}

export function inventoryAdd(inv, id) {
  if (!inv.items.includes(id)) inv.items.push(id);
  return ITEMS[id];
}

export function inventoryRemove(inv, id) {
  inv.items = inv.items.filter((item) => item !== id);
  if (inv.selected === id) inv.selected = null;
}

export function inventorySelect(inv, id) {
  inv.selected = inv.selected === id ? null : id;
}

export function inventorySelectedItem(inv) {
  return inv.selected ? ITEMS[inv.selected] : null;
}
