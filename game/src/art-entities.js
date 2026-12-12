// Layered vector artwork for Ilse, all 23 enemies & 3 bosses, Intent badges, Status pills, and 20 Relics.

function renderHeroIlse(ctx, x, y, combat, time) {
  const p = combat.player, py = y + Math.sin(time * 2.4) * 4, D = drawDisc, P = drawPoly, B = drawBox;
  ctx.save();
  ctx.fillStyle = 'rgba(2,8,12,0.58)'; ctx.beginPath(); ctx.ellipse(x, y + 84, 64, 15, 0, 0, 6.2832); ctx.fill();
  ctx.fillStyle = radGrad(ctx, x + 48, y + 72, 6, 92, [0, 'rgba(255,174,66,0.36)', 1, 'rgba(255,174,66,0)']);
  ctx.beginPath(); ctx.ellipse(x + 48, y + 76, 92, 22, 0, 0, 6.2832); ctx.fill();

  ctx.fillStyle = linGrad(ctx, x - 46, py - 74, x + 36, py + 82, [0, '#226b7c', 0.5, '#113a48', 1, '#071922']);
  ctx.strokeStyle = '#ffbe63'; ctx.lineWidth = 2.4; ctx.beginPath();
  ctx.moveTo(x - 12, py - 64); ctx.quadraticCurveTo(x - 52, py - 6, x - 56, py + 78); ctx.lineTo(x - 16, py + 70);
  ctx.lineTo(x + 4, py + 80); ctx.lineTo(x + 38, py + 76); ctx.quadraticCurveTo(x + 34, py + 6, x + 16, py - 46); ctx.closePath(); ctx.fill(); ctx.stroke();
  P(ctx, [[x - 6, py - 38], [x + 8, py - 38], [x + 18, py + 72], [x - 18, py + 72]], 'rgba(212,154,71,0.32)', '#f2be61', 1.4);

  ctx.fillStyle = '#0d2e3b'; ctx.strokeStyle = '#6ce8f0'; ctx.lineWidth = 2; ctx.beginPath();
  ctx.moveTo(x - 32, py - 42); ctx.quadraticCurveTo(x - 28, py - 88, x - 4, py - 94); ctx.quadraticCurveTo(x + 24, py - 84, x + 22, py - 42); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#040e14'; ctx.beginPath(); ctx.ellipse(x + 2, py - 60, 14, 15, 0, 0, 6.2832); ctx.fill();
  D(ctx, x, py - 62, 3.3, '#ffe082'); D(ctx, x + 10, py - 62, 3.3, '#ffe082');
  B(ctx, x - 20, py - 45, 38, 11, 4, '#d49a47');
  P(ctx, [[x + 2, py - 46], [x + 8, py - 39], [x + 2, py - 32], [x - 4, py - 39]], '#78f5ff');

  ctx.strokeStyle = '#dfb05e'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x + 34, py + 80); ctx.lineTo(x + 44, py - 62); ctx.quadraticCurveTo(x + 46, py - 88, x + 68, py - 78); ctx.stroke();
  const lx = x + 68, ly = py - 54 + Math.sin(time * 4) * 2.2, fl = 12 + Math.sin(time * 11) * 2.5;
  D(ctx, lx, ly, 62, radGrad(ctx, lx, ly, 4, 62, [0, 'rgba(255,228,136,0.88)', 0.45, 'rgba(255,136,42,0.34)', 1, 'rgba(255,120,30,0)']));
  B(ctx, lx - 14, ly - 18, 28, 36, 9, 'rgba(92,224,230,0.24)', '#f5c76e', 2.4);
  ctx.fillStyle = '#ff6b2b'; ctx.beginPath(); ctx.moveTo(lx, ly - fl); ctx.quadraticCurveTo(lx + 9, ly + 2, lx, ly + 11); ctx.quadraticCurveTo(lx - 9, ly + 2, lx, ly - fl); ctx.fill();
  D(ctx, lx, ly + 2, 4.5, '#fff5bd');

  if (p.ward > 0) {
    const hex = []; for (let i = 0; i < 6; i++) { const a = i * 1.0472 - 0.5236; hex.push([x + 8 + Math.cos(a) * 86, py - 4 + Math.sin(a) * 94]); }
    P(ctx, hex, 'rgba(76,211,232,0.12)', 'rgba(108,240,248,0.72)', 2.4);
  }
  const sc = Math.min(p.shards, 6);
  for (let i = 0; i < sc; i++) {
    const ang = time * 1.9 + (i / sc) * 6.2832;
    ctx.save(); ctx.translate(x + Math.cos(ang) * 76, py - 24 + Math.sin(ang) * 22); ctx.rotate(ang + 0.6);
    P(ctx, [[0, -10], [5.5, 0], [0, 9], [-5.5, 0]], '#92f9ff', '#fff', 1.2); ctx.restore();
  }
  if (p.hitFlash > 0) D(ctx, x, py, 74, `rgba(255,70,70,${(p.hitFlash * 0.45).toFixed(2)})`);
  ctx.restore();

  renderEntityBars(ctx, x, y + 102, 168, p.hp, p.maxHp, p.ward, 'ILSE · WARDEN', 0);
  const pills = [];
  [['shards', 'SHARDS ', '#5ce0e6'], ['echo', 'ECHO ', '#7db4ff'], ['stoked', 'STOKED ', '#ff9640'], ['blaze', 'BLAZE ', '#ff5d2e'], ['temper', 'TEMPER ', '#6cf0d8'], ['brittle', 'BRITTLE ', '#b66bff'], ['dimmed', 'DIMMED ', '#9e84ff']].forEach(([k, l, c]) => { if (p[k] > 0) pills.push({ lbl: l + p[k], col: c }); });
  renderStatusPills(ctx, x, y + 144, pills);
}

function renderEnemyEntity(ctx, en, x, y, player, time, targeted) {
  if (en.dead && en.deathAnim <= 0.02) return;
  const ex = x + (en.lunge > 0 ? -Math.sin(en.lunge * Math.PI) * 50 : 0), ey = y + Math.sin(time * 2.6 + en.bobOffset) * 4.5, sc = en.size || 1, boss = en.tier === 'boss';
  ctx.save();
  if (en.dead) { ctx.globalAlpha = Math.max(0, en.deathAnim); ctx.translate(ex, ey); ctx.scale(1 + (1 - en.deathAnim) * 0.25, Math.max(0.1, en.deathAnim)); ctx.translate(-ex, -ey); }
  if (targeted && !en.dead) { ctx.strokeStyle = '#ffcf5c'; ctx.lineWidth = 3.5; ctx.setLineDash([8, 6]); ctx.beginPath(); ctx.ellipse(ex, y + 82, 72 * sc, 18 * sc, 0, 0, 6.2832); ctx.stroke(); ctx.setLineDash([]); }
  ctx.fillStyle = 'rgba(2,8,13,0.58)'; ctx.beginPath(); ctx.ellipse(ex, y + (boss ? 104 : 82), 56 * sc, 14 * sc, 0, 0, 6.2832); ctx.fill();
  if (en.phase >= 2) drawDisc(ctx, ex, ey, 118 * sc, radGrad(ctx, ex, ey, 16, 118 * sc, [0, 'rgba(255,112,44,0.44)', 0.6, 'rgba(182,107,255,0.22)', 1, 'rgba(0,0,0,0)']));
  ctx.save(); ctx.translate(ex, ey); ctx.scale(sc, sc); paintEnemyBody(ctx, en, time); ctx.restore();
  if (en.hitFlash > 0) drawDisc(ctx, ex, ey, 56 * sc, `rgba(255,245,210,${(en.hitFlash * 0.55).toFixed(2)})`);
  ctx.restore();
  if (en.dead) return;

  renderEnemyIntentBadge(ctx, en, ex, Math.max(86, y - (boss ? 105 : 96) * sc - 14), player, time);
  const by = y + (boss ? 142 : 102);
  renderEntityBars(ctx, ex, by, boss ? 224 : 162, en.hp, en.maxHp, en.ward, en.name, boss);
  const pills = [];
  if (en.phase >= 2) pills.push({ lbl: 'PHASE II', col: '#ffae42' });
  if (en.kindle > 0) pills.push({ lbl: `KINDLE ${en.kindle}`, col: '#ff6b2b' });
  if (en.brittle > 0) pills.push({ lbl: `BRITTLE ${en.brittle}`, col: '#69e8ff' });
  if (en.dimmed > 0) pills.push({ lbl: `DIMMED ${en.dimmed}`, col: '#b66bff' });
  if (en.stoked > 0) pills.push({ lbl: `STOKED +${en.stoked}`, col: '#ffbe4f' });
  renderStatusPills(ctx, ex, by + 40, pills);
}

function paintEnemyBody(ctx, en, time) {
  const art = en.art || en.id, pulse = 0.86 + 0.14 * Math.sin(time * 4 + en.bobOffset), D = drawDisc, P = drawPoly;
  if (art === 'lamp_eel' || art === 'abyss_angler') {
    const ab = art === 'abyss_angler', rim = ab ? '#c984ff' : '#64e8f0';
    P(ctx, [[46, 46], [68, 18], [22, 4], [-10, -52], [-42, -52], [-16, -24]], rim + '42', rim, 1.8);
    P(ctx, [[48, 56], [68, 66], [56, 38]], rim + '55', rim, 1.5);
    ctx.strokeStyle = ab ? '#261442' : '#124252'; ctx.lineWidth = 34; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(46, 56); ctx.bezierCurveTo(66, 8, -32, 34, -20, -24); ctx.quadraticCurveTo(-16, -54, -44, -40); ctx.stroke();
    ctx.strokeStyle = rim; ctx.lineWidth = 3; ctx.stroke();
    [[34, 42], [18, 26], [-2, 12], [-18, -8]].forEach(([sx, sy]) => D(ctx, sx, sy, 5.5 * pulse, ab ? '#d49cff' : '#ffbe55', '#fff4cc', 1.2));
    ctx.strokeStyle = '#ffcf66'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(-36, -48); ctx.quadraticCurveTo(-58, -60, -56, -32); ctx.stroke();
    D(ctx, -56, -26 + Math.sin(time * 5) * 3, 18, radGrad(ctx, -56, -26, 2, 18, [0, 'rgba(255,212,102,0.8)', 1, 'rgba(255,150,40,0)']));
    D(ctx, -56, -26 + Math.sin(time * 5) * 3, 9.5 * pulse, '#ffae42', '#fff4cc', 1.4); D(ctx, -32, -41, 5.5, '#fff8c8');
    P(ctx, [[-48, -34], [-44, -24], [-39, -33]], '#e8fbff');
  } else if (/brine_knight|drown_warden|lead_golem|pyre_colossus/.test(art)) {
    const hot = art === 'pyre_colossus', rim = hot ? '#ff8b3d' : '#70ecf5';
    ctx.strokeStyle = '#d9a452'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-54, 72); ctx.lineTo(-54, -84); ctx.stroke();
    P(ctx, [[-54, -88], [-80, -52], [-54, -36]], linGrad(ctx, -80, -88, -54, -36, [0, '#e8feff', 1, rim]), '#fff', 1.8);
    P(ctx, [[-48, -30], [-24, -62], [24, -62], [48, -30], [38, 66], [-38, 66]], linGrad(ctx, -46, -62, 46, 66, [0, hot ? '#6b2516' : '#1b5066', 1, hot ? '#2e0e08' : '#0b222d']), rim, 3);
    ctx.strokeStyle = 'rgba(210,248,255,0.38)'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(0, -60); ctx.lineTo(0, 64); ctx.moveTo(-40, -10); ctx.lineTo(40, -10); ctx.moveTo(-36, 26); ctx.lineTo(36, 26); ctx.stroke();
    P(ctx, [[-54, -32], [-34, -46], [-24, -18], [-44, -10]], '#d49a47', '#fff0c4', 1.4);
    P(ctx, [[54, -32], [34, -46], [24, -18], [44, -10]], '#d49a47', '#fff0c4', 1.4);
    P(ctx, [[-22, -58], [0, -92], [22, -58], [14, -34], [-14, -34]], '#081a24', rim, 2.8);
    ctx.fillStyle = hot ? '#ffe07d' : '#ffae42'; ctx.fillRect(-13, -57, 26, 6);
    P(ctx, [[36, -24], [62, -14], [55, 28], [36, 46], [20, 26], [18, -14]], 'rgba(92,224,230,0.3)', '#9cf8ff', 2.4);
  } else if (/tide_chandler|vesper_cantor|mirror_wraith/.test(art)) {
    const vio = art === 'vesper_cantor', rim = vio ? '#cf8eff' : '#edb964';
    ctx.fillStyle = linGrad(ctx, 0, -78, 0, 74, [0, vio ? '#3a1a5e' : '#1b4259', 1, '#091622']); ctx.strokeStyle = rim; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(0, -78); ctx.quadraticCurveTo(44, -28, 36, 68); ctx.lineTo(12, 52); ctx.lineTo(0, 74); ctx.lineTo(-12, 52); ctx.lineTo(-36, 68); ctx.quadraticCurveTo(-44, -28, 0, -78); ctx.fill(); ctx.stroke();
    P(ctx, [[-10, -26], [10, -26], [14, 52], [-14, 52]], rim + '38', rim + '88', 1.2);
    ctx.fillStyle = '#f5ebd6'; ctx.beginPath(); ctx.ellipse(0, -46, 17, 21, 0, 0, 6.2832); ctx.fill();
    P(ctx, [[-14, -64], [-8, -80], [-2, -66], [4, -84], [10, -66], [15, -76], [14, -60]], '#f5ebd6', rim, 1.4);
    D(ctx, -6, -48, 3.6, vio ? '#9e45ff' : '#ff842b'); D(ctx, 6, -48, 3.6, vio ? '#9e45ff' : '#ff842b');
    for (let i = -1; i <= 1; i++) { const fx = i * 36, fy = -58 + Math.sin(time * 4 + i * 1.4) * 5; ctx.fillStyle = '#d49a47'; ctx.fillRect(fx - 3, fy + 4, 6, 14); D(ctx, fx, fy, 14, radGrad(ctx, fx, fy, 2, 14, [0, vio ? 'rgba(210,145,255,0.65)' : 'rgba(255,210,96,0.7)', 1, 'rgba(0,0,0,0)'])); D(ctx, fx, fy, 6.5 * pulse, vio ? '#dba6ff' : '#ffd261'); }
  } else if (art === 'boss_lanterner') {
    ctx.fillStyle = '#311d11'; ctx.strokeStyle = '#f2b850'; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(-64, 68); ctx.lineTo(-52, -52); ctx.quadraticCurveTo(0, -96, 52, -52); ctx.lineTo(64, 68); ctx.closePath(); ctx.fill(); ctx.stroke();
    drawBox(ctx, -34, -46, 68, 70, 14, radGrad(ctx, 0, -8, 6, 46, [0, '#fff4b8', 0.5, '#ff7b24', 1, '#5e1a0c']), '#f2b850', 2.8);
    ctx.strokeStyle = '#331c0e'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, -46); ctx.lineTo(0, 24); ctx.moveTo(-34, -10); ctx.lineTo(34, -10); ctx.stroke();
    D(ctx, -16, -64, 5.5, '#ffe585'); D(ctx, 16, -64, 5.5, '#ffe585');
  } else if (art === 'boss_choir') {
    [[-48, 8, 0.78], [0, -28, 1], [48, 8, 0.78]].forEach(([bx, by, bs], i) => {
      ctx.save(); ctx.translate(bx, by + Math.sin(time * 3.5 + i * 1.4) * 6); ctx.scale(bs, bs);
      ctx.fillStyle = '#1f2b52'; ctx.strokeStyle = '#92bfff'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(0, -48); ctx.quadraticCurveTo(36, -16, 40, 32); ctx.lineTo(-40, 32); ctx.quadraticCurveTo(-36, -16, 0, -48); ctx.fill(); ctx.stroke();
      D(ctx, 0, 34, 10, '#ffcf5c'); D(ctx, 0, -8, 8 * pulse, '#d4e8ff'); ctx.restore();
    });
  } else if (art === 'boss_vesper') {
    ctx.save(); ctx.rotate(time * 0.45);
    for (let i = 0; i < 8; i++) { ctx.rotate(0.7854); P(ctx, [[0, -88], [13, -42], [0, -28], [-13, -42]], i % 2 ? 'rgba(255,164,66,0.52)' : 'rgba(186,112,255,0.55)', '#f8e0ff', 1.8); }
    ctx.restore();
    [-1, 1].forEach(s => P(ctx, [[s * 24, -22], [s * 90, -46], [s * 72, 12], [s * 28, 22]], 'rgba(104,44,160,0.5)', '#d69eff', 2.2));
    P(ctx, [[-20, -64], [-12, -88], [0, -72], [12, -88], [20, -64]], '#ffb84d', '#fff4cc', 1.8);
    P(ctx, [[0, -68], [44, -18], [28, 62], [0, 48], [-28, 62], [-44, -18]], linGrad(ctx, 0, -68, 0, 64, [0, '#6e2ea3', 0.5, '#2a144a', 1, '#120821']), '#ffb84d', 3);
    P(ctx, [[0, -34], [18, -6], [0, 22], [-18, -6]], '#fff2b8', '#ffae42', 1.6);
    D(ctx, 0, -6, 7.5 * pulse, '#ff6b2b'); D(ctx, -11, -46, 4.5, '#ffe585'); D(ctx, 11, -46, 4.5, '#ffe585');
  } else {
    const rng = createRng('mob-' + art), hot = en.tier === 'elite' || /kiln|soot|censer/.test(art), rim = hot ? '#ffa047' : '#65e8f0', n = art.includes('moth') ? 4 : (art.includes('prism') ? 6 : 8);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 6.2832 + Math.sin(time * 2 + i) * 0.08, len = art.includes('moth') ? 68 : (46 + (i % 2) * 18);
      P(ctx, [[0, 0], [Math.cos(a - 0.25) * len * 0.65, Math.sin(a - 0.25) * len * 0.65], [Math.cos(a) * len, Math.sin(a) * len], [Math.cos(a + 0.25) * len * 0.65, Math.sin(a + 0.25) * len * 0.65]], i % 2 ? '#1c5366' : (hot ? '#3a1c28' : '#123b4a'), rim, 2);
    }
    D(ctx, 0, 0, 31 + rng.next() * 5, '#0a202b', rim, 3); D(ctx, -11, -5, 5 * pulse, '#ffd56b'); D(ctx, 11, -5, 5 * pulse, '#ffd56b');
  }
}

function renderEnemyIntentBadge(ctx, en, x, y, player, time) {
  const mv = en.intent; if (!mv) return;
  const p = 1 + Math.sin(time * 5 + en.bobOffset) * 0.04, d = () => computeEnemyAttackDamage(en, mv.dmg, player);
  let txt = '', col = '#ff6b45', bg = 'rgba(58,14,14,0.94)', ic = 'sword';
  if (mv.kind === 'attack' || mv.kind === 'ward_attack' || mv.kind === 'attack_status') { txt = String(d()); ic = mv.kind === 'ward_attack' ? 'sword_ward' : (mv.kind === 'attack_status' ? 'sword_hex' : 'sword'); }
  else if (mv.kind === 'multi') txt = `${d()}x${mv.hits}`;
  else if (mv.kind === 'curse') { ic = 'hex'; col = '#cc84ff'; bg = 'rgba(42,16,66,0.94)'; txt = mv.dmg ? `${d()} HEX` : 'HEX'; }
  else if (mv.kind === 'charge' || mv.kind === 'summon') { ic = 'charge'; col = '#ffbe42'; bg = 'rgba(54,34,10,0.94)'; txt = mv.kind === 'summon' ? 'SUMMON' : 'CHARGE'; }
  else { ic = 'ward'; col = '#5ce0e6'; bg = 'rgba(11,44,56,0.94)'; txt = mv.ward ? `+${mv.ward}` : 'BUFF'; }

  ctx.save(); ctx.translate(x, y); ctx.scale(p, p); ctx.font = fontOf(24);
  const bw = Math.max(92, ctx.measureText(txt).width + 48), ix = -bw * 0.5 + 20;
  drawBox(ctx, -bw * 0.5, -20, bw, 40, 12, bg, col, 2.6);
  if (ic.startsWith('sword')) {
    ctx.strokeStyle = '#fff5dc'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(ix - 8, 9); ctx.lineTo(ix + 8, -10); ctx.moveTo(ix - 6, -2); ctx.lineTo(ix + 2, 6); ctx.stroke();
    drawPoly(ctx, [[ix + 10, -12], [ix + 1, -8], [ix + 7, -2]], '#ff6b45');
  } else if (ic === 'ward') drawPoly(ctx, [[ix, -11], [ix + 10, -5], [ix + 8, 6], [ix, 12], [ix - 8, 6], [ix - 10, -5]], col, '#fff5dc', 1.8);
  else drawPoly(ctx, [[ix, -11], [ix + 9, 0], [ix, 11], [ix - 9, 0]], col, '#fff5dc', 1.8);
  if (ic === 'sword_ward' || ic === 'sword_hex') drawDisc(ctx, bw * 0.5 - 8, -16, 7, ic === 'sword_ward' ? '#5ce0e6' : '#c47dff');
  drawText(ctx, txt, 12, 1, fontOf(24), '#fff9eb');
  ctx.restore();
}

function renderEntityBars(ctx, cx, y, bw, hp, mhp, ward, lbl, boss) {
  const L = cx - bw * 0.5;
  ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'bottom'; ctx.fillStyle = boss ? '#ffcf5c' : '#f2e8d5';
  drawFittedText(ctx, lbl, cx, y - 4, bw + 30, boss ? 21 : 19, 'bold');
  drawBox(ctx, L, y, bw, 24, 8, '#291116');
  const r = Math.max(0, Math.min(1, hp / Math.max(1, mhp)));
  if (r > 0) drawBox(ctx, L + 2, y + 2, (bw - 4) * r, 20, 6, linGrad(ctx, L, y, L, y + 22, [0, '#f25c54', 1, '#a82328']));
  drawBox(ctx, L, y, bw, 24, 8, 0, ward > 0 ? '#5ce0e6' : '#527885', ward > 0 ? 2.6 : 1.6);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = fontOf(18, 1); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,0.8)';
  const t = `${hp}/${mhp}`; ctx.strokeText(t, cx, y + 12); ctx.fillStyle = '#fff'; ctx.fillText(t, cx, y + 12);
  if (ward > 0) {
    const wx = L - 6, wy = y + 12;
    drawPoly(ctx, [[wx, wy - 16], [wx + 17, wy - 8], [wx + 14, wy + 10], [wx, wy + 17], [wx - 14, wy + 10], [wx - 17, wy - 8]], '#156275', '#8ef8ff', 2.2);
    drawText(ctx, ward, wx, wy + 1, fontOf(16, 1), '#fff');
  }
  ctx.restore();
}

function renderStatusPills(ctx, cx, y, pills) {
  if (!pills.length) return;
  ctx.save(); ctx.font = fontOf(15, 1);
  const ws = pills.map(p => ctx.measureText(p.lbl).width + 16);
  let x = cx - (ws.reduce((a, b) => a + b, 0) + 6 * (pills.length - 1)) * 0.5;
  pills.forEach((p, i) => { drawBox(ctx, x, y - 12, ws[i], 24, 8, 'rgba(6,18,26,0.94)', p.col, 1.9); drawText(ctx, p.lbl, x + ws[i] * 0.5, y, fontOf(15, 1), p.col); x += ws[i] + 6; });
  ctx.restore();
}

function renderRelicIcon(ctx, id, cx, cy, r) {
  const rel = GW_RELICS[id]; if (!rel) return;
  const d = r || 17, c = rel.color || '#ffae42', ic = rel.icon;
  ctx.save(); ctx.translate(cx, cy); drawDisc(ctx, 0, 0, d, 'rgba(10,26,36,0.94)', c, 2.2);
  if (/wick|phial|crucible|beacon/.test(ic)) { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(0, -d * 0.58); ctx.quadraticCurveTo(d * 0.45, 0, 0, d * 0.52); ctx.quadraticCurveTo(-d * 0.45, 0, 0, -d * 0.58); ctx.fill(); }
  else if (/lens|monocle|mirror|ring/.test(ic)) { drawDisc(ctx, 0, 0, d * 0.45, c); drawDisc(ctx, 0, 0, d * 0.22, '#081a24'); }
  else if (/bell|fork|crown/.test(ic)) drawPoly(ctx, [[-d * 0.48, d * 0.35], [-d * 0.3, -d * 0.42], [0, -d * 0.12], [d * 0.3, -d * 0.42], [d * 0.48, d * 0.35]], c);
  else drawPoly(ctx, [[0, -d * 0.54], [d * 0.44, 0], [0, d * 0.54], [-d * 0.44, 0]], c);
  ctx.restore();
}
