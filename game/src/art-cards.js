// Shared canvas primitives, overflow-guarded text layout, and procedural card renderer for all 81 cards.

if (typeof window !== 'undefined') window.__GW_TEXT_CLIPS = 0;

function fontOf(sz, sans, norm) { return `${norm ? '' : 'bold '}${sz}px ${sans ? 'system-ui, sans-serif' : 'Georgia, serif'}`; }

function linGrad(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (let i = 0; i < stops.length; i += 2) g.addColorStop(stops[i], stops[i + 1]);
  return g;
}

function radGrad(ctx, x, y, r0, r1, stops) {
  const g = ctx.createRadialGradient(x, y, r0, x, y, r1);
  for (let i = 0; i < stops.length; i += 2) g.addColorStop(stops[i], stops[i + 1]);
  return g;
}

function drawRoundRect(ctx, x, y, w, h, r) {
  const d = Math.min(r || 8, w * 0.5, h * 0.5);
  ctx.beginPath(); ctx.moveTo(x + d, y); ctx.arcTo(x + w, y, x + w, y + h, d);
  ctx.arcTo(x + w, y + h, x, y + h, d); ctx.arcTo(x, y + h, x, y, d); ctx.arcTo(x, y, x + w, y, d); ctx.closePath();
}

function drawBox(ctx, x, y, w, h, r, fill, stroke, lw) {
  drawRoundRect(ctx, x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 2; ctx.stroke(); }
}

function drawDisc(ctx, x, y, r, fill, stroke, lw) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 2; ctx.stroke(); }
}

function drawPoly(ctx, pts, fill, stroke, lw) {
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 2; ctx.stroke(); }
}

function drawText(ctx, s, x, y, font, fill, align, base) {
  ctx.font = font; ctx.fillStyle = fill; ctx.textAlign = align || 'center'; ctx.textBaseline = base || 'middle';
  ctx.fillText(String(s), x, y);
}

function drawFittedText(ctx, text, x, y, maxW, sz, wt, fam) {
  const str = String(text || ''), w = wt || 'bold', f = fam || 'Georgia, serif';
  ctx.font = `${w} ${sz}px ${f}`;
  while (sz > 11 && ctx.measureText(str).width > maxW) { sz--; ctx.font = `${w} ${sz}px ${f}`; }
  if (ctx.measureText(str).width > maxW + 2 && typeof window !== 'undefined') window.__GW_TEXT_CLIPS++;
  ctx.fillText(str, x, y); return sz;
}

function drawWrappedText(ctx, text, x, y, maxW, maxH, sz, lh, col, align) {
  const words = String(text || '').split(/\s+/).filter(Boolean);
  let lines = [];
  for (let a = 0; a < 5; a++) {
    ctx.font = `${sz}px Georgia, serif`; lines = []; let cur = '';
    for (const w of words) { const t = cur ? cur + ' ' + w : w; if (ctx.measureText(t).width <= maxW || !cur) cur = t; else { lines.push(cur); cur = w; } }
    if (cur) lines.push(cur);
    if (!maxH || lines.length * lh <= maxH || sz <= 14) break;
    sz--; lh = Math.max(15, lh - 1.5);
  }
  if (maxH && lines.length * lh > maxH + 4 && typeof window !== 'undefined') window.__GW_TEXT_CLIPS++;
  ctx.fillStyle = col || '#f7eedc'; ctx.textAlign = align || 'center'; ctx.textBaseline = 'top';
  const sy = maxH ? y + Math.max(0, (maxH - lines.length * lh) * 0.42) : y;
  lines.forEach((l, i) => ctx.fillText(l, x, sy + i * lh));
  return lines.length;
}

function getCardPalette(fam) {
  return {
    ember: { bg1: '#401810', bg2: '#1b0b09', rim: '#ff8a38', glow: 'rgba(255,122,46,0.55)' },
    glass: { bg1: '#0f3847', bg2: '#081b24', rim: '#5ce0e6', glow: 'rgba(92,224,230,0.52)' },
    echo: { bg1: '#172b57', bg2: '#0b1429', rim: '#7db4ff', glow: 'rgba(125,180,255,0.52)' },
    curse: { bg1: '#2e1445', bg2: '#140821', rim: '#b66bff', glow: 'rgba(182,107,255,0.5)' },
  }[fam] || { bg1: '#2e353b', bg2: '#14191c', rim: '#d9c191', glow: 'rgba(217,193,145,0.45)' };
}

function paintCardIllustration(ctx, def, x, y, w, h) {
  const rng = createRng('card-' + def.id), pal = getCardPalette(def.family), cx = x + w * 0.5, cy = y + h * 0.52, a = def.art || '';
  ctx.save(); drawRoundRect(ctx, x, y, w, h, 6); ctx.clip();
  ctx.fillStyle = linGrad(ctx, x, y, x, y + h, [0, '#07141d', 0.55, pal.bg1, 1, '#081118']); ctx.fillRect(x, y, w, h);
  for (let i = 0; i < 6; i++) {
    const fx = x + rng.next() * w, fy = y + rng.next() * h, fr = 12 + rng.next() * 24;
    drawPoly(ctx, [[fx, fy - fr], [fx + fr * 0.7, fy], [fx, fy + fr * 0.8], [fx - fr * 0.6, fy]], i % 2 ? '#ffffff0e' : pal.rim + '20');
  }
  ctx.fillStyle = radGrad(ctx, cx, cy, 4, w * 0.5, [0, pal.rim + '66', 1, 'rgba(0,0,0,0)']); ctx.fillRect(x, y, w, h);

  if (a === 'spear' || a === 'blade' || a === 'needle') {
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(a === 'needle' ? -0.25 : -0.48);
    drawPoly(ctx, [[46, 0], [14, -10], [-42, -3], [-42, 3], [14, 10]], pal.rim, '#fff6dc', 2); ctx.restore();
  } else if (a === 'sun' || a === 'orb' || a === 'core' || a === 'star' || a === 'nova') {
    ctx.strokeStyle = pal.rim; ctx.lineWidth = 2.2;
    for (let i = 0; i < 8; i++) { const ag = i * 0.7854; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(ag) * 32, cy + Math.sin(ag) * 32); ctx.stroke(); }
    drawDisc(ctx, cx, cy, 15, '#fff2b0', pal.rim, 2.4);
  } else if (a === 'shard') {
    for (let i = -1; i <= 1; i++) {
      ctx.save(); ctx.translate(cx + i * 20, cy + Math.abs(i) * 5); ctx.rotate(i * 0.32);
      drawPoly(ctx, [[0, -26], [10, 2], [0, 18], [-10, 2]], i ? '#32bdd1' : '#a8fbff', '#fff', 1.6); ctx.restore();
    }
  } else if (a === 'prism' || a === 'mirror' || a === 'shield') {
    const hex = []; for (let i = 0; i < 6; i++) { const ag = i * 1.0472 - 1.5708; hex.push([cx + Math.cos(ag) * 28, cy + Math.sin(ag) * 28]); }
    drawPoly(ctx, hex, 'rgba(92,224,230,0.28)', '#9cf8ff', 2.2);
    ctx.strokeStyle = 'rgba(220,255,255,0.6)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(cx, cy - 28); ctx.lineTo(cx, cy + 28); ctx.moveTo(cx - 24, cy); ctx.lineTo(cx + 24, cy); ctx.stroke();
  } else if (a === 'bell') {
    [10, 20, 30].forEach(r => drawDisc(ctx, cx, cy, r, 0, r === 10 ? '#d8ecff' : '#7db4ff88', 2));
    ctx.fillStyle = '#a8ceff'; ctx.beginPath(); ctx.moveTo(cx, cy - 19); ctx.quadraticCurveTo(cx + 17, cy - 4, cx + 18, cy + 14); ctx.lineTo(cx - 18, cy + 14); ctx.quadraticCurveTo(cx - 17, cy - 4, cx, cy - 19); ctx.fill();
    drawDisc(ctx, cx, cy + 16, 4.5, '#ffdf88');
  } else if (a === 'curse') {
    ctx.strokeStyle = '#c47dff'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(cx - 34, cy - 16); ctx.lineTo(cx - 6, cy + 2); ctx.lineTo(cx + 12, cy - 14); ctx.lineTo(cx + 36, cy + 18); ctx.stroke();
    ctx.fillStyle = '#4e197a'; ctx.beginPath(); ctx.ellipse(cx, cy, 22, 13, 0, 0, 6.2832); ctx.fill(); ctx.stroke(); drawDisc(ctx, cx, cy, 6, '#e7b8ff');
  } else if (a === 'vial') {
    drawDisc(ctx, cx, cy + 6, 18, '#d4a957', '#fff0c4', 2); drawDisc(ctx, cx, cy + 7, 10, '#6ef29b'); ctx.fillStyle = '#d4a957'; ctx.fillRect(cx - 5, cy - 22, 10, 12);
  } else {
    const n = a === 'brazier' ? 1 : 3;
    for (let i = -(n - 1) / 2; i <= (n - 1) / 2; i++) {
      ctx.fillStyle = i ? '#ff6b2b' : '#ffe082'; ctx.beginPath(); ctx.moveTo(cx + i * 22, cy + 26);
      ctx.quadraticCurveTo(cx + i * 16 - 14, cy - 4, cx + i * 14, cy - 29 + Math.abs(i) * 8);
      ctx.quadraticCurveTo(cx + i * 16 + 14, cy - 4, cx + i * 22 + 6, cy + 26); ctx.fill();
    }
    if (n === 1) drawPoly(ctx, [[cx - 22, cy + 10], [cx + 22, cy + 10], [cx + 13, cy + 26], [cx - 13, cy + 26]], '#c48337');
  }
  for (let s = 0; s < 5; s++) { ctx.globalAlpha = 0.35 + rng.next() * 0.5; drawDisc(ctx, x + 12 + rng.next() * (w - 24), y + 8 + rng.next() * (h - 16), 1.6, '#fff6dc'); }
  ctx.restore();
}

function renderCard(ctx, card, cx, cy, sc, opts) {
  const o = opts || {}, def = getCardDef(card.id, card.upgraded); if (!def) return;
  const W = 176, H = 244, pal = getCardPalette(def.family), cost = getEffectiveCardCost(card), ok = o.playable !== undefined ? o.playable : 1;
  ctx.save(); ctx.translate(cx, cy); if (o.rot) ctx.rotate(o.rot); ctx.scale(sc || 1, sc || 1);
  const L = -88, T = -122, rRim = def.rarity === 'rare' ? '#ffcf54' : (def.rarity === 'uncommon' ? '#6be8f0' : pal.rim);

  ctx.save();
  ctx.shadowColor = o.selected ? '#ffcf5c' : (o.hovered ? pal.rim : (ok && o.inHand ? pal.glow : 'rgba(0,0,0,0.65)'));
  ctx.shadowBlur = o.selected ? 26 : (o.hovered ? 18 : 12); if (!o.selected && !o.hovered && !(ok && o.inHand)) ctx.shadowOffsetY = 6;
  drawBox(ctx, L, T, W, H, 12, linGrad(ctx, L, T, L, T + H, [0, pal.bg1, 1, pal.bg2]));
  ctx.restore();

  drawBox(ctx, L + 1.5, T + 1.5, W - 3, H - 3, 11, 0, o.selected ? '#fff0a8' : rRim, o.selected || o.hovered ? 3.5 : 2.4);
  drawBox(ctx, L + 33, T + 9, W - 41, 27, 6, 'rgba(6,16,23,0.88)');
  ctx.fillStyle = def.upgraded ? GW_CONFIG.PALETTE.upgradeGreen : '#fff4de'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  drawFittedText(ctx, def.name, L + 33 + (W - 41) * 0.5, T + 23, W - 47, 18, 'bold');

  paintCardIllustration(ctx, def, L + 12, T + 40, W - 24, 76);
  drawBox(ctx, L + 12, T + 40, W - 24, 76, 6, 0, pal.rim + 'bb', 1.6);

  drawBox(ctx, -64, T + 109, 128, 21, 9, '#091822', rRim, 1.4);
  ctx.fillStyle = rRim; drawFittedText(ctx, `${def.family.toUpperCase()} · ${def.type.toUpperCase()}`, 0, T + 120, 118, 13, 'bold', 'system-ui, sans-serif');

  drawBox(ctx, L + 9, T + 134, W - 18, H - 143, 7, 'rgba(5,14,20,0.92)', 'rgba(255,240,205,0.16)', 1);
  drawWrappedText(ctx, describeCardEffects(card, o.combat || null, o.targetEnemy || null), 0, T + 139, W - 24, H - 152, 18, 21, '#f7efdc', 'center');

  // Cost Orb (explicitly reset textBaseline='middle' so digit sits dead center!)
  const ox = L + 12, oy = T + 14;
  const stops = cost < 0 ? [0, '#6a4485', 1, '#261138'] : (!ok && o.inHand ? [0, '#5a4e46', 1, '#29221f'] : [0, '#ffe896', 0.5, '#ff9c2a', 1, '#9e430c']);
  drawDisc(ctx, ox, oy, 20, radGrad(ctx, ox - 5, oy - 5, 2, 20, stops), '#fff2c2', 2.2);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = fontOf(22); ctx.lineWidth = 3.5; ctx.strokeStyle = 'rgba(18,8,3,0.85)';
  const cTxt = cost < 0 ? 'X' : String(cost), disc = card.tempCost != null && card.tempCost < def.cost;
  ctx.strokeText(cTxt, ox, oy + 1); ctx.fillStyle = disc ? '#7dffab' : (cost < 0 ? '#dfb8ff' : '#fffdf5'); ctx.fillText(cTxt, ox, oy + 1);

  if (!ok && o.inHand && !o.hovered) drawBox(ctx, L, T, W, H, 12, 'rgba(4,12,18,0.34)');
  ctx.restore();
}
