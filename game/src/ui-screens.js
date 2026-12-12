// Non-combat screens and overlays: Title, Map, Rewards, Rest, Shop, Events, Deck/Pile Modals, Help, Result.

function drawActionButton(ctx, app, x, y, w, h, lbl, kind, payload, st) {
  const o = st || {}, dis = !!o.disabled, hov = !dis && app.mx >= x && app.mx <= x + w && app.my >= y && app.my <= y + h;
  const cols = dis ? ['#232e33', '#12191c'] : (o.primary ? (hov ? ['#ffca57', '#c25e15'] : ['#e09332', '#853c0e']) : (hov ? ['#204d60', '#102d3b'] : ['#112d3b', '#081922']));
  drawBox(ctx, x, y, w, h, 11, linGrad(ctx, x, y, x, y + h, [0, cols[0], 1, cols[1]]), dis ? '#3e4f57' : (hov ? '#fff4cc' : (o.border || (o.primary ? '#ffe29c' : '#4d92a6'))), hov ? 2.8 : 2);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = dis ? '#748790' : '#fff8e8';
  drawFittedText(ctx, lbl, x + w * 0.5, y + h * 0.5 - (o.sub ? 9 : 0), w - 20, o.fontSize || 22, 'bold');
  if (o.sub) { ctx.fillStyle = dis ? '#5a6b73' : '#cfe5ec'; drawFittedText(ctx, o.sub, x + w * 0.5, y + h * 0.5 + 15, w - 24, 15, 'normal', 'system-ui, sans-serif'); }
  if (!dis) app.hits.push(Object.assign({ kind, x, y, w, h }, payload));
}

function renderTitleScreen(ctx, app) {
  ctx.drawImage(getBackdropCanvas('title'), 0, 0); renderAmbientEmbers(ctx, app.fx);
  const cx = 640, cy = 222, T = drawText, F = fontOf, btn = (x, y, w, h, l, k, o) => drawActionButton(ctx, app, x, y, w, h, l, k, 0, o);
  drawDisc(ctx, cx, cy, 210, radGrad(ctx, cx, cy, 12, 210, [0, 'rgba(255,206,98,0.44)', 0.55, 'rgba(255,118,42,0.14)', 1, 'rgba(0,0,0,0)']));
  ctx.save(); ctx.translate(cx, cy - 28); drawBox(ctx, -34, -52, 68, 92, 20, 'rgba(92,224,230,0.18)', '#f2be61', 3);
  const fl = 28 + Math.sin(app.fx.time * 7) * 4;
  ctx.fillStyle = '#ff7426'; ctx.beginPath(); ctx.moveTo(0, -fl); ctx.quadraticCurveTo(22, 6, 0, 24); ctx.quadraticCurveTo(-22, 6, 0, -fl); ctx.fill();
  drawDisc(ctx, 0, 6, 9, '#fff5bd'); ctx.restore();

  ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = F(74); ctx.lineWidth = 7; ctx.strokeStyle = 'rgba(5,14,20,0.9)'; ctx.strokeText('GLASSWICK', cx, 336);
  ctx.fillStyle = linGrad(ctx, 0, 295, 0, 375, [0, '#fff4cf', 0.55, '#ffbe55', 1, '#d96b27']); ctx.fillText('GLASSWICK', cx, 336); ctx.restore();
  T(ctx, 'DESCENT OF THE LAST EMBER', cx, 392, F(26), '#9fe8f0');
  T(ctx, 'Carry the last living flame down three drowned lantern-acts to relight the Sunken Beacon.', cx, 434, F(19, 0, 1), '#cfdfe6');

  const hs = !!app.savedRun;
  btn(cx - 150, 486, 300, 64, 'NEW DESCENT', 'title_new', { primary: 1, fontSize: 25 });
  if (hs) btn(cx - 150, 566, 300, 54, `CONTINUE (${app.savedRun.seed})`, 'title_continue', { fontSize: 20, border: '#5ce0e6' });
  btn(cx - 150, hs ? 634 : 568, 195, 44, `SEED: ${app.pendingSeed}`, 'title_reseed', { fontSize: 18 });
  btn(cx + 55, hs ? 634 : 568, 95, 44, 'HELP (H)', 'toggle_help', { fontSize: 17 });
  T(ctx, 'Mouse: Click or Drag Cards   ·   Keys: 1-9 Select   ·   E End Turn   ·   Tab Deck   ·   M Mute   ·   H Help', cx, 756, F(16, 1, 1), '#89adb8');
}

function renderMapScreen(ctx, app) {
  const run = app.run, map = run.map, act = GW_CONFIG.ACTS[(run.act || 1) - 1], reach = getReachableNodeIds(map), t = app.fx.time;
  const B = drawBox, D = drawDisc, T = drawText, F = fontOf;
  ctx.drawImage(getBackdropCanvas('map'), 0, 0); renderAmbientEmbers(ctx, app.fx);
  B(ctx, 48, 74, 846, 700, 16, 'rgba(5,19,27,0.82)', '#2d687a', 2.4);
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#ffcf66'; drawFittedText(ctx, `ACT ${act.roman}: ${act.name}`, 74, 106, 790, 26, 'bold');
  ctx.fillStyle = '#9ac6d4'; drawFittedText(ctx, act.subtitle, 74, 134, 790, 17, 'normal');

  for (const n of map.nodes) for (const nid of n.next) {
    const m = getMapNode(map, nid); if (!m) continue;
    const nxt = n.id === map.currentNodeId && reach.indexOf(m.id) !== -1, done = n.visited && m.visited;
    ctx.save(); ctx.beginPath(); ctx.moveTo(n.x, n.y); ctx.quadraticCurveTo((n.x + m.x) * 0.5, (n.y + m.y) * 0.5, m.x, m.y);
    ctx.strokeStyle = nxt ? '#ffcf5c' : (done ? '#5ce0e6' : 'rgba(145,215,232,0.54)'); ctx.lineWidth = nxt ? 4.8 : (done ? 3.8 : 2.6);
    if (!nxt && !done) ctx.setLineDash([8, 6]);
    ctx.stroke(); ctx.restore();
  }

  for (const n of map.nodes) {
    const isR = reach.indexOf(n.id) !== -1, isC = n.id === map.currentNodeId, isB = n.type === 'boss', r = isB ? 36 : 24;
    const hov = isR && Math.hypot(app.mx - n.x, app.my - n.y) <= r + 8, col = getNodeTypeColor(n.type);
    if (isB) D(ctx, n.x, n.y, 58, radGrad(ctx, n.x, n.y, 12, 58, [0, 'rgba(255,90,90,0.42)', 1, 'rgba(255,90,90,0)']));
    if (isR) { const p = 1 + Math.sin(t * 5) * 0.14; D(ctx, n.x, n.y, (r + 22) * p, radGrad(ctx, n.x, n.y, r * 0.4, (r + 22) * p, [0, 'rgba(255,204,84,0.82)', 1, 'rgba(255,170,50,0)'])); }
    D(ctx, n.x, n.y, hov ? r + 4 : r, isC ? '#1e5060' : (isR ? '#143342' : (n.visited ? '#0b222c' : '#08161f')), isR ? '#ffe082' : (isC ? '#5ce0e6' : (n.visited ? '#489ba8' : col + '77')), isR || isC || isB ? 3.2 : 2);
    drawMapNodeIcon(ctx, n.type, n.x, n.y, isB ? 17 : 12, isR || isC || isB ? col : (n.visited ? '#6cc7d4' : col + 'aa'));
    if (n.visited && !isC) T(ctx, '✓', n.x + r - 4, n.y - r + 5, F(16, 1), '#6ef29b');
    if (isC) { B(ctx, n.x - 42, n.y + r + 4, 84, 20, 6, '#092633', '#5ce0e6', 1.4); T(ctx, 'CURRENT', n.x, n.y + r + 14, F(12, 1), '#8ef8ff'); }
    if (isB) { ctx.fillStyle = '#ffcf5c'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; drawFittedText(ctx, `BOSS: ${(GW_ENEMIES[act.bossId] || {}).name || 'GUARDIAN'}`, n.x + 44, n.y, 355, 19, 'bold'); }
    if (isR) app.hits.push({ kind: 'map_node', nodeId: n.id, x: n.x - r - 6, y: n.y - r - 6, w: (r + 6) * 2, h: (r + 6) * 2 });
  }

  B(ctx, 916, 74, 326, 700, 16, 'rgba(6,20,29,0.9)', '#2d687a', 2.4);
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#ffcf66'; drawFittedText(ctx, 'SPIRE CHART LEGEND', 940, 112, 278, 22, 'bold');
  [['battle', 'Chamber Battle', 'Card reward & Gold'], ['elite', 'Elite Warden', 'Harder fight + Relic'], ['rest', 'Ember Brazier', 'Heal HP or Anneal +'],
   ['shop', 'Glasswright Shop', 'Cards, Relics & Purge'], ['event', 'Whispering Pane', 'Narrative encounter'], ['boss', 'Act Boss', 'Multi-phase guardian']].forEach(([tp, nm, d], i) => {
    const ly = 160 + i * 56, c = getNodeTypeColor(tp);
    D(ctx, 964, ly, 18, '#0d2633', c, 2); drawMapNodeIcon(ctx, tp, 964, ly, 10, c);
    T(ctx, nm, 994, ly - 8, F(18), '#f7eedc', 'left'); T(ctx, d, 994, ly + 12, F(14, 1, 1), '#9ec0cb', 'left');
  });
  ctx.fillStyle = '#5ce0e6'; ctx.textAlign = 'left'; drawFittedText(ctx, `DECK SUMMARY (${run.deck.length} CARDS)`, 940, 522, 278, 19, 'bold');
  const b = getDeckFamilyBreakdown(run.deck);
  [['Ember (Kindle)', b.ember, '#ff8538'], ['Glass (Ward/Shard)', b.glass, '#5ce0e6'], ['Echo (Draw/Replay)', b.echo, '#7db4ff'], ['Neutral / Curse', b.neutral + b.curse, '#c5b8d9']].forEach(([l, v, c], i) => {
    T(ctx, l, 940, 558 + i * 33, F(17, 1), c, 'left'); T(ctx, v, 1218, 558 + i * 33, F(17, 1), c, 'right');
  });
  T(ctx, 'Click any glowing room to descend.', 940, 744, F(16, 1, 1), '#8cb1bd', 'left');
  drawActionButton(ctx, app, 940, 686, 278, 42, `INSPECT FULL DECK (${run.deck.length})`, 'open_deck', 0, { fontSize: 17 });
  renderTopHudBar(ctx, app);
}

function getNodeTypeColor(t) { return { boss: '#ff5959', elite: '#ff9c38', rest: '#ffbe52', shop: '#f6d155', event: '#c37dff' }[t] || '#6be6f0'; }

function drawMapNodeIcon(ctx, type, x, y, s, col) {
  ctx.save(); ctx.translate(x, y); ctx.fillStyle = col; ctx.strokeStyle = col; ctx.lineWidth = 2.2;
  if (type === 'battle') { ctx.beginPath(); ctx.moveTo(-s * 0.7, s * 0.7); ctx.lineTo(s * 0.7, -s * 0.7); ctx.moveTo(-s * 0.7, -s * 0.7); ctx.lineTo(s * 0.7, s * 0.7); ctx.stroke(); }
  else if (type === 'elite') drawPoly(ctx, [[-s * 0.8, s * 0.5], [-s * 0.6, -s * 0.6], [0, -s * 0.1], [s * 0.6, -s * 0.6], [s * 0.8, s * 0.5]], col);
  else if (type === 'rest') { ctx.beginPath(); ctx.moveTo(0, -s * 0.85); ctx.quadraticCurveTo(s * 0.7, 0, 0, s * 0.75); ctx.quadraticCurveTo(-s * 0.7, 0, 0, -s * 0.85); ctx.fill(); }
  else if (type === 'shop' || type === 'event') { if (type === 'shop') drawDisc(ctx, 0, 0, s * 0.68, 0, col, 2); drawText(ctx, type === 'shop' ? 'G' : '?', 0, 1, fontOf(Math.round(s * (type === 'shop' ? 1.15 : 1.4))), col); }
  else if (type === 'boss') { drawDisc(ctx, 0, -s * 0.1, s * 0.65, col); drawDisc(ctx, -s * 0.24, -s * 0.15, s * 0.15, '#08161f'); drawDisc(ctx, s * 0.24, -s * 0.15, s * 0.15, '#08161f'); }
  ctx.restore();
}

function renderRewardScreen(ctx, app) {
  const rw = app.run.reward, T = drawText, F = fontOf; if (!rw) return;
  ctx.drawImage(getBackdropCanvas('reward'), 0, 0); renderAmbientEmbers(ctx, app.fx);
  T(ctx, rw.isActBoss ? 'ACT GUARDIAN VANQUISHED!' : 'CHAMBER CLEARED — FORGE A CARD', 640, 114, F(42), '#ffcf66');
  if (rw.relicId && GW_RELICS[rw.relicId]) {
    const rel = GW_RELICS[rw.relicId]; drawBox(ctx, 260, 148, 760, 62, 12, 'rgba(10,29,40,0.92)', '#ffcf5c', 2.2);
    renderRelicIcon(ctx, rw.relicId, 304, 179, 21); T(ctx, `RELIC CLAIMED: ${rel.name}   (+${rw.gold}g)`, 338, 169, F(20), '#ffe082', 'left');
    ctx.fillStyle = '#cfe5ec'; ctx.textAlign = 'left'; drawFittedText(ctx, rel.desc, 338, 194, 660, 16, 'normal', 'system-ui, sans-serif');
  } else T(ctx, `+${rw.gold} GOLD RECOVERED`, 640, 164, F(24), '#f6c85f');
  T(ctx, 'Choose 1 of 3 cards to add to your deck, or skip to keep your deck lean:', 640, 238, F(20, 0, 1), '#bfe6f0');
  [340, 640, 940].forEach((cx, i) => {
    if (!rw.cards[i]) return;
    const hov = Math.abs(app.mx - cx) <= 116 && Math.abs(app.my - 446) <= 162;
    renderCard(ctx, rw.cards[i], cx, hov ? 430 : 446, hov ? 1.32 : 1.24, { hovered: hov, playable: 1 });
    app.hits.push({ kind: 'reward_card', index: i, x: cx - 116, y: 280, w: 232, h: 332 });
  });
  drawActionButton(ctx, app, 505, 672, 270, 56, 'SKIP CARD REWARD', 'reward_skip', 0, { fontSize: 20 });
  renderTopHudBar(ctx, app);
}

function renderRestScreen(ctx, app) {
  const r = app.run, T = drawText, F = fontOf;
  ctx.drawImage(getBackdropCanvas('rest'), 0, 0); renderAmbientEmbers(ctx, app.fx);
  if (r.restMode === 'upgrade' && !r.restDone) { renderCardPickerGrid(ctx, app, 'ANNEAL A CARD (+ UPGRADE)', r.deck, c => !c.upgraded && GW_CARDS[c.id] && GW_CARDS[c.id].up, 'rest_upgrade_pick', 'rest_cancel_up'); renderTopHudBar(ctx, app); return; }
  T(ctx, 'THE EMBER BRAZIER', 640, 132, F(42), '#ffbe55');
  T(ctx, r.restDone ? 'The brazier settles to warm ash. Ready to descend.' : 'Warm your lantern cloak or temper one card in the living coals.', 640, 178, F(20, 0, 1), '#e8d7c0');
  const fl = 44 + Math.sin(app.fx.time * 8) * 6;
  drawPoly(ctx, [[564, 348], [716, 348], [686, 390], [594, 390]], '#3d2216', '#d49a47', 3);
  ctx.fillStyle = '#ff6b2b'; ctx.beginPath(); ctx.moveTo(640, 322 - fl); ctx.quadraticCurveTo(694, 334, 640, 354); ctx.quadraticCurveTo(586, 334, 640, 322 - fl); ctx.fill();
  drawDisc(ctx, 640, 330, 18, '#fff0a8');
  if (!r.restDone) {
    const h = Math.round(r.maxHp * GW_CONFIG.REST_HEAL_RATIO), u = r.deck.some(c => !c.upgraded && GW_CARDS[c.id] && GW_CARDS[c.id].up);
    drawActionButton(ctx, app, 290, 456, 320, 108, 'KINDLE REST', 'rest_heal', 0, { primary: 1, fontSize: 26, sub: `Restore +${h} HP (${r.hp}/${r.maxHp})` });
    drawActionButton(ctx, app, 670, 456, 320, 108, 'ANNEAL CARD', 'rest_upgrade_open', 0, { fontSize: 26, border: '#6ef29b', disabled: !u, sub: u ? 'Upgrade any card to +' : 'All cards upgraded' });
  } else drawActionButton(ctx, app, 480, 484, 320, 68, 'CONTINUE TO MAP', 'rest_leave', 0, { primary: 1, fontSize: 24 });
  renderTopHudBar(ctx, app);
}

function renderShopScreen(ctx, app) {
  const r = app.run, s = r.shop, B = drawBox, T = drawText, F = fontOf; if (!s) return;
  ctx.drawImage(getBackdropCanvas('shop'), 0, 0); renderAmbientEmbers(ctx, app.fx);
  if (s.purgingMode) { renderCardPickerGrid(ctx, app, `PURGE A CARD (${s.purgeCost}g)`, r.deck, 0, 'shop_purge_pick', 'shop_purge_cancel'); renderTopHudBar(ctx, app); return; }
  T(ctx, "THE GLASSWRIGHT'S BENCH", 64, 100, F(34), '#ffcf66', 'left');
  T(ctx, 'Buy forged cards, relics, or purge a weak card in the kiln.', 64, 132, F(19, 0, 1), '#d9c5a8', 'left');

  s.cards.forEach((it, i) => {
    const cx = 178 + i * 230, cy = 310;
    if (it.sold) { B(ctx, cx - 78, cy - 110, 156, 220, 12, 'rgba(10,18,22,0.45)'); T(ctx, 'SOLD', cx, cy, F(22), '#7c8f96'); return; }
    const ok = r.gold >= it.price, hov = ok && Math.abs(app.mx - cx) <= 95 && Math.abs(app.my - cy) <= 135;
    renderCard(ctx, it.card, cx, hov ? cy - 10 : cy, hov ? 1.05 : 0.98, { hovered: hov, playable: ok });
    B(ctx, cx - 54, cy + 128, 108, 32, 8, ok ? 'rgba(54,38,10,0.95)' : 'rgba(42,16,16,0.92)', ok ? '#f6c85f' : '#a84444', 2);
    T(ctx, `${it.price}g`, cx, cy + 144, F(19, 1), ok ? '#ffe48c' : '#ff8c8c');
    if (ok) app.hits.push({ kind: 'shop_card', index: i, x: cx - 95, y: cy - 135, w: 190, h: 295 });
  });
  s.relics.forEach((it, i) => {
    const rx = 64 + i * 356, ry = 516, rel = GW_RELICS[it.id], ok = !it.sold && r.gold >= it.price, hov = ok && app.mx >= rx && app.mx <= rx + 336 && app.my >= ry && app.my <= ry + 148;
    B(ctx, rx, ry, 336, 148, 12, hov ? 'rgba(34,52,62,0.96)' : 'rgba(11,24,32,0.92)', it.sold ? '#3a4b52' : (ok ? (hov ? '#fff0c4' : '#f6c85f') : '#7d3a3a'), 2.2);
    if (rel && !it.sold) {
      renderRelicIcon(ctx, it.id, rx + 42, ry + 54, 24);
      ctx.fillStyle = '#ffe082'; ctx.textAlign = 'left'; ctx.textBaseline = 'top'; drawFittedText(ctx, rel.name, rx + 78, ry + 20, 244, 20, 'bold');
      drawWrappedText(ctx, rel.desc, rx + 78, ry + 48, 244, 56, 15, 18, '#d4e4e8', 'left');
      T(ctx, `${it.price}g`, rx + 78, ry + 124, F(20, 1), ok ? '#f6c85f' : '#ff8c8c', 'left');
      if (ok) app.hits.push({ kind: 'shop_relic', index: i, x: rx, y: ry, w: 336, h: 148 });
    } else T(ctx, 'RELIC SOLD', rx + 168, ry + 74, F(22), '#7c8f96');
  });
  const canP = !s.purgedHere && r.gold >= s.purgeCost && r.deck.length > 5;
  drawActionButton(ctx, app, 780, 516, 436, 72, s.purgedHere ? 'PURGE USED' : `PURGE A CARD (${s.purgeCost}g)`, 'shop_purge_open', 0, { disabled: !canP, border: '#ff8a3d', fontSize: 21, sub: 'Remove any card from your deck' });
  drawActionButton(ctx, app, 780, 604, 436, 60, 'LEAVE SHOP → MAP', 'shop_leave', 0, { primary: 1, fontSize: 22 });
  renderTopHudBar(ctx, app);
}

function renderEventScreen(ctx, app) {
  const r = app.run, ev = r.activeEvent, T = drawText, F = fontOf; if (!ev) return;
  ctx.drawImage(getBackdropCanvas('event'), 0, 0); renderAmbientEmbers(ctx, app.fx);
  drawBox(ctx, 180, 108, 920, 616, 18, 'rgba(11,14,28,0.92)', '#9a68d9', 2.6);
  T(ctx, 'WHISPERING PANE · ENCOUNTER', 640, 148, F(16, 1), '#d8a6ff'); T(ctx, ev.title, 640, 194, F(36), '#fff0d6');
  drawWrappedText(ctx, ev.body, 640, 240, 780, 100, 22, 30, '#e3e8f2', 'center');
  if (r.eventResultText) {
    drawBox(ctx, 250, 380, 780, 120, 12, 'rgba(26,22,52,0.92)', '#ffcf5c', 2);
    drawWrappedText(ctx, r.eventResultText, 640, 404, 720, 80, 22, 28, '#ffe9b8', 'center');
    drawActionButton(ctx, app, 470, 560, 340, 66, 'CONTINUE DESCENT', 'event_leave', 0, { primary: 1, fontSize: 23 });
  } else ev.choices.forEach((ch, i) => { const ok = !ch.canPick || ch.canPick(r); drawActionButton(ctx, app, 260, 378 + i * 102, 760, 84, ch.label, 'event_choice', { index: i }, { disabled: !ok, fontSize: 22, border: ok ? '#b685ff' : '#4a4a5e', sub: ch.detail }); });
  renderTopHudBar(ctx, app);
}

function renderResultScreen(ctx, app) {
  const r = app.run, won = r.outcome === 'victory', act = GW_CONFIG.ACTS[(r.act || 1) - 1], T = drawText, F = fontOf;
  ctx.drawImage(getBackdropCanvas(won ? 'reward' : 'act3'), 0, 0); renderAmbientEmbers(ctx, app.fx);
  drawBox(ctx, 110, 58, 1060, 684, 18, 'rgba(6,17,25,0.92)', won ? '#ffcf5c' : '#d95757', 3);
  T(ctx, won ? 'THE SUNKEN BEACON IS RELIT!' : 'THE LAST EMBER FADED', 640, 118, F(48), won ? '#ffd670' : '#ff7b7b');
  T(ctx, won ? `Ilse conquered all three acts of the Glasswick on Seed ${r.seed}.` : `Ilse fell in Act ${act.roman} · ${act.name} (Seed ${r.seed}).`, 640, 162, F(20, 0, 1), '#cfe2ea');
  [['Act Reached', `${r.act} / 3`], ['Chambers Cleared', r.floorsCleared], ['Combats Won', r.combatsWon], ['Elites / Bosses', `${r.elitesSlain} / ${r.bossesSlain}`],
   ['Damage Dealt', r.totalDamage], ['Cards Played', r.totalCardsPlayed], ['Final Deck', `${r.deck.length} Cards`], ['Relics Held', r.relics.length]].forEach(([k, v], i) => {
    const sx = 166 + (i % 4) * 242, sy = 204 + Math.floor(i / 4) * 72;
    drawBox(ctx, sx, sy, 224, 58, 10, 'rgba(13,35,47,0.9)', '#366f82', 1.5);
    T(ctx, k, sx + 112, sy + 18, F(14, 1, 1), '#92b8c4'); T(ctx, v, sx + 112, sy + 42, F(21), '#fff5dc');
  });
  T(ctx, 'FINAL DECK HIGHLIGHTS', 640, 384, F(20), '#ffcf66');
  const rk = c => ({ rare: 30, uncommon: 20, common: 10 }[(GW_CARDS[c.id] || {}).rarity] || 0) + (c.upgraded ? 5 : 0);
  r.deck.slice().sort((a, b) => rk(b) - rk(a)).slice(0, 6).forEach((c, i) => renderCard(ctx, c, 216 + i * 170, 514, 0.88, { playable: 1 }));
  drawActionButton(ctx, app, 350, 658, 260, 58, 'NEW DESCENT', 'result_new', 0, { primary: 1, fontSize: 22 });
  drawActionButton(ctx, app, 670, 658, 260, 58, 'TITLE SCREEN', 'result_title', 0, { fontSize: 22 });
}

function renderCardPickerGrid(ctx, app, title, cards, filterFn, pickKind, cancelKind) {
  ctx.fillStyle = 'rgba(4,12,18,0.9)'; ctx.fillRect(0, 58, 1280, 742); drawText(ctx, title, 640, 102, fontOf(30), '#ffcf66');
  const list = []; cards.forEach((c, i) => { if (!filterFn || filterFn(c)) list.push({ card: c, idx: i }); });
  const maxP = Math.max(0, Math.ceil(list.length / 10) - 1); app.modalPage = Math.max(0, Math.min(app.modalPage || 0, maxP));
  list.slice(app.modalPage * 10, app.modalPage * 10 + 10).forEach((it, i) => {
    const cx = 188 + (i % 5) * 226, cy = 264 + Math.floor(i / 5) * 256, hov = Math.abs(app.mx - cx) <= 90 && Math.abs(app.my - cy) <= 122;
    renderCard(ctx, pickKind === 'rest_upgrade_pick' && hov ? Object.assign({}, it.card, { upgraded: true }) : it.card, cx, hov ? cy - 8 : cy, hov ? 1.02 : 0.94, { hovered: hov, playable: 1 });
    if (pickKind) app.hits.push({ kind: pickKind, deckIndex: it.idx, x: cx - 90, y: cy - 122, w: 180, h: 244 });
  });
  if (maxP > 0) { drawActionButton(ctx, app, 410, 720, 120, 44, '← PREV', 'modal_prev', 0, { disabled: app.modalPage === 0, fontSize: 17 }); drawActionButton(ctx, app, 750, 720, 120, 44, 'NEXT →', 'modal_next', 0, { disabled: app.modalPage >= maxP, fontSize: 17 }); }
  drawActionButton(ctx, app, 550, 720, 180, 44, 'CLOSE (ESC)', cancelKind || 'close_modal', 0, { fontSize: 18 });
}

function renderOverlayModal(ctx, app) {
  const T = drawText, F = fontOf;
  if (app.modal === 'help') {
    ctx.fillStyle = 'rgba(3,10,15,0.88)'; ctx.fillRect(0, 0, 1280, 800);
    drawBox(ctx, 110, 68, 1060, 664, 16, '#091b26', '#ffcf66', 2.6);
    T(ctx, 'GLASSWICK — CONTROLS & KEYWORDS', 640, 108, F(32), '#ffcf66'); T(ctx, 'CONTROLS', 148, 154, F(20), '#5ce0e6', 'left');
    ['Click / Drag Card: Play onto enemy or battlefield', 'Keys 1–9: Select card in hand (press again or click target)',
     'E / Enter: End player turn   ·   Space: Skip animation', 'Tab: View full Deck   ·   F: Speed (1x/2x)   ·   M: Mute   ·   Esc: Close'].forEach((l, i) => T(ctx, '•  ' + l, 154, 188 + i * 30, F(17, 1, 1), '#e8f1f5', 'left'));
    T(ctx, 'KEYWORDS', 148, 336, F(20), '#ffae42', 'left');
    Object.keys(GW_CONFIG.KEYWORDS).forEach((k, i) => {
      const kx = 148 + (i < 7 ? 0 : 510), ky = 370 + (i < 7 ? i : i - 7) * 40;
      T(ctx, k + ':', kx, ky, F(17), '#ffcf66', 'left'); ctx.fillStyle = '#d3e5eb'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      drawFittedText(ctx, GW_CONFIG.KEYWORDS[k], kx + 86, ky, 405, 15, 'normal', 'system-ui, sans-serif');
    });
    drawActionButton(ctx, app, 540, 668, 200, 46, 'CLOSE (ESC)', 'close_modal', 0, { primary: 1, fontSize: 19 });
    return;
  }
  const c = app.run.combat, m = { deck: [app.run.deck, `FULL DECK (${app.run.deck.length} CARDS)`], draw: [c ? c.piles.draw : [], `DRAW PILE (${c ? c.piles.draw.length : 0})`], discard: [c ? c.piles.discard : [], `DISCARD PILE (${c ? c.piles.discard.length : 0})`], exhaust: [c ? c.piles.exhaust : [], `ASH PILE (${c ? c.piles.exhaust.length : 0})`] };
  if (m[app.modal]) renderCardPickerGrid(ctx, app, m[app.modal][1], m[app.modal][0], 0, 0, 'close_modal');
}
