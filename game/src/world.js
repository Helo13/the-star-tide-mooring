// The sky-dock, its signal puzzle and Maren's story. This module holds no
// DOM and no canvas: it is pure state, so the same rules run in the browser
// and in a headless check. The render module paints whatever this state says.
import { HOTSPOTS, LINES } from './config.js';

export const SCREENS = { TITLE: 'title', PLAY: 'play' };

export function freshWorld() {
  return {
    screen: SCREENS.TITLE,
    // What Maren carries. Both tools are in her bag from the start.
    inventory: ['oilcan', 'flint'],
    // Which inventory slot is picked up (null = hands empty).
    selected: null,
    // The mouse is over this hotspot id, or null.
    hover: null,
    // Puzzle flags.
    winchOiled: false,
    beaconLit: false,
    ferryCalled: false,
    won: false,
    // The line in the dialogue box.
    dialogue: LINES.intro,
    // Counts real interactions; the win banner shows it.
    moves: 0,
  };
}

export function hasItem(world, id) {
  return world.inventory.includes(id);
}

export function isHotspotAvailable(world, hotspot) {
  // All three dock fittings are always there to try; the puzzle is in
  // what Maren does with them, not in finding them.
  return true;
}

export function visibleHotspots(world) {
  return HOTSPOTS.filter((h) => isHotspotAvailable(world, h));
}

// Maren tries the hotspot. Returns the sound to play: 'click', 'collect',
// 'unlock', 'win' or 'none'.
export function clickHotspot(world, id) {
  if (world.screen !== SCREENS.PLAY) return 'none';
  if (world.won) return 'none';
  const hotspot = HOTSPOTS.find((h) => h.id === id);
  if (!hotspot || !isHotspotAvailable(world, hotspot)) return 'none';
  world.moves += 1;
  world.selected = null;

  if (id === 'winch') {
    if (world.winchOiled) {
      world.dialogue = 'The winch turns smoothly now. The ramp is down.';
      return 'click';
    }
    if (!hasItem(world, 'oilcan')) {
      world.dialogue = LINES.winchJammed;
      return 'click';
    }
    world.winchOiled = true;
    world.dialogue = LINES.winchOiled;
    return 'unlock';
  }
  if (id === 'brazier') {
    if (world.beaconLit) {
      world.dialogue = 'The emerald beacon burns steady against the fog.';
      return 'click';
    }
    if (!hasItem(world, 'flint')) {
      world.dialogue = LINES.brazierCold;
      return 'click';
    }
    world.beaconLit = true;
    world.dialogue = LINES.brazierLit;
    return 'collect';
  }
  if (id === 'bell') {
    if (!world.winchOiled) {
      world.dialogue = LINES.bellEarly;
      return 'click';
    }
    if (!world.beaconLit) {
      world.dialogue = LINES.bellNoBeacon;
      return 'click';
    }
    world.ferryCalled = true;
    world.won = true;
    world.dialogue = LINES.win;
    return 'win';
  }
  return 'none';
}

// Use the selected inventory item on a hotspot. The pairing has to match
// what the hotspot needs: using the wrong thing — or using anything on the
// bell, which takes no tool — answers kindly and puts the item away. A
// plain click (nothing selected) always just tries the spot, which is how
// most players will play.
export function useSelectedOn(world, id) {
  if (world.selected === null) return clickHotspot(world, id);
  const item = world.inventory[world.selected];
  const hotspot = HOTSPOTS.find((h) => h.id === id);
  if (!hotspot || !isHotspotAvailable(world, hotspot)) return 'none';
  if (hotspot.needs !== item) {
    world.dialogue = LINES.wrongUse;
    world.selected = null;
    return 'click';
  }
  return clickHotspot(world, id);
}

export function startGame(world) {
  world.screen = SCREENS.PLAY;
  world.dialogue = LINES.intro;
}

export function resetWorld(world) {
  const fresh = freshWorld();
  Object.assign(world, fresh, { screen: SCREENS.PLAY });
}

export function selectSlot(world, index) {
  if (index < 0 || index >= world.inventory.length) {
    world.selected = null;
    return;
  }
  world.selected = world.selected === index ? null : index;
}
