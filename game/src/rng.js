// Deterministic seeded PRNG (Mulberry32) used across map generation, shuffles, and procedural art.

function hashSeedString(s) {
  let h = 2166136261 >>> 0;
  const str = String(s || 'GW-1042');
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
  return h || 0x9e3779b9;
}

function createRng(seedInput) {
  let state = typeof seedInput === 'number' ? ((seedInput >>> 0) || 1) : hashSeedString(seedInput);
  function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  const int = (lo, hi) => lo + Math.floor(next() * (hi - lo + 1));
  const pick = a => (a && a.length ? a[Math.floor(next() * a.length)] : null);
  const shuffle = a => {
    const o = a.slice();
    for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(next() * (i + 1)), tmp = o[i]; o[i] = o[j]; o[j] = tmp; }
    return o;
  };
  return { next, int, pick, shuffle, fork: s => createRng(((state ^ hashSeedString(String(s))) >>> 0) || 7), getState: () => state >>> 0, setState: v => { state = (v >>> 0) || 1; } };
}

function generateRunSeedCode(salt) {
  const ch = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', r = createRng((salt || Date.now()) >>> 0);
  let out = 'GW-';
  for (let i = 0; i < 4; i++) out += ch[Math.floor(r.next() * ch.length)];
  return out;
}
