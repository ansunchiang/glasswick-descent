// Combat feel & juice: floating numbers, rising embers, shatter glass bursts, trails, shake, turn banners.

function createEffectsManager() {
  const rng = createRng('ember-fx-particles'), ambient = [];
  for (let i = 0; i < 40; i++) {
    ambient.push({ x: rng.next() * 1280, y: rng.next() * 800, vx: (rng.next() - 0.5) * 14, vy: -(10 + rng.next() * 22), r: 1.5 + rng.next() * 2.5, alpha: 0.25 + rng.next() * 0.55, warm: i % 3 !== 0, phase: rng.next() * 6.28 });
  }
  return { rng, ambient, floats: [], sparks: [], trails: [], banner: null, shakeTime: 0, shakeStrength: 0, time: 0 };
}

function spawnFloatingText(fx, x, y, text, color, big, hold) {
  fx.floats.push({ x: x + (fx.rng.next() - 0.5) * 20, y, vy: hold ? -10 : (big ? -56 : -42), text: String(text), color: color || '#f7eedc', size: big ? 36 : 23, life: 0, maxLife: hold || (big ? 1.15 : 0.95) });
}

function spawnBurstParticles(fx, x, y, color, count, shard) {
  for (let i = 0; i < (count || 12); i++) {
    const a = fx.rng.next() * 6.28, sp = 65 + fx.rng.next() * 195;
    fx.sparks.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 45, size: shard ? (5 + fx.rng.next() * 8) : (2.5 + fx.rng.next() * 4.5), rot: fx.rng.next() * 6.28, vrot: (fx.rng.next() - 0.5) * 10, color: color || '#ffae42', shard: !!shard, life: 0, maxLife: 0.4 + fx.rng.next() * 0.45 });
  }
}

function spawnCardTrail(fx, sx, sy, ex, ey, color) { fx.trails.push({ sx, sy, ex, ey, color: color || '#ffae42', life: 0, maxLife: 0.24 }); }
function showTurnBanner(fx, text, subtext, color) { fx.banner = { text, subtext: subtext || '', color: color || '#ffae42', life: 0, maxLife: 0.85 }; }
function triggerScreenShake(fx, str) { fx.shakeStrength = Math.max(fx.shakeStrength, str || 8); fx.shakeTime = Math.max(fx.shakeTime, 0.24); }

function updateEffects(fx, dt, mult) {
  const s = dt * (mult || 1); fx.time += dt;
  for (const a of fx.ambient) {
    a.x += (a.vx + Math.sin(fx.time * 1.1 + a.phase) * 9) * dt; a.y += a.vy * dt;
    if (a.y < -10) { a.y = 810; a.x = fx.rng.next() * 1280; }
    if (a.x < -10) a.x = 1290; else if (a.x > 1290) a.x = -10;
  }
  fx.floats = fx.floats.filter(f => { f.life += s; f.y += f.vy * s; f.vy *= Math.pow(0.32, s); return f.life < f.maxLife; });
  fx.sparks = fx.sparks.filter(p => { p.life += s; p.x += p.vx * s; p.y += p.vy * s; p.vy += 300 * s; p.rot += p.vrot * s; return p.life < p.maxLife; });
  fx.trails = fx.trails.filter(t => { t.life += s; return t.life < t.maxLife; });
  if (fx.banner) { fx.banner.life += s; if (fx.banner.life >= fx.banner.maxLife) fx.banner = null; }
  if (fx.shakeTime > 0) { fx.shakeTime = Math.max(0, fx.shakeTime - dt); if (!fx.shakeTime) fx.shakeStrength = 0; }
}

function getShakeOffset(fx) {
  if (!fx || fx.shakeTime <= 0) return { x: 0, y: 0 };
  const amp = fx.shakeStrength * (fx.shakeTime / 0.24);
  return { x: Math.sin(fx.time * 75) * amp, y: Math.cos(fx.time * 92) * amp * 0.7 };
}

function renderAmbientEmbers(ctx, fx) {
  for (const a of fx.ambient) {
    const g = a.alpha * (0.65 + 0.35 * Math.sin(fx.time * 2.5 + a.phase));
    drawDisc(ctx, a.x, a.y, a.r, a.warm ? `rgba(255,178,72,${g.toFixed(2)})` : `rgba(110,224,240,${(g * 0.7).toFixed(2)})`);
  }
}

function renderForegroundEffects(ctx, fx) {
  ctx.save();
  for (const tr of fx.trails) {
    const t = tr.life / tr.maxLife, cx = tr.sx + (tr.ex - tr.sx) * t, cy = tr.sy + (tr.ey - tr.sy) * t - Math.sin(t * Math.PI) * 70;
    ctx.strokeStyle = tr.color; ctx.globalAlpha = 1 - t; ctx.lineWidth = 6 * (1 - t);
    ctx.beginPath(); ctx.moveTo(tr.sx, tr.sy); ctx.quadraticCurveTo((tr.sx + tr.ex) * 0.5, Math.min(tr.sy, tr.ey) - 90, cx, cy); ctx.stroke();
    drawDisc(ctx, cx, cy, 8 * (1 - t * 0.5), '#fff6dc');
  }
  for (const p of fx.sparks) {
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.max(0, 1 - p.life / p.maxLife);
    if (p.shard) drawPoly(ctx, [[0, -p.size], [p.size * 0.6, 0], [0, p.size * 0.9], [-p.size * 0.5, 0]], p.color, '#e8fcff', 1);
    else drawDisc(ctx, 0, 0, p.size, p.color);
    ctx.restore();
  }
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (const f of fx.floats) {
    const t = f.life / f.maxLife, pop = t < 0.14 ? 0.8 + (t / 0.14) * 0.32 : 1;
    ctx.save(); ctx.translate(f.x, f.y); ctx.scale(pop, pop); ctx.globalAlpha = Math.max(0, Math.min(1, t < 0.72 ? 1 : (1 - t) / 0.28));
    ctx.font = `bold ${f.size}px Georgia, serif`; ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(5,14,20,0.92)';
    ctx.strokeText(f.text, 0, 0); ctx.fillStyle = f.color; ctx.fillText(f.text, 0, 0); ctx.restore();
  }
  if (fx.banner) {
    const b = fx.banner, t = b.life / b.maxLife, by = 228;
    ctx.globalAlpha = Math.max(0, Math.min(1, t < 0.18 ? t / 0.18 : (t > 0.78 ? (1 - t) / 0.22 : 1)));
    const bg = ctx.createLinearGradient(200, by, 1080, by);
    bg.addColorStop(0, 'rgba(6,18,26,0)'); bg.addColorStop(0.22, 'rgba(6,18,26,0.92)'); bg.addColorStop(0.78, 'rgba(6,18,26,0.92)'); bg.addColorStop(1, 'rgba(6,18,26,0)');
    ctx.fillStyle = bg; ctx.fillRect(160, by, 960, 72);
    ctx.strokeStyle = b.color; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(280, by); ctx.lineTo(1000, by); ctx.moveTo(280, by + 72); ctx.lineTo(1000, by + 72); ctx.stroke();
    drawText(ctx, b.text, 640, by + (b.subtext ? 27 : 36), 'bold 30px Georgia, serif', b.color);
    if (b.subtext) drawText(ctx, b.subtext, 640, by + 54, '18px Georgia, serif', '#d7e6ec');
  }
  ctx.restore();
}
