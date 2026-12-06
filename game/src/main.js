// The Star-Tide Mooring — entry point. The game fills the window
// with one canvas (1280 by 800 inside, scaled to fit) and runs on
// requestAnimationFrame. With ?shot=scene|play|end|title it paints one
// fixed frame instead, so screenshots are deterministic renders of the
// real game. Live play seeds its randomness from the clock.
import { VIEW_W, VIEW_H } from './config.js';
import { freshWorld } from './world.js';
import { drawScene } from './render.js';
import { installInput } from './input.js';
import { stageShot, SHOT_TIME } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const world = freshWorld();
installInput(canvas, world);

// The painted backdrop, loaded once. A staged shot waits for the load to
// settle (or fail, in which case the procedural scene stands in); live play
// starts at once and the painting appears the moment it is ready.
const bg = new Image();
bg.src = './assets/scene.jpg';
const bgSettled = bg.decode().then(() => true).catch(() => false);

function bgReady() {
  return bg.complete && bg.naturalWidth > 0 ? bg : null;
}

function fitCanvas() {
  const scale = Math.min(window.innerWidth / VIEW_W, window.innerHeight / VIEW_H);
  canvas.style.width = `${Math.floor(VIEW_W * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW_H * scale)}px`;
}

window.addEventListener('resize', fitCanvas);
fitCanvas();

function announce() {
  if (status) status.textContent = `The Star-Tide Mooring. ${world.dialogue}`;
}

if (shot) {
  // One staged frame: no animation loop, no sound, no randomness — but wait
  // for the backdrop first, so the shot shows the real scene.
  bgSettled.then(() => {
    stageShot(shot, world);
    drawScene(ctx, world, SHOT_TIME, bgReady());
    announce();
    window.__shotReady = true;
  });
} else {
  // requestAnimationFrame already hands us a clock in milliseconds; use it
  // straight as the scene time for pulses, glows and firefly drift.
  function frame(now) {
    drawScene(ctx, world, now, bgReady());
    announce();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
