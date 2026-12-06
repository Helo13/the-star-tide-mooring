// The Star-Tide Mooring — shared constants.
// A storybook point-and-click adventure: Maren Vesper, a young cartographer,
// is stranded on a forgotten sky-dock above a sea of silver clouds. The
// last automated ferry stalled in the fog; only the old signal system can
// call a ship before night. All art is drawn procedurally on canvas; no
// image or sound asset is loaded from anywhere, so the game plays offline.

export const VIEW_W = 1280;
export const VIEW_H = 800;

// The scene itself lives in the top band; dialogue and inventory sit below.
export const SCENE_H = 560;
export const DIALOGUE_Y = 568;
export const DIALOGUE_H = 96;
export const INVENTORY_Y = 672;
export const INVENTORY_H = 120;

// Deep indigo shadows and weathered slate, warm amber brass and emerald fire.
export const COLORS = {
  skyTop: '#141a33',
  skyMid: '#232c52',
  skyLow: '#3a3f6b',
  cloudLight: '#c9cbe0',
  cloudMid: '#9aa0c2',
  cloudDark: '#6e7398',
  basalt: '#2e2a33',
  basaltLight: '#453f4d',
  moss: '#4a6b4a',
  slate: '#4a5468',
  slateDark: '#333c4d',
  plank: '#7a5a38',
  plankDark: '#5d4326',
  rope: '#c9b183',
  brass: '#d9a441',
  brassDark: '#9c6f22',
  emerald: '#3fd598',
  emeraldDark: '#1f8f66',
  parchment: '#f3e3bd',
  parchmentDark: '#d9bd85',
  ink: '#2a2438',
  coat: '#3f5a7a',
  coatDark: '#2e435e',
  skin: '#e8b98a',
  hair: '#6b4a2e',
};

// Hotspots: what the player can click on the dock. `needs` names the
// inventory item that unlocks the hotspot; '' means it works on its own.
// Positions match the painted backdrop (game/assets/scene.jpg), which the
// procedural fallback scene is also laid out around.
export const HOTSPOTS = [
  // The stone arch and its bronze bell, by the cliff — needs nothing, but
  // the ferry only comes once the ramp is down and the beacon burns.
  { id: 'bell', label: 'Bronze Fog-Bell', x: 253, y: 242, r: 56, needs: '' },
  // The gear winch mid-pier — needs the oil-can.
  { id: 'winch', label: 'Rusted Winch', x: 679, y: 368, r: 60, needs: 'oilcan' },
  // The iron brazier at the pier's end — needs the ember-flint.
  { id: 'brazier', label: 'Signal Brazier', x: 1165, y: 358, r: 56, needs: 'flint' },
];

// Inventory items. Maren carries both from the start — they are in her bag.
export const ITEMS = {
  oilcan: { name: 'Brass Oil-Can', hint: 'Oil for a seized machine' },
  flint: { name: 'Ember-Flint', hint: 'An emerald spark for damp fuel' },
};

export const INVENTORY_SLOTS = 2;

// Maren Vesper, the player character, standing on the pier deck.
export const MAREN = { x: 470, feetY: 455, height: 150 };

// Dialogue lines Maren says as the story moves.
export const LINES = {
  intro: "Salt and gears—this dock hasn't seen a spark or a drop of grease in twenty winters.",
  winchJammed: 'The gears are seized with rust. This winch needs oil before it turns.',
  winchOiled: 'There — the chain runs free, and the ramp swings down to the clouds.',
  brazierCold: 'Cold, damp embers. No spark in this fog without the flint.',
  brazierLit: 'Emerald fire! The beacon burns straight through the fog.',
  bellEarly: "The bell's rope hangs still. The ferry won't come until the ramp is down and the beacon burns.",
  bellNoBeacon: 'The ramp is down, but the fog is blind. Light the beacon first.',
  win: 'Listen — the ferry answers. The Star-Tide is coming home.',
  wrongUse: "That doesn't belong there.",
  play: 'The ramp is down. Now the brazier — the fog needs a light to follow.',
};
