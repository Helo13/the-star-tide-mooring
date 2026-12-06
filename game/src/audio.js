// Small synthesized sounds, made with the Web Audio API and nothing else:
// no audio file is loaded, so the game stays offline. The context is made
// lazily on the first player gesture (browsers block sound before that),
// and every call is guarded so a silent browser never breaks the game.
let ctx = null;
let muted = false;

function ensure() {
  if (ctx) {
    // Browsers often start the context suspended; resume it so the first
    // tone after a click actually sounds.
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  } catch {
    return null;
  }
  return ctx;
}

function tone(freq, at, dur, type, vol) {
  if (muted) return;
  const ac = ensure();
  if (!ac) return;
  try {
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, ac.currentTime + at);
    gain.gain.exponentialRampToValueAtTime(vol, ac.currentTime + at + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + at + dur);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(ac.currentTime + at);
    osc.stop(ac.currentTime + at + dur + 0.05);
  } catch {
    // Sound is decoration; a failure here must never stop the game.
  }
}

// A soft click for any hotspot press.
export function playClick() {
  tone(620, 0, 0.07, 'triangle', 0.08);
}

// Two rising notes when Mira picks something up.
export function playCollect() {
  tone(523.25, 0, 0.16, 'sine', 0.12);
  tone(783.99, 0.09, 0.22, 'sine', 0.12);
}

// A low wooden knock when the old chest opens.
export function playUnlock() {
  tone(180, 0, 0.12, 'square', 0.06);
  tone(392, 0.1, 0.18, 'triangle', 0.1);
}

// A warm little arpeggio when the lantern blazes and the fireflies come home.
export function playWin() {
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((n, i) => tone(n, i * 0.13, 0.5, 'sine', 0.12));
  tone(261.63, 0, 0.9, 'sine', 0.06);
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}
