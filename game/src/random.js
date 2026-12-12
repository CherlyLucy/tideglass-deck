// Tideglass — seedable RNG (mulberry32 over a hashed string seed).
// Every run, map, shuffle and enemy intent flows from one of these, so a
// seed typed on the title screen (or ?seed= in the URL) replays the exact
// same descent. Screenshot scenes pin a seed for deterministic renders.

export function hashSeed(text) {
  let h = 2166136261 >>> 0;
  const s = String(text ?? 'tideglass');
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function makeRng(seedText) {
  let state = hashSeed(seedText) || 1;
  const rng = {
    get state() { return state; },
    next() {
      state = (state + 0x6d2b79f5) >>> 0;
      let t = state;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    },
    int(n) { return Math.floor(rng.next() * n); },
    range(lo, hi) { return lo + rng.int(hi - lo + 1); },
    chance(p) { return rng.next() < p; },
    pick(arr) { return arr[rng.int(arr.length)]; },
    shuffle(arr) {
      const a = arr.slice();
      for (let i = a.length - 1; i > 0; i--) {
        const j = rng.int(i + 1);
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    },
    // Weighted pick from [{w, ...}] entries.
    weighted(entries) {
      const total = entries.reduce((s, e) => s + e.w, 0);
      let roll = rng.next() * total;
      for (const e of entries) { roll -= e.w; if (roll <= 0) return e; }
      return entries[entries.length - 1];
    },
  };
  return rng;
}

// A short, pronounceable run seed for the title screen.
export function randomSeedText(rand = Math.random) {
  const a = ['salt', 'bell', 'tide', 'glass', 'moon', 'kelp', 'brine', 'vesper', 'low', 'deep'];
  const b = ['chart', 'tower', 'harbour', 'stair', 'choir', 'ledger', 'reef', 'lantern', 'crown', 'door'];
  return `${a[Math.floor(rand() * a.length)]}-${b[Math.floor(rand() * b.length)]}-${Math.floor(rand() * 900 + 100)}`;
}
