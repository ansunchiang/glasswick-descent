// Runtime WebAudio synthesizer: card whoosh, impacts, shatter chimes, ember crackle,
// echo chords, turn gong, victory phrase, and calm looping glass-spire ambience.

var GW_AUDIO = { ctx: null, master: null, muted: false, amb: false, noise: null };

function initAudioOnGesture() {
  if (GW_AUDIO.ctx) { if (GW_AUDIO.ctx.state === 'suspended') try { GW_AUDIO.ctx.resume(); } catch {} return; }
  const AC = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
  if (!AC) return;
  try {
    const ctx = new AC(), master = ctx.createGain();
    master.gain.value = GW_AUDIO.muted ? 0 : 0.34; master.connect(ctx.destination);
    GW_AUDIO.ctx = ctx; GW_AUDIO.master = master;
    const len = Math.floor(ctx.sampleRate * 0.5), buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0), rng = createRng('audio-seed');
    for (let i = 0; i < len; i++) d[i] = rng.next() * 2 - 1;
    GW_AUDIO.noise = buf;
    startSpireAmbience();
  } catch {}
}

function toggleAudioMute() {
  GW_AUDIO.muted = !GW_AUDIO.muted;
  if (GW_AUDIO.master && GW_AUDIO.ctx) GW_AUDIO.master.gain.setTargetAtTime(GW_AUDIO.muted ? 0 : 0.34, GW_AUDIO.ctx.currentTime, 0.03);
  return GW_AUDIO.muted;
}

function startSpireAmbience() {
  if (GW_AUDIO.amb || !GW_AUDIO.ctx || !GW_AUDIO.master) return;
  GW_AUDIO.amb = true;
  const ctx = GW_AUDIO.ctx, ag = ctx.createGain();
  ag.gain.value = 0.055; ag.connect(GW_AUDIO.master);
  [73.42, 110, 220].forEach((f, i) => {
    const o = ctx.createOscillator(), fl = ctx.createBiquadFilter(), g = ctx.createGain();
    o.type = i === 2 ? 'sine' : 'triangle'; o.frequency.value = f;
    fl.type = 'lowpass'; fl.frequency.value = 260 + i * 90; g.gain.value = i === 2 ? 0.16 : 0.35;
    o.connect(fl); fl.connect(g); g.connect(ag); o.start();
  });
  const lfo = ctx.createOscillator(), lg = ctx.createGain();
  lfo.frequency.value = 0.11; lg.gain.value = 0.022; lfo.connect(lg); lg.connect(ag.gain); lfo.start();
}

function playTone(f0, f1, dur, type, vol, del) {
  const ctx = GW_AUDIO.ctx; if (!ctx || !GW_AUDIO.master || GW_AUDIO.muted) return;
  const t = ctx.currentTime + (del || 0), o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type || 'sine'; o.frequency.setValueAtTime(f0, t);
  if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol || 0.2, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(GW_AUDIO.master); o.start(t); o.stop(t + dur + 0.02);
}

function playNoise(freq, q, dur, vol) {
  const ctx = GW_AUDIO.ctx; if (!ctx || !GW_AUDIO.master || !GW_AUDIO.noise || GW_AUDIO.muted) return;
  const t = ctx.currentTime, s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = GW_AUDIO.noise; fl.type = 'bandpass'; fl.frequency.setValueAtTime(freq, t); fl.Q.value = q || 2;
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol || 0.22, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(fl); fl.connect(g); g.connect(GW_AUDIO.master); s.start(t); s.stop(t + dur + 0.02);
}

function playGameSfx(name) {
  if (!GW_AUDIO.ctx || GW_AUDIO.muted) return;
  const sfx = {
    card: () => { playNoise(1100, 1.4, 0.11, 0.16); playTone(340, 520, 0.08, 'triangle', 0.08); },
    click: () => playTone(580, 740, 0.06, 'triangle', 0.12),
    hit: () => { playTone(170, 52, 0.14, 'sawtooth', 0.24); playNoise(650, 1.1, 0.1, 0.2); },
    player_hit: () => { playTone(125, 42, 0.22, 'sawtooth', 0.3); playNoise(320, 0.9, 0.18, 0.25); },
    ward: () => { playTone(587, 880, 0.22, 'sine', 0.16); playTone(1174, 1318, 0.18, 'triangle', 0.09, 0.04); },
    shatter: () => { playNoise(3600, 3.5, 0.18, 0.22); playTone(1568, 2093, 0.16, 'sine', 0.14); playTone(2349, 1760, 0.2, 'triangle', 0.11, 0.05); },
    kindle: () => { playNoise(1800, 2.2, 0.16, 0.18); playTone(280, 440, 0.14, 'sawtooth', 0.1); },
    echo: () => { playTone(523, 659, 0.28, 'sine', 0.15); playTone(784, 1046, 0.32, 'sine', 0.12, 0.07); },
    glow: () => { playTone(440, 660, 0.2, 'triangle', 0.16); playTone(880, 1108, 0.24, 'sine', 0.1, 0.04); },
    curse: () => playTone(210, 132, 0.26, 'sawtooth', 0.16),
    turn: () => { playTone(293, 220, 0.25, 'triangle', 0.16); playTone(440, 330, 0.22, 'sine', 0.1, 0.05); },
    kill: () => { playTone(160, 60, 0.32, 'sawtooth', 0.24); playNoise(1200, 1.5, 0.28, 0.22); },
    victory: () => [293.66, 369.99, 440, 587.33, 739.99].forEach((f, i) => playTone(f, f * 1.01, 0.42, 'triangle', 0.18, i * 0.09)),
    gold: () => { playTone(987, 1318, 0.12, 'sine', 0.14); playTone(1318, 1568, 0.16, 'sine', 0.12, 0.06); },
  };
  const fn = sfx[name] || (name === 'shard' ? sfx.shatter : (name === 'phase' ? sfx.kill : null));
  if (fn) fn();
}
