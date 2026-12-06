// Every picture in the game, painted on canvas. The sky-dock itself is a
// painted backdrop (game/assets/scene.jpg, painted for this game) drawn
// over a procedural scene that stands in if the image cannot load; Maren,
// the winch and brazier states, the ferry and all the UI are drawn on top
// in code, so the game plays offline and a staged screenshot always paints
// the same frame. Hotspot positions match the painted backdrop.
import { VIEW_W, VIEW_H, SCENE_H, DIALOGUE_Y, DIALOGUE_H, INVENTORY_Y, INVENTORY_H, COLORS, HOTSPOTS, ITEMS, INVENTORY_SLOTS, MAREN } from './config.js';
import { hasItem, visibleHotspots } from './world.js';
import { scatter } from './rng.js';

const STARS = scatter(11, 90, 0, 0, 1280, 320, 8);
const CLOUDS = scatter(23, 16, 620, 430, 660, 130, 10);
const SPECKLES = scatter(41, 70, 0, 0, 1280, 560, 6);

// The painted backdrop is 1376 by 768; drawn to cover the 1280 by 560
// scene band it is 1280 wide and 714 tall, anchored at the top, so its
// lower part (the struts fading into cloud) is cut by the band's edge.
const BG_W = 1376;
const BG_H = 768;
const BG_SCALE = VIEW_W / BG_W;

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
}

function wrapText(ctx, text, maxW) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width > maxW && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

// ---- the painted backdrop ----

function drawBackdrop(ctx, bg) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, VIEW_W, SCENE_H);
  ctx.clip();
  ctx.drawImage(bg, 0, 0, VIEW_W, BG_H * BG_SCALE);
  ctx.restore();
}

// ---- the procedural fallback scene (also the layout the painting follows) ----

function drawSky(ctx, t) {
  const sky = ctx.createLinearGradient(0, 0, 0, SCENE_H);
  sky.addColorStop(0, COLORS.skyTop);
  sky.addColorStop(0.55, COLORS.skyMid);
  sky.addColorStop(1, COLORS.skyLow);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_W, SCENE_H);
  // Stars, twinkling gently; at the staged shot time they never change.
  for (const s of STARS) {
    const a = 0.35 + 0.55 * (0.5 + 0.5 * Math.sin(t / 600 + s.p));
    ctx.fillStyle = `rgba(255,255,240,${a})`;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.s * 1.8, 0, Math.PI * 2);
    ctx.fill();
  }
  // A small low moon over the cloud sea.
  ctx.fillStyle = '#f7ead0';
  ctx.beginPath();
  ctx.arc(1150, 92, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(247,234,208,0.25)';
  ctx.beginPath();
  ctx.arc(1150, 92, 44, 0, Math.PI * 2);
  ctx.fill();
}

function drawCloudSea(ctx, t) {
  // The sea of silver clouds the dock hangs over: slow billows that drift
  // a few pixels with the clock and always sit the same way in a shot.
  for (const c of CLOUDS) {
    const drift = Math.sin(t / 2400 + c.p) * 8;
    const g = ctx.createRadialGradient(c.x + drift, c.y, 4, c.x + drift, c.y, 90);
    g.addColorStop(0, 'rgba(201,203,224,0.85)');
    g.addColorStop(0.7, 'rgba(154,160,194,0.55)');
    g.addColorStop(1, 'rgba(110,115,152,0)');
    ctx.fillStyle = g;
    ellipse(ctx, c.x + drift, c.y, 110, 42);
    ctx.fill();
  }
  // A darker bank of cloud along the very bottom, so the pier stands out.
  const bank = ctx.createLinearGradient(0, 470, 0, SCENE_H);
  bank.addColorStop(0, 'rgba(110,115,152,0)');
  bank.addColorStop(1, 'rgba(70,74,100,0.75)');
  ctx.fillStyle = bank;
  ctx.fillRect(0, 470, VIEW_W, SCENE_H - 470);
}

function drawCliff(ctx) {
  // Dark basalt, rising out of the clouds on the left.
  ctx.fillStyle = COLORS.basalt;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(250, 0);
  ctx.lineTo(300, 180);
  ctx.lineTo(260, 380);
  ctx.lineTo(300, SCENE_H);
  ctx.lineTo(0, SCENE_H);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = COLORS.basaltLight;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(120, 0);
  ctx.lineTo(150, 200);
  ctx.lineTo(110, 420);
  ctx.lineTo(140, SCENE_H);
  ctx.lineTo(0, SCENE_H);
  ctx.closePath();
  ctx.fill();
  // Moss in the cracks.
  ctx.fillStyle = COLORS.moss;
  ellipse(ctx, 210, 120, 42, 16);
  ctx.fill();
  ellipse(ctx, 160, 300, 36, 13);
  ctx.fill();
  ellipse(ctx, 230, 470, 48, 15);
  ctx.fill();
  // Stone speckles.
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  for (const p of SPECKLES) {
    if (p.x < 300) ctx.fillRect(p.x, p.y, 2.4, 1.4);
  }
  // A weathered signpost nailed to the cliff: the dock's name.
  ctx.fillStyle = COLORS.plankDark;
  ctx.fillRect(96, 210, 10, 130);
  ctx.fillStyle = COLORS.plank;
  rr(ctx, 52, 196, 100, 34, 5);
  ctx.fill();
  ctx.fillStyle = '#2a2438';
  ctx.font = 'bold 11px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('STAR-TIDE', 102, 210);
  ctx.fillText('MOORING', 102, 224);
}

function drawPier(ctx) {
  // Plank walkway from the cliff out over the clouds.
  ctx.fillStyle = COLORS.plankDark;
  ctx.fillRect(230, 404, 1010, 46);
  ctx.fillStyle = COLORS.plank;
  for (let x = 236; x < 1240; x += 62) {
    ctx.fillRect(x, 408, 56, 38);
    ctx.strokeStyle = 'rgba(0,0,0,0.3)';
    ctx.lineWidth = 2;
    ctx.strokeRect(x, 408, 56, 38);
  }
  // Support struts disappearing into the cloud sea.
  ctx.fillStyle = COLORS.plankDark;
  for (const x of [420, 700, 980, 1180]) {
    ctx.beginPath();
    ctx.moveTo(x, 450);
    ctx.lineTo(x - 14, SCENE_H);
    ctx.lineTo(x + 14, SCENE_H);
    ctx.closePath();
    ctx.fill();
  }
  // Rope railing along the far edge.
  ctx.fillStyle = COLORS.slateDark;
  for (const x of [320, 520, 720, 920, 1120]) {
    ctx.fillRect(x - 4, 356, 8, 52);
  }
  ctx.strokeStyle = COLORS.rope;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(300, 364);
  ctx.quadraticCurveTo(420, 382, 520, 364);
  ctx.quadraticCurveTo(620, 382, 720, 364);
  ctx.quadraticCurveTo(820, 382, 920, 364);
  ctx.quadraticCurveTo(1020, 382, 1120, 364);
  ctx.stroke();
}

// The lowered ramp, once the winch is oiled: gangway planks swinging down
// from the pier's end toward the cloud sea. Drawn in both scene modes.
function drawRamp(ctx) {
  ctx.save();
  ctx.translate(1190, 460);
  ctx.rotate(0.42);
  ctx.fillStyle = COLORS.plank;
  for (let i = 0; i < 4; i += 1) {
    ctx.fillRect(-14, i * 34, 120, 28);
    ctx.strokeStyle = 'rgba(0,0,0,0.3)';
    ctx.lineWidth = 2;
    ctx.strokeRect(-14, i * 34, 120, 28);
  }
  ctx.restore();
}

// ---- the three dock fittings (procedural fallback; positions match the painting) ----

function drawArchAndBell(ctx, t) {
  // A stone arch by the cliff, with the bronze fog-bell hanging in it.
  const cx = 253;
  ctx.fillStyle = COLORS.basaltLight;
  ctx.fillRect(cx - 62, 200, 26, 230);
  ctx.fillRect(cx + 36, 200, 26, 230);
  ctx.beginPath();
  ctx.arc(cx, 200, 62, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = COLORS.basalt;
  ctx.beginPath();
  ctx.arc(cx, 200, 40, Math.PI, 0);
  ctx.fill();
  // The bell, swaying almost imperceptibly.
  const sway = Math.sin(t / 1400) * 0.02;
  ctx.save();
  ctx.translate(cx, 216);
  ctx.rotate(sway);
  ctx.strokeStyle = COLORS.rope;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 22);
  ctx.stroke();
  ctx.fillStyle = COLORS.brass;
  ctx.beginPath();
  ctx.moveTo(-26, 78);
  ctx.quadraticCurveTo(-26, 30, 0, 22);
  ctx.quadraticCurveTo(26, 30, 26, 78);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = COLORS.brassDark;
  ctx.fillRect(-28, 74, 56, 8);
  ctx.beginPath();
  ctx.arc(0, 86, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawWinch(ctx, world, t) {
  const x = 679;
  const y = 368;
  // The drum the chain winds on, and the gear beside it.
  ctx.fillStyle = COLORS.slateDark;
  ctx.fillRect(x - 70, y - 8, 140, 20);
  ctx.fillStyle = COLORS.brassDark;
  ctx.beginPath();
  ctx.arc(x - 30, y - 26, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = COLORS.brass;
  ctx.beginPath();
  ctx.arc(x - 30, y - 26, 22, 0, Math.PI * 2);
  ctx.fill();
  // Gear teeth.
  ctx.fillStyle = COLORS.brassDark;
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2 + (world.winchOiled ? t / 900 : 0.6);
    ctx.save();
    ctx.translate(x - 30 + Math.cos(a) * 26, y - 26 + Math.sin(a) * 26);
    ctx.rotate(a);
    ctx.fillRect(-3, -6, 6, 12);
    ctx.restore();
  }
  ctx.fillStyle = COLORS.slateDark;
  ctx.beginPath();
  ctx.arc(x - 30, y - 26, 7, 0, Math.PI * 2);
  ctx.fill();
  // The chain, hanging slack until the winch turns.
  ctx.strokeStyle = '#8a8f9e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + 40, y);
  ctx.lineTo(x + 40, y + 40);
  ctx.stroke();
  if (world.winchOiled) {
    // A fresh sheen of oil on the gear, and the chain taut to the ramp.
    ctx.strokeStyle = 'rgba(217,164,65,0.9)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x - 30, y - 26, 24, 0.4, 2.2);
    ctx.stroke();
    ctx.strokeStyle = '#8a8f9e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x + 40, y + 40);
    ctx.lineTo(x + 120, y + 44);
    ctx.stroke();
  } else {
    // Rust blooming on the seized gear.
    ctx.fillStyle = 'rgba(140,70,40,0.75)';
    ctx.beginPath();
    ctx.arc(x - 18, y - 34, 8, 0, Math.PI * 2);
    ctx.arc(x - 42, y - 14, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  // The crank handle.
  ctx.strokeStyle = COLORS.brassDark;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x - 30, y - 26);
  ctx.lineTo(x + 6, y - 52);
  ctx.stroke();
  ctx.fillStyle = COLORS.plankDark;
  ctx.beginPath();
  ctx.arc(x + 8, y - 54, 6, 0, Math.PI * 2);
  ctx.fill();
}

function drawBrazier(ctx, world, t) {
  const x = 1165;
  const y = 358;
  // Tripod legs.
  ctx.strokeStyle = '#23232e';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(x - 30, y + 46);
  ctx.lineTo(x, y - 6);
  ctx.lineTo(x + 30, y + 46);
  ctx.moveTo(x - 22, y + 46);
  ctx.lineTo(x - 6, y - 2);
  ctx.moveTo(x + 22, y + 46);
  ctx.lineTo(x + 6, y - 2);
  ctx.stroke();
  // The iron bowl.
  ctx.fillStyle = '#2e2e3a';
  ctx.beginPath();
  ctx.moveTo(x - 44, y - 6);
  ctx.quadraticCurveTo(x, y + 26, x + 44, y - 6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#454550';
  ctx.fillRect(x - 48, y - 12, 96, 8);
  if (world.beaconLit) {
    // Emerald flame, flickering, with a beam of light up through the fog.
    const flick = Math.sin(t / 170) * 3;
    const beam = ctx.createLinearGradient(x, y - 20, x, 60);
    beam.addColorStop(0, 'rgba(63,213,152,0.35)');
    beam.addColorStop(1, 'rgba(63,213,152,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(x - 26, y - 16);
    ctx.lineTo(x + 26, y - 16);
    ctx.lineTo(x + 10, 60);
    ctx.lineTo(x - 10, 60);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = COLORS.emerald;
    ctx.beginPath();
    ctx.ellipse(x, y - 26 + flick * 0.3, 16, 26 + flick, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#a9f5d2';
    ctx.beginPath();
    ctx.ellipse(x, y - 18, 8, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    const glow = ctx.createRadialGradient(x, y - 20, 8, x, y - 20, 190);
    glow.addColorStop(0, 'rgba(63,213,152,0.4)');
    glow.addColorStop(1, 'rgba(63,213,152,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 190, y - 210, 380, 380);
  } else {
    // Cold, damp embers: a dull grey heap with one faint coal.
    ctx.fillStyle = '#4a4a55';
    ellipse(ctx, x - 10, y - 8, 16, 6);
    ctx.fill();
    ellipse(ctx, x + 14, y - 8, 13, 5);
    ctx.fill();
    ctx.fillStyle = 'rgba(200,90,60,0.5)';
    ctx.beginPath();
    ctx.arc(x + 4, y - 10, 3, 0, Math.PI * 2);
    ctx.fill();
  }
}

// ---- state overlays for the painted backdrop ----

// The painted winch is already there; only its state changes: rust while
// seized, a golden sheen and a taut chain once Maren oils it.
function drawWinchState(ctx, world) {
  const gx = 679;
  const gy = 367;
  if (world.winchOiled) {
    ctx.strokeStyle = 'rgba(217,164,65,0.9)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(gx, gy, 26, 0.4, 2.2);
    ctx.stroke();
    ctx.strokeStyle = '#8a8f9e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(gx + 70, gy + 4);
    ctx.lineTo(gx + 150, gy + 8);
    ctx.stroke();
  } else {
    ctx.fillStyle = 'rgba(140,70,40,0.8)';
    ctx.beginPath();
    ctx.arc(gx - 12, gy - 8, 8, 0, Math.PI * 2);
    ctx.arc(gx + 12, gy + 12, 6, 0, Math.PI * 2);
    ctx.fill();
  }
}

// The painted brazier already burns with a small emerald flame, so the cold
// state hides its bright core behind drifting fog; the lit state paints
// Maren's own flame over it, beam and glow included.
function drawBrazierState(ctx, world, t) {
  const x = 1165;
  const y = 358;
  if (world.beaconLit) {
    const flick = Math.sin(t / 170) * 3;
    const beam = ctx.createLinearGradient(x, y - 20, x, 60);
    beam.addColorStop(0, 'rgba(63,213,152,0.35)');
    beam.addColorStop(1, 'rgba(63,213,152,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(x - 26, y - 16);
    ctx.lineTo(x + 26, y - 16);
    ctx.lineTo(x + 10, 60);
    ctx.lineTo(x - 10, 60);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = COLORS.emerald;
    ctx.beginPath();
    ctx.ellipse(x, y - 26 + flick * 0.3, 16, 26 + flick, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#a9f5d2';
    ctx.beginPath();
    ctx.ellipse(x, y - 18, 8, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    const glow = ctx.createRadialGradient(x, y - 20, 8, x, y - 20, 190);
    glow.addColorStop(0, 'rgba(63,213,152,0.4)');
    glow.addColorStop(1, 'rgba(63,213,152,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 190, y - 210, 380, 380);
  } else {
    // Fog drifting over the cold brazier: a soft dark puff that hides the
    // painted flame's bright core. Soft edges, so it reads as fog — the dock
    // is foggy — not as a lid; then the damp embers in the bowl below.
    const fog = ctx.createRadialGradient(x, y - 40, 6, x, y - 40, 58);
    fog.addColorStop(0, 'rgba(38,44,68,0.88)');
    fog.addColorStop(0.7, 'rgba(38,44,68,0.45)');
    fog.addColorStop(1, 'rgba(38,44,68,0)');
    ctx.fillStyle = fog;
    ctx.beginPath();
    ctx.arc(x, y - 40, 58, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#4a4a55';
    ellipse(ctx, x - 10, y - 6, 16, 6);
    ctx.fill();
    ellipse(ctx, x + 14, y - 6, 13, 5);
    ctx.fill();
    ctx.fillStyle = 'rgba(200,90,60,0.5)';
    ctx.beginPath();
    ctx.arc(x + 4, y - 8, 3, 0, Math.PI * 2);
    ctx.fill();
  }
}

// ---- Maren ----

function drawMaren(ctx, t) {
  const { x, feetY } = MAREN;
  const bob = Math.sin(t / 500) * 1.5;
  ctx.save();
  ctx.translate(x, feetY + bob * 0.3);
  // Boots.
  ctx.fillStyle = '#2e2a26';
  rr(ctx, -16, -14, 13, 14, 4);
  ctx.fill();
  rr(ctx, 4, -14, 13, 14, 4);
  ctx.fill();
  // Oversized slate-blue raincoat, flaring to the knees.
  ctx.fillStyle = COLORS.coat;
  ctx.beginPath();
  ctx.moveTo(-30, -12);
  ctx.quadraticCurveTo(-34, -80, -13, -98);
  ctx.lineTo(13, -98);
  ctx.quadraticCurveTo(34, -80, 30, -12);
  ctx.quadraticCurveTo(0, -4, -30, -12);
  ctx.closePath();
  ctx.fill();
  // Coat buttons and a belt.
  ctx.fillStyle = COLORS.brass;
  for (const by of [-84, -62, -40]) {
    ctx.beginPath();
    ctx.arc(0, by, 2.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = COLORS.coatDark;
  ctx.fillRect(-28, -30, 56, 7);
  // Arms: one holding the coat shut, one resting on the map bag.
  ctx.strokeStyle = COLORS.coatDark;
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-13, -90);
  ctx.quadraticCurveTo(-28, -64, -18, -44);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(13, -90);
  ctx.quadraticCurveTo(28, -70, 24, -52);
  ctx.stroke();
  // Head, hair and brass goggles pushed up on her forehead.
  ctx.fillStyle = COLORS.skin;
  ctx.beginPath();
  ctx.arc(0, -118, 19, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = COLORS.hair;
  ctx.beginPath();
  ctx.arc(0, -122, 20, Math.PI, 0);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(-18, -114, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(18, -114, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = COLORS.brass;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(-8, -132, 8, 0, Math.PI * 2);
  ctx.arc(8, -132, 8, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = 'rgba(180,220,255,0.75)';
  ctx.beginPath();
  ctx.arc(-8, -132, 5.5, 0, Math.PI * 2);
  ctx.arc(8, -132, 5.5, 0, Math.PI * 2);
  ctx.fill();
  // Eyes and a stubborn little smile.
  ctx.fillStyle = '#2a1c10';
  ctx.beginPath();
  ctx.arc(-7, -118, 2.2, 0, Math.PI * 2);
  ctx.arc(7, -118, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#7a4a3a';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(0, -110, 5, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  // Her bag of worn maps, hanging at her side.
  ctx.fillStyle = '#6b4a2e';
  rr(ctx, 26, -58, 26, 32, 4);
  ctx.fill();
  ctx.strokeStyle = COLORS.brassDark;
  ctx.lineWidth = 2;
  rr(ctx, 26, -58, 26, 32, 4);
  ctx.stroke();
  ctx.fillStyle = COLORS.parchment;
  ctx.fillRect(31, -54, 16, 10);
  ctx.restore();
}

// ---- the ferry ----

function drawFerry(ctx, world, t) {
  if (!world.ferryCalled) return;
  // The sky-ferry glides in from the right, out of the cloud sea: a wooden
  // hull under a striped balloon envelope, lanterns lit along its rail.
  const slide = Math.min(0.42, (t - 1200) / 6000 + 0.375);
  const x = 1280 - slide * 560;
  const y = 250 + Math.sin(t / 900) * 4;
  ctx.save();
  ctx.translate(x, y);
  // Balloon envelope.
  ctx.fillStyle = '#8a4a3a';
  ellipse(ctx, 0, -70, 120, 52);
  ctx.fill();
  ctx.fillStyle = '#a85a44';
  ellipse(ctx, -40, -70, 44, 52);
  ctx.fill();
  ellipse(ctx, 40, -70, 44, 52);
  ctx.fill();
  ctx.strokeStyle = COLORS.rope;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-80, -40);
  ctx.lineTo(-60, 10);
  ctx.moveTo(80, -40);
  ctx.lineTo(60, 10);
  ctx.moveTo(-20, -20);
  ctx.lineTo(-14, 10);
  ctx.moveTo(20, -20);
  ctx.lineTo(14, 10);
  ctx.stroke();
  // Hull.
  ctx.fillStyle = '#5d4326';
  ctx.beginPath();
  ctx.moveTo(-90, 10);
  ctx.lineTo(90, 10);
  ctx.lineTo(70, 44);
  ctx.lineTo(-70, 44);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = COLORS.plank;
  ctx.fillRect(-90, 10, 180, 8);
  // Lanterns along the rail.
  for (const lx of [-64, -32, 0, 32, 64]) {
    ctx.fillStyle = '#ffe9a3';
    ctx.beginPath();
    ctx.arc(lx, 26, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,233,163,0.25)';
    ctx.beginPath();
    ctx.arc(lx, 26, 11, 0, Math.PI * 2);
    ctx.fill();
  }
  // A small flag: the star-tide mark.
  ctx.strokeStyle = '#2a2438';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, -118);
  ctx.lineTo(0, -146);
  ctx.stroke();
  ctx.fillStyle = COLORS.emerald;
  ctx.beginPath();
  ctx.moveTo(0, -146);
  ctx.lineTo(26, -139);
  ctx.lineTo(0, -132);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// ---- fog, hotspots, dialogue, inventory ----

function drawFog(ctx, t) {
  // Thin wisps drifting across the pier — the fog Maren is fighting.
  ctx.fillStyle = 'rgba(201,203,224,0.14)';
  for (let i = 0; i < 5; i += 1) {
    const x = ((i * 280 + t / 28) % 1500) - 120;
    ellipse(ctx, x, 420 + (i % 2) * 40, 130, 22);
    ctx.fill();
  }
}

function drawHotspots(ctx, world, t) {
  for (const h of visibleHotspots(world)) {
    const pulse = 0.5 + 0.5 * Math.sin(t / 450);
    const hovered = world.hover === h.id;
    ctx.strokeStyle = hovered ? 'rgba(255,214,110,0.95)' : `rgba(255,214,110,${0.35 + pulse * 0.3})`;
    ctx.lineWidth = hovered ? 4 : 2.5;
    ctx.beginPath();
    ctx.arc(h.x, h.y, h.r * (hovered ? 1.0 : 0.92 + pulse * 0.06), 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = hovered ? 'rgba(255,214,110,0.16)' : `rgba(255,214,110,${0.05 + pulse * 0.04})`;
    ctx.fill();
    if (hovered) {
      ctx.font = 'bold 17px sans-serif';
      const w = ctx.measureText(h.label).width + 22;
      const bx = Math.min(Math.max(h.x - w / 2, 8), VIEW_W - w - 8);
      const by = h.y - h.r - 36;
      ctx.fillStyle = 'rgba(20,16,40,0.88)';
      rr(ctx, bx, by, w, 28, 8);
      ctx.fill();
      ctx.fillStyle = '#ffe9a3';
      ctx.textAlign = 'center';
      ctx.fillText(h.label, bx + w / 2, by + 19);
    }
  }
}

function drawDialogue(ctx, world) {
  ctx.fillStyle = COLORS.parchment;
  rr(ctx, 40, DIALOGUE_Y, VIEW_W - 80, DIALOGUE_H, 12);
  ctx.fill();
  ctx.strokeStyle = COLORS.parchmentDark;
  ctx.lineWidth = 2;
  rr(ctx, 40, DIALOGUE_Y, VIEW_W - 80, DIALOGUE_H, 12);
  ctx.stroke();
  ctx.fillStyle = '#8a5a33';
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('MAREN', 64, DIALOGUE_Y + 26);
  ctx.fillStyle = COLORS.ink;
  ctx.font = '20px Georgia, serif';
  const lines = wrapText(ctx, world.dialogue, VIEW_W - 170);
  lines.slice(0, 2).forEach((line, i) => {
    ctx.fillText(line, 64, DIALOGUE_Y + 56 + i * 26);
  });
}

function drawItemIcon(ctx, id, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  if (id === 'oilcan') {
    // Brass oil-can: round body, spout, handle.
    ctx.fillStyle = COLORS.brass;
    ctx.beginPath();
    ctx.ellipse(0, 2, 13, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = COLORS.brassDark;
    ctx.fillRect(-4, -12, 8, 8);
    ctx.beginPath();
    ctx.moveTo(10, -2);
    ctx.lineTo(20, -12);
    ctx.lineTo(23, -8);
    ctx.lineTo(13, 2);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = COLORS.brassDark;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(-10, -4, 7, Math.PI * 0.6, Math.PI * 1.6);
    ctx.stroke();
  } else if (id === 'flint') {
    // Ember-flint: a dark stone with an emerald spark.
    ctx.fillStyle = '#3a3a44';
    ctx.beginPath();
    ctx.moveTo(-12, 6);
    ctx.lineTo(-4, -10);
    ctx.lineTo(8, -12);
    ctx.lineTo(13, 2);
    ctx.lineTo(4, 10);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = COLORS.emerald;
    ctx.beginPath();
    ctx.arc(2, -2, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(63,213,152,0.35)';
    ctx.beginPath();
    ctx.arc(2, -2, 9, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawInventory(ctx, world) {
  ctx.fillStyle = COLORS.slateDark;
  rr(ctx, 40, INVENTORY_Y, VIEW_W - 80, INVENTORY_H, 12);
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  ctx.lineWidth = 2;
  rr(ctx, 40, INVENTORY_Y, VIEW_W - 80, INVENTORY_H, 12);
  ctx.stroke();
  ctx.fillStyle = '#e8c98a';
  ctx.font = 'bold 14px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText("MAREN'S BAG", 62, INVENTORY_Y + 24);
  for (let i = 0; i < INVENTORY_SLOTS; i += 1) {
    const x = 62 + i * 112;
    const y = INVENTORY_Y + 34;
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    rr(ctx, x, y, 96, 72, 8);
    ctx.fill();
    if (world.selected === i) {
      ctx.strokeStyle = '#ffe9a3';
      ctx.lineWidth = 3;
      rr(ctx, x, y, 96, 72, 8);
      ctx.stroke();
    }
    const item = world.inventory[i];
    if (item) {
      drawItemIcon(ctx, item, x + 48, y + 30, 1.5);
      ctx.fillStyle = '#f3e3bd';
      ctx.font = '13px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(ITEMS[item].name, x + 48, y + 62);
    }
  }
  ctx.fillStyle = 'rgba(243,227,189,0.75)';
  ctx.font = '15px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('Click a glowing spot to explore  •  1–2 pick a tool  •  M mute  •  R restart', VIEW_W - 62, INVENTORY_Y + 30);
  ctx.fillText(world.won ? 'The Star-Tide is coming home!' : 'Fix the signals before night falls.', VIEW_W - 62, INVENTORY_Y + 58);
}

function drawWinBanner(ctx, world) {
  if (!world.won) return;
  ctx.fillStyle = 'rgba(16,12,32,0.45)';
  ctx.fillRect(0, 0, VIEW_W, SCENE_H);
  ctx.fillStyle = '#f3e3bd';
  rr(ctx, 340, 150, 600, 170, 16);
  ctx.fill();
  ctx.strokeStyle = COLORS.brass;
  ctx.lineWidth = 4;
  rr(ctx, 340, 150, 600, 170, 16);
  ctx.stroke();
  ctx.fillStyle = '#8a5a33';
  ctx.font = 'bold 40px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('The ferry answers!', 640, 215);
  ctx.fillStyle = COLORS.ink;
  ctx.font = '20px Georgia, serif';
  ctx.fillText('The ramp is down, the beacon burns — the Star-Tide is coming home.', 640, 252);
  ctx.font = '17px sans-serif';
  ctx.fillText(`Finished in ${world.moves} moves — click anywhere to play again.`, 640, 288);
}

function drawTitle(ctx, world, t) {
  ctx.fillStyle = 'rgba(16,12,32,0.72)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = '#ffe9a3';
  ctx.font = 'bold 58px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('The Star-Tide', 640, 300);
  ctx.fillText('Mooring', 640, 366);
  ctx.fillStyle = '#f3e3bd';
  ctx.font = '22px Georgia, serif';
  ctx.fillText('A storybook point-and-click adventure on a forgotten sky-dock.', 640, 420);
  ctx.font = '19px sans-serif';
  const blink = 0.55 + 0.45 * Math.sin(t / 400);
  ctx.fillStyle = `rgba(243,227,189,${blink})`;
  ctx.fillText('Click anywhere to begin', 640, 496);
  ctx.fillStyle = 'rgba(243,227,189,0.8)';
  ctx.font = '16px sans-serif';
  ctx.fillText('Oil the winch, light the brazier, ring the fog-bell — and call the ferry home.', 640, 536);
  void world;
}

// ---- the frame ----

// `bg` is the painted backdrop image once it has loaded, or null: with it
// the scene is the painting plus state overlays; without it the game falls
// back to the fully procedural scene, so a missing image never breaks play.
export function drawScene(ctx, world, t, bg) {
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = '#141a33';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  if (bg) {
    drawBackdrop(ctx, bg);
    if (world.winchOiled) drawRamp(ctx);
    drawWinchState(ctx, world);
    drawBrazierState(ctx, world, t);
  } else {
    drawSky(ctx, t);
    drawCloudSea(ctx, t);
    drawCliff(ctx);
    drawPier(ctx);
    if (world.winchOiled) drawRamp(ctx);
    drawArchAndBell(ctx, t);
    drawWinch(ctx, world, t);
    drawBrazier(ctx, world, t);
  }
  drawMaren(ctx, t);
  drawFerry(ctx, world, t);
  drawFog(ctx, t);
  if (world.screen === 'play') drawHotspots(ctx, world, t);
  drawDialogue(ctx, world);
  drawInventory(ctx, world);
  drawWinBanner(ctx, world);
  if (world.screen === 'title') drawTitle(ctx, world, t);
}
