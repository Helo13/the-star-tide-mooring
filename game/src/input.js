// Mouse and keyboard for the attic. Clicks are hit-tested against the
// hotspots (in scene coordinates) and the inventory slots; the keyboard
// picks inventory items, mutes the sound and restarts the story.
import { VIEW_W, VIEW_H, INVENTORY_Y, INVENTORY_SLOTS } from './config.js';
import { clickHotspot, useSelectedOn, startGame, resetWorld, selectSlot, SCREENS, visibleHotspots as worldHotspots } from './world.js';
import { playClick, playCollect, playUnlock, playWin, toggleMute } from './audio.js';

function playSound(kind) {
  if (kind === 'collect') playCollect();
  else if (kind === 'unlock') playUnlock();
  else if (kind === 'win') playWin();
  else if (kind === 'click') playClick();
}

function toScene(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((clientX - rect.left) / rect.width) * VIEW_W,
    y: ((clientY - rect.top) / rect.height) * VIEW_H,
  };
}

export function installInput(canvas, world) {
  canvas.addEventListener('mousemove', (event) => {
    if (world.screen !== SCREENS.PLAY) {
      world.hover = null;
      return;
    }
    const p = toScene(canvas, event.clientX, event.clientY);
    world.hover = null;
    for (const h of worldHotspots(world)) {
      const dx = p.x - h.x;
      const dy = p.y - h.y;
      if (dx * dx + dy * dy <= h.r * h.r) {
        world.hover = h.id;
        break;
      }
    }
    canvas.style.cursor = world.hover ? 'pointer' : 'default';
  });

  canvas.addEventListener('click', (event) => {
    const p = toScene(canvas, event.clientX, event.clientY);
    if (world.screen === SCREENS.TITLE) {
      startGame(world);
      playClick();
      return;
    }
    if (world.won) {
      resetWorld(world);
      playClick();
      return;
    }
    // Inventory slots first: the strip is below the scene.
    if (p.y >= INVENTORY_Y + 34 && p.y <= INVENTORY_Y + 106) {
      for (let i = 0; i < INVENTORY_SLOTS; i += 1) {
        const x = 62 + i * 112;
        if (p.x >= x && p.x <= x + 96) {
          selectSlot(world, i);
          playClick();
          return;
        }
      }
    }
    for (const h of worldHotspots(world)) {
      const dx = p.x - h.x;
      const dy = p.y - h.y;
      if (dx * dx + dy * dy <= h.r * h.r) {
        const sound = world.selected === null ? clickHotspot(world, h.id) : useSelectedOn(world, h.id);
        playSound(sound);
        return;
      }
    }
  });

  window.addEventListener('keydown', (event) => {
    if (world.screen !== SCREENS.PLAY) return;
    if (event.key >= '1' && event.key <= String(INVENTORY_SLOTS)) {
      selectSlot(world, Number(event.key) - 1);
    } else if (event.key === 'Escape') {
      world.selected = null;
    } else if (event.key === 'm' || event.key === 'M') {
      toggleMute();
    } else if ((event.key === 'r' || event.key === 'R') && world.won) {
      resetWorld(world);
    }
  });
}

// (world.js never imports this module, so the import above is safe at the
// top; there is no circular import to work around.)
