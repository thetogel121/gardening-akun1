// A tiny seeded random source so a staged screenshot and a fresh game
// always start from the same hills, clouds and butterflies.
export function createSeededRandom(seed) {
  let value = (seed >>> 0) || 1;
  return function nextRandom() {
    value = (value + 0x6d2b79f5) >>> 0;
    let t = value;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function pickFrom(random, list) {
  return list[Math.floor(random() * list.length) % list.length];
}

export function rangeRandom(random, low, high) {
  return low + random() * (high - low);
}
