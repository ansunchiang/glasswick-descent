// Deterministic seeded offscreen background painter (cached at startup, <100ms total).

var GW_BG_CACHE = {};

function getBackdropCanvas(key) {
  if (GW_BG_CACHE[key]) return GW_BG_CACHE[key];
  const cvs = document.createElement('canvas'); cvs.width = 1280; cvs.height = 800;
  paintBackdropScene(cvs.getContext('2d'), key, 1280, 800);
  GW_BG_CACHE[key] = cvs; return cvs;
}

function paintBackdropScene(ctx, key, W, H) {
  const rng = createRng('bg-' + key), act = GW_CONFIG.ACTS[key === 'act2' ? 1 : (key === 'act3' ? 2 : 0)];
  const [topC, midC, lowC, acc, gl] = ({
    shop: ['#19110b', '#311e12', '#1b120c', '#ffb84d', '#784c2a'],
    rest: ['#160d0c', '#2e1712', '#1a100c', '#ff8c38', '#804124'],
    reward: ['#14121e', '#292238', '#151824', '#f6c85f', '#4e6c8a'],
    event: ['#110e24', '#201b40', '#121324', '#b66bff', '#504687'],
    map: ['#05141d', '#0c2836', '#081b25', '#f5a63b', '#27687c'],
  })[key] || [act.bgTop, act.bgMid, act.bgLow, act.accent, act.glassTint];

  ctx.fillStyle = linGrad(ctx, 0, 0, 0, H, [0, topC, 0.56, midC, 1, lowC]); ctx.fillRect(0, 0, W, H);

  for (let i = 0; i < 6; i++) {
    const cx = 110 + i * 215 + (rng.next() - 0.5) * 24, aw = 148 + rng.next() * 30, at = 74 + (i % 2) * 24;
    ctx.fillStyle = 'rgba(2,10,16,0.34)'; ctx.beginPath(); ctx.moveTo(cx - aw * 0.5, 520); ctx.lineTo(cx - aw * 0.5, at + 76); ctx.quadraticCurveTo(cx, at - 38, cx + aw * 0.5, at + 76); ctx.lineTo(cx + aw * 0.5, 520); ctx.fill();
    ctx.fillStyle = linGrad(ctx, cx, at, cx, 490, [0, gl + '48', 0.55, acc + '1c', 1, 'rgba(6,20,28,0.06)']);
    ctx.beginPath(); ctx.moveTo(cx - aw * 0.38, 490); ctx.lineTo(cx - aw * 0.38, at + 88); ctx.quadraticCurveTo(cx, at - 14, cx + aw * 0.38, at + 88); ctx.lineTo(cx + aw * 0.38, 490); ctx.fill();
    ctx.strokeStyle = 'rgba(135,210,225,0.14)'; ctx.lineWidth = 2; ctx.stroke();
    for (let y = at + 115; y < 480; y += 72) { ctx.beginPath(); ctx.moveTo(cx - aw * 0.38, y); ctx.lineTo(cx + aw * 0.38, y); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(cx, at + 24); ctx.lineTo(cx, 490); ctx.stroke();
  }

  ctx.save(); ctx.globalCompositeOperation = 'screen';
  for (let i = 0; i < 4; i++) {
    const sx = 180 + i * 290 + rng.int(-36, 36);
    drawPoly(ctx, [[sx - 44, 0], [sx + 54, 0], [sx + 215, 540], [sx + 58, 540]], linGrad(ctx, sx, 0, sx + 140, 540, [0, (i % 2 ? gl : acc) + '28', 0.65, acc + '08', 1, 'rgba(0,0,0,0)']));
  }
  ctx.restore();

  for (let i = 0; i < 20; i++) {
    const sz = 16 + rng.next() * 40;
    ctx.save(); ctx.translate(rng.next() * W, 58 + rng.next() * 440); ctx.rotate(rng.next() * 3.14);
    drawPoly(ctx, [[0, -sz], [sz * 0.55, 0], [0, sz * 0.85], [-sz * 0.48, 0.1 * sz]], i % 3 ? gl + '1a' : acc + '14', 'rgba(185,235,245,0.11)', 1);
    ctx.restore();
  }

  if (key !== 'map') {
    const fy = key === 'title' ? 580 : 456;
    ctx.fillStyle = linGrad(ctx, 0, fy, 0, H, [0, 'rgba(14,42,54,0.72)', 0.28, 'rgba(7,20,29,0.92)', 1, 'rgba(4,11,16,0.98)']); ctx.fillRect(0, fy, W, H - fy);
    ctx.fillStyle = linGrad(ctx, 0, fy, W, fy, [0, 'rgba(92,224,230,0.05)', 0.28, acc + '58', 0.72, gl + '68', 1, 'rgba(92,224,230,0.05)']); ctx.fillRect(0, fy, W, 3);
    ctx.strokeStyle = 'rgba(120,210,225,0.07)'; ctx.lineWidth = 1;
    for (let x = -200; x <= W + 200; x += 120) { ctx.beginPath(); ctx.moveTo(640 + (x - 640) * 0.45, fy); ctx.lineTo(x, H); ctx.stroke(); }
  }
  if (/rest|shop|title|act3|reward/.test(key)) {
    ctx.fillStyle = radGrad(ctx, key === 'act3' ? 910 : 640, key === 'title' ? 370 : 310, 20, 400, [0, acc + '38', 0.55, acc + '12', 1, 'rgba(0,0,0,0)']); ctx.fillRect(0, 0, W, H);
  }
  for (let i = 0; i < 140; i++) { const a = 0.03 + rng.next() * 0.07; ctx.fillStyle = i % 3 ? `rgba(145,225,240,${a})` : `rgba(255,196,110,${a})`; ctx.fillRect(rng.next() * W, rng.next() * H, 2, 2); }
  ctx.fillStyle = radGrad(ctx, 640, 368, 358, 920, [0, 'rgba(0,0,0,0)', 1, 'rgba(2,7,11,0.66)']); ctx.fillRect(0, 0, W, H);
}
