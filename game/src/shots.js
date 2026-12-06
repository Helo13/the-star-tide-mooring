// The staged scenes behind ?shot=scene|play|end|title. Each one sets the
// world to a fixed, deterministic state — the same seed always paints the
// same frame — so a screenshot is a real render of the game, not a mockup.
// The cover (scene) shows everything the game is: the painted sky-dock,
// Maren, three usable hotspots, a dialogue line, and two tools in her bag.
import { LINES } from './config.js';
import { SCREENS } from './world.js';

// The seed the staged scenes promise in shots.json (seed=7). The scenes
// are deterministic by construction — the scatter seeds in render.js are
// fixed and every staged frame is painted at SHOT_TIME below — so the game
// never reads the seed back; it is there so a reader can reproduce a shot.
export const SHOT_SEED = 7;
// A fixed clock for staged frames, so glows and pulses never change either.
export const SHOT_TIME = 1200;

export function stageShot(name, world) {
  world.screen = SCREENS.PLAY;
  world.inventory = ['oilcan', 'flint'];
  world.selected = null;
  world.hover = null;
  world.winchOiled = false;
  world.beaconLit = false;
  world.ferryCalled = false;
  world.won = false;
  world.moves = 0;

  if (name === 'title') {
    world.screen = SCREENS.TITLE;
    world.dialogue = LINES.intro;
    return 'title';
  }
  if (name === 'play') {
    // Mid-story: the winch is oiled and the ramp is down, the beacon is
    // still cold. The brazier hotspot stays the next thing to try.
    world.winchOiled = true;
    world.dialogue = LINES.play;
    world.hover = 'brazier';
    world.moves = 1;
    return 'play';
  }
  if (name === 'end') {
    // The ending: the ramp is down, the beacon burns, the ferry answers.
    world.winchOiled = true;
    world.beaconLit = true;
    world.ferryCalled = true;
    world.won = true;
    world.dialogue = LINES.win;
    // No hover label here: the win banner covers the bell's label spot, and
    // the ferry and the burning beacon carry the shot on their own.
    world.hover = null;
    world.moves = 3;
    return 'end';
  }
  // The cover scene: both tools in the bag, the winch still seized, the
  // brazier still cold, the bell still waiting. The line is the intro.
  world.dialogue = LINES.intro;
  world.hover = 'winch';
  world.moves = 0;
  return 'scene';
}
