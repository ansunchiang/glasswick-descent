// Battlefield & Top HUD renderer: Route strip, Relics, Glow orb, Piles, Hand, and Tooltips.

function getEnemySlotPosition(i, total, en) {
  if (total === 1) return { x: 910, y: en && en.tier === 'boss' ? 278 : 298 };
  if (total === 2) return { x: i ? 1045 : 780, y: 302 };
  return { x: [648, 882, 1112][i] || 882, y: i === 1 ? 288 : 306 };
}

function getHandCardLayout(n, i, hov, sel) {
  const sp = n <= 5 ? 162 : Math.max(96, 770 / n), norm = n > 1 ? (i / (n - 1)) * 2 - 1 : 0;
  let x = 632 - ((n - 1) * sp) * 0.5 + i * sp, y = 678 + Math.abs(norm) * 14, rot = norm * 0.055, scale = 1;
  if (i === hov || i === sel) { y = 636; rot = 0; scale = 1.15; } else if (hov >= 0) x += i < hov ? -24 : 24;
  return { x, y, rot, scale };
}

function renderTopHudBar(ctx, app) {
  const run = app.run, c = run.combat, hp = c ? c.player.hp : run.hp, mhp = c ? c.player.maxHp : run.maxHp, act = GW_CONFIG.ACTS[(run.act || 1) - 1] || GW_CONFIG.ACTS[0];
  const B = drawBox, T = drawText, D = drawDisc, F = fontOf;
  ctx.save();
  const bg = ctx.createLinearGradient(0, 0, 0, 58); bg.addColorStop(0, 'rgba(5,16,23,0.96)'); bg.addColorStop(1, 'rgba(8,24,34,0.9)');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, 1280, 58); ctx.fillStyle = 'rgba(212,154,71,0.45)'; ctx.fillRect(0, 57, 1280, 2);

  B(ctx, 14, 11, 134, 36, 9, 'rgba(58,16,22,0.92)', '#e85d5d', 1.8); T(ctx, '♥', 24, 29, F(20), '#ff6b6b', 'left'); T(ctx, `${hp}/${mhp}`, 48, 29, F(20, 1), '#fff5e6', 'left');
  B(ctx, 156, 11, 96, 36, 9, 'rgba(48,34,10,0.92)', '#f6c85f', 1.8); D(ctx, 174, 29, 8, '#f6c85f'); T(ctx, `${run.gold}g`, 188, 29, F(20, 1), '#fff5d6', 'left');

  const cn = run.map && run.map.currentNodeId ? getMapNode(run.map, run.map.currentNodeId) : null;
  ctx.fillStyle = '#f5cb78'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  drawFittedText(ctx, `ACT ${act.roman} · ${act.name.toUpperCase()}`, 264, 22, 276, 18, 'bold');
  T(ctx, `Chamber ${cn ? cn.row + 1 : 1}/8  ·  Seed ${run.seed}`, 264, 43, F(15, 1, 1), '#9ec4cf', 'left');

  for (let i = 0; i < Math.min(run.relics.length, 7); i++) {
    const rx = 564 + i * 37; renderRelicIcon(ctx, run.relics[i], rx, 29, 16);
    app.hits.push({ kind: 'relic_tip', relicId: run.relics[i], x: rx - 17, y: 12, w: 34, h: 34 });
  }

  // Mini Route / Map Strip in Top Bar
  const sx = 824, sw = 204, cr = cn ? cn.row : -1;
  B(ctx, sx, 10, sw, 38, 9, 'rgba(6,22,31,0.9)', '#367487', 1.5);
  ctx.strokeStyle = 'rgba(130,210,225,0.35)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(sx + 18, 29); ctx.lineTo(sx + sw - 18, 29); ctx.stroke();
  for (let r = 0; r < 8; r++) {
    const nx = sx + 18 + (r / 7) * (sw - 36), bs = r === 7, dn = r < cr, ac = r === cr;
    D(ctx, nx, 29, bs ? 8 : (ac ? 7 : 5), ac ? '#ffae42' : (dn ? '#5ce0e6' : (bs ? '#d94848' : '#1b3d4a')), ac ? '#fff4cc' : '#85c4d4', ac ? 2.2 : 1.2);
  }
  drawHudButton(ctx, app, 1038, 11, 102, 36, `DECK ${run.deck.length}`, 'open_deck', '#5ce0e6');
  drawHudButton(ctx, app, 1146, 11, 42, 36, app.fastMode ? '2x' : '1x', 'toggle_speed', app.fastMode ? '#ffae42' : '#8db3bf');
  drawHudButton(ctx, app, 1192, 11, 38, 36, GW_AUDIO.muted ? 'M×' : '♪', 'toggle_mute', GW_AUDIO.muted ? '#e86868' : '#8db3bf');
  drawHudButton(ctx, app, 1234, 11, 36, 36, '?', 'toggle_help', '#f5cb78');
  ctx.restore();
}

function drawHudButton(ctx, app, x, y, w, h, lbl, action, col) {
  const hov = app.mx >= x && app.mx <= x + w && app.my >= y && app.my <= y + h;
  drawBox(ctx, x, y, w, h, 8, hov ? 'rgba(34,72,88,0.95)' : 'rgba(10,29,40,0.92)', hov ? '#fff0c4' : (col || '#4f8596'), 1.6);
  ctx.fillStyle = col || '#f7eedc'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  drawFittedText(ctx, lbl, x + w * 0.5, y + h * 0.5, w - 8, 16, 'bold', 'system-ui, sans-serif');
  app.hits.push({ kind: action, x, y, w, h });
}

function renderCombatScene(ctx, app) {
  const run = app.run, c = run.combat; if (!c) return;
  const time = app.fx.time, sh = getShakeOffset(app.fx);
  ctx.save(); ctx.translate(sh.x, sh.y);
  ctx.drawImage(getBackdropCanvas('act' + run.act), 0, 0); renderAmbientEmbers(ctx, app.fx);
  renderHeroIlse(ctx, 214, 304, c, time);

  let hovE = -1;
  c.enemies.forEach((f, i) => {
    const p = getEnemySlotPosition(i, c.enemies.length, f), h = !f.dead && Math.hypot(app.mx - p.x, app.my - p.y) < 92 * (f.size || 1);
    if (h) hovE = i;
    renderEnemyEntity(ctx, f, p.x, p.y, c.player, time, (app.dragCardIdx >= 0 || app.selectedCardIdx >= 0) && h);
    if (!f.dead) app.hits.push({ kind: 'enemy', index: i, x: p.x - 86, y: p.y - 115, w: 172, h: 245 });
  });

  const tg = ctx.createLinearGradient(0, 520, 0, 800); tg.addColorStop(0, 'rgba(4,13,19,0)'); tg.addColorStop(0.35, 'rgba(4,13,19,0.72)'); tg.addColorStop(1, 'rgba(3,10,15,0.95)');
  ctx.fillStyle = tg; ctx.fillRect(0, 520, 1280, 280);

  renderGlowCounterOrb(ctx, 84, 616, c.player.glow, c.player.maxGlow, time);
  renderPileStackBadge(ctx, app, 84, 738, 'DRAW', c.piles.draw.length, '#5ce0e6', 'open_draw');
  renderEndTurnButton(ctx, app, 1184, 616, c.phase === 'player' && !c.outcome);
  renderPileStackBadge(ctx, app, 1196, 738, 'DISCARD', c.piles.discard.length, '#e8a85c', 'open_discard');
  if (c.piles.exhaust.length) drawHudButton(ctx, app, 1084, 672, 168, 30, `ASH PILE: ${c.piles.exhaust.length}`, 'open_exhaust', '#c88cff');

  const hand = c.piles.hand, tgt = hovE >= 0 ? c.enemies[hovE] : null, ord = [];
  for (let i = 0; i < hand.length; i++) if (i !== app.hoveredHandIdx && i !== app.selectedCardIdx && i !== app.dragCardIdx) ord.push(i);
  [app.selectedCardIdx, app.hoveredHandIdx, app.dragCardIdx].forEach(i => { if (i >= 0 && i < hand.length && ord.indexOf(i) === -1) ord.push(i); });

  for (const i of ord) {
    const card = hand[i], def = getCardDef(card.id, card.upgraded), lay = getHandCardLayout(hand.length, i, app.hoveredHandIdx, app.selectedCardIdx), dr = i === app.dragCardIdx;
    renderCard(ctx, card, dr && def.target !== 'enemy' ? app.mx : lay.x, dr && def.target !== 'enemy' ? Math.min(app.my, 640) : lay.y, dr ? 1.08 : lay.scale, {
      rot: dr ? 0 : lay.rot, inHand: 1, playable: canPlayCard(c, i, hovE >= 0 ? hovE : null),
      hovered: i === app.hoveredHandIdx, selected: i === app.selectedCardIdx || dr, combat: c, targetEnemy: tgt,
    });
  }

  const ai = app.dragCardIdx >= 0 ? app.dragCardIdx : app.selectedCardIdx;
  if (ai >= 0 && ai < hand.length && getCardDef(hand[ai].id, hand[ai].upgraded).target === 'enemy') {
    const lay = getHandCardLayout(hand.length, ai, app.hoveredHandIdx, app.selectedCardIdx);
    const ep = hovE >= 0 ? getEnemySlotPosition(hovE, c.enemies.length, c.enemies[hovE]) : null;
    const tx = ep ? ep.x : app.mx, ty = ep ? ep.y - 10 : app.my, col = hovE >= 0 ? '#ffcf54' : '#5ce0e6';
    ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 5; ctx.setLineDash([12, 8]);
    ctx.beginPath(); ctx.moveTo(lay.x, lay.y - 80); ctx.quadraticCurveTo((lay.x + tx) * 0.5, Math.min(lay.y - 80, ty) - 110, tx, ty); ctx.stroke();
    ctx.setLineDash([]); drawDisc(ctx, tx, ty, hovE >= 0 ? 13 : 8, col); ctx.restore();
  }
  renderForegroundEffects(ctx, app.fx); ctx.restore();
  renderTopHudBar(ctx, app); renderCombatTooltips(ctx, app, hovE);
}

function renderGlowCounterOrb(ctx, cx, cy, glow, maxGlow, time) {
  ctx.save();
  const p = 1 + Math.sin(time * 3.5) * 0.04, a = ctx.createRadialGradient(cx, cy, 8, cx, cy, 60 * p);
  a.addColorStop(0, glow > 0 ? 'rgba(255,198,84,0.74)' : 'rgba(90,120,130,0.25)'); a.addColorStop(0.58, glow > 0 ? 'rgba(255,118,34,0.24)' : 'rgba(20,40,50,0.1)'); a.addColorStop(1, 'rgba(0,0,0,0)');
  drawDisc(ctx, cx, cy, 60 * p, a);
  const g = ctx.createRadialGradient(cx - 10, cy - 12, 4, cx, cy, 42);
  if (glow > 0) { g.addColorStop(0, '#fff2b0'); g.addColorStop(0.45, '#ff9d2e'); g.addColorStop(1, '#7a2b09'); } else { g.addColorStop(0, '#495a63'); g.addColorStop(1, '#18242b'); }
  drawDisc(ctx, cx, cy, 42, g, '#f5cb78', 3.5);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = fontOf(31); ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(18,7,2,0.88)';
  const txt = `${glow}/${maxGlow}`; ctx.strokeText(txt, cx, cy - 2); ctx.fillStyle = '#fffdf2'; ctx.fillText(txt, cx, cy - 2);
  drawBox(ctx, cx - 38, cy + 32, 76, 22, 8, '#091a24', '#f5cb78', 1.6); drawText(ctx, 'GLOW', cx, cy + 43, fontOf(14, 1), '#ffcf66');
  ctx.restore();
}

function renderPileStackBadge(ctx, app, cx, cy, lbl, cnt, col, action) {
  const x = cx - 48, y = cy - 26, h = app.mx >= x && app.mx <= x + 96 && app.my >= y && app.my <= y + 52;
  drawBox(ctx, x, y, 96, 52, 10, h ? 'rgba(24,58,74,0.96)' : 'rgba(8,24,34,0.92)', h ? '#fff0c4' : col, 2.2);
  drawText(ctx, cnt, cx, cy - 6, fontOf(24), '#fff'); drawText(ctx, lbl, cx, cy + 15, fontOf(13, 1), col);
  app.hits.push({ kind: action, x, y, w: 96, h: 52 });
}

function renderEndTurnButton(ctx, app, cx, cy, en) {
  const x = cx - 77, y = cy - 29, hov = en && app.mx >= x && app.mx <= x + 154 && app.my >= y && app.my <= y + 58;
  const g = ctx.createLinearGradient(x, y, x, y + 58);
  if (!en) { g.addColorStop(0, '#2a363d'); g.addColorStop(1, '#141c21'); } else if (hov) { g.addColorStop(0, '#ffbf47'); g.addColorStop(1, '#c96214'); } else { g.addColorStop(0, '#d98a2b'); g.addColorStop(1, '#7a3c0c'); }
  drawBox(ctx, x, y, 154, 58, 13, g, en ? '#fff1bd' : '#4d616b', 2.6);
  drawText(ctx, en ? 'END TURN' : 'FOE TURN', cx, cy - 6, fontOf(21), en ? '#fffdf5' : '#8da0aa');
  drawText(ctx, en ? 'Press [E]' : 'Resolving...', cx, cy + 16, fontOf(13, 1), en ? '#ffe9b0' : '#6c7e87');
  if (en) app.hits.push({ kind: 'end_turn', x, y, w: 154, h: 58 });
}

function renderCombatTooltips(ctx, app, hovE) {
  for (const h of app.hits) {
    if (h.kind === 'relic_tip' && app.mx >= h.x && app.mx <= h.x + h.w && app.my >= h.y && app.my <= h.y + h.h) {
      const r = GW_RELICS[h.relicId]; if (r) drawFloatingTooltipBox(ctx, Math.min(app.mx, 960), 66, 290, r.name, r.desc, r.color); return;
    }
  }
  if (hovE >= 0 && app.dragCardIdx < 0 && app.run.combat) {
    const f = app.run.combat.enemies[hovE], mv = f && !f.dead && f.intent;
    if (mv) {
      const d = mv.dmg ? computeEnemyAttackDamage(f, mv.dmg, app.run.combat.player) : 0;
      const desc = mv.kind === 'multi' ? `Deals ${d} dmg ${mv.hits}x.` : (mv.kind === 'attack' || mv.kind === 'ward_attack' ? `Deals ${d} dmg${mv.ward ? ` + ${mv.ward} Ward` : ''}.` : (mv.kind === 'attack_status' ? `Deals ${d} dmg + ${mv.val} ${mv.status}.` : (mv.kind === 'curse' ? `Adds ${mv.count} hazard(s)${mv.ward ? ` + ${mv.ward} Ward` : ''}.` : (mv.kind === 'summon' ? `Summons Wick-Mote + ${mv.ward} Ward.` : `Gains ${mv.ward || 0} Ward & ${mv.stoked || 0} Stoked.`))));
      const p = getEnemySlotPosition(hovE, app.run.combat.enemies.length, f);
      drawFloatingTooltipBox(ctx, Math.max(20, Math.min(p.x - 140, 960)), 68, 290, `${f.name}: ${mv.label}`, desc, '#ffae42');
    }
  }
}

function drawFloatingTooltipBox(ctx, x, y, w, title, body, accent) {
  drawBox(ctx, x, y, w, 88, 10, 'rgba(5,16,23,0.96)', accent || '#5ce0e6', 2);
  ctx.fillStyle = accent || '#ffcf5c'; ctx.textAlign = 'left'; ctx.textBaseline = 'top'; drawFittedText(ctx, title, x + 12, y + 10, w - 24, 18, 'bold');
  drawWrappedText(ctx, body, x + 12, y + 36, w - 24, 44, 15, 18, '#e6f0f2', 'left');
}
