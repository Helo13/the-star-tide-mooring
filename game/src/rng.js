// A tiny seeded random generator (mulberry32) so the staged screenshot
// scenes always paint the same dust, speckles and fireflies, while live
// play gets a fresh seed from the clock.
export function makeRng(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// A fixed spread of points inside a rectangle, from a seed. Used for dust
// motes, wood speckles and the places fireflies drift between. `margin`
// keeps the points off the rectangle's edges (dust never touches the wall).
export function scatter(seed, count, x, y, w, h, margin = 0) {
  const rng = makeRng(seed);
  const points = [];
  for (let i = 0; i < count; i += 1) {
    points.push({
      x: x + margin + rng() * (w - margin * 2),
      y: y + margin + rng() * (h - margin * 2),
      s: 0.4 + rng() * 0.6,
      p: rng() * Math.PI * 2,
    });
  }
  return points;
}
