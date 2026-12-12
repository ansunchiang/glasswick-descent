// Main loop, responsive canvas coordinate mapping, mouse/drag/keyboard controls, and enemy turn stepper.

function createGameApp() {
  const cvs = document.getElementById('game-canvas'), q = new URLSearchParams(window.location.search || '');
  const shot = q.get('shot'), sp = q.get('seed'), seed = sp ? `GW-${sp.toUpperCase()}` : generateRunSeedCode(Date.now());
  const run = shot ? buildShotScenario(shot, sp) : createNewRun(seed);
  if (!shot) run.screen = 'title';
  const app = {
    canvas: cvs, ctx: cvs.getContext('2d'), run, savedRun: loadRunFromStorage(), pendingSeed: seed,
    fx: createEffectsManager(), hits: [], mx: -100, my: -100, hoveredHandIdx: -1, selectedCardIdx: -1,
    dragCardIdx: -1, dragStartX: 0, dragStartY: 0, modal: null, modalPage: 0,
    fastMode: false, enemyStepTimer: 0, combatEndTimer: 0, lastFrameTime: 0,
  };
  getBackdropCanvas('title'); getBackdropCanvas('act' + run.act);
  if (shot === 'cover' || shot === 'battle') {
    app.hoveredHandIdx = 2; const p0 = getEnemySlotPosition(0, 3, run.combat.enemies[0]);
    spawnFloatingText(app.fx, p0.x + 28, p0.y - 34, '-12', '#ff9638', 1, 4); spawnFloatingText(app.fx, 214, 214, '+8 Ward', '#70f2ff', 0, 4);
    spawnBurstParticles(app.fx, p0.x, p0.y, '#ff9838', 16);
  } else if (shot === 'boss') {
    app.hoveredHandIdx = 2; const bp = getEnemySlotPosition(0, 1, run.combat.enemies[0]);
    spawnFloatingText(app.fx, bp.x + 92, bp.y - 52, '-34!', '#ffcf54', 1, 4); spawnBurstParticles(app.fx, bp.x, bp.y, '#7df4ff', 20, 1);
  }
  bindInputEvents(app); window.__GW_APP = app; requestAnimationFrame(ts => gameLoop(app, ts)); return app;
}

function mapClientToLogical(cvs, cx, cy) {
  const r = cvs.getBoundingClientRect();
  return { x: ((cx - r.left) / Math.max(1, r.width)) * 1280, y: ((cy - r.top) / Math.max(1, r.height)) * 800 };
}

function findHoveredHandCard(app, x, y) {
  const c = app.run.combat; if (!c || app.run.screen !== 'combat' || app.modal) return -1;
  for (let i = c.piles.hand.length - 1; i >= 0; i--) {
    const l = getHandCardLayout(c.piles.hand.length, i, app.hoveredHandIdx, app.selectedCardIdx);
    if (Math.abs(x - l.x) <= 88 * l.scale && Math.abs(y - l.y) <= 122 * l.scale) return i;
  }
  return -1;
}

function findEnemyAtPoint(app, x, y) {
  const c = app.run.combat; if (!c) return -1;
  for (let i = 0; i < c.enemies.length; i++) {
    const f = c.enemies[i]; if (f.dead) continue;
    const p = getEnemySlotPosition(i, c.enemies.length, f);
    if (Math.hypot(x - p.x, y - p.y) <= 105 * (f.size || 1)) return i;
  }
  return -1;
}

function consumeCombatEvents(app) {
  const c = app.run.combat; if (!c) return;
  const ep = e => getEnemySlotPosition(Math.max(0, c.enemies.indexOf(e)), c.enemies.length, e), fx = app.fx;
  for (const ev of drainCombatEvents(c)) {
    if (ev.type === 'sfx') playGameSfx(ev.name);
    else if (ev.type === 'shake') triggerScreenShake(fx, ev.strength);
    else if (ev.type === 'damage_enemy') { const p = ep(ev.enemy); spawnFloatingText(fx, p.x, p.y - 24, `-${ev.amount}`, ev.isBurn ? '#ff7c36' : '#ffe28a', ev.amount >= 10); spawnBurstParticles(fx, p.x, p.y, ev.isBurn ? '#ff6b2b' : '#ffcf5c', ev.amount >= 10 ? 16 : 9, !ev.isBurn); }
    else if (ev.type === 'float_enemy') { const p = ep(ev.enemy); spawnFloatingText(fx, p.x, p.y - 52, ev.text, ev.color); }
    else if (ev.type === 'damage_player') { spawnFloatingText(fx, 214, 248, `-${ev.amount}`, '#ff5c5c', 1); spawnBurstParticles(fx, 214, 296, '#ff5252', 14); }
    else if (ev.type === 'float_player') spawnFloatingText(fx, 214, 238, ev.text, ev.color);
    else if (ev.type === 'shatter') { spawnBurstParticles(fx, 214, 290, '#78f4ff', 22, 1); triggerScreenShake(fx, 9); }
    else if (ev.type === 'enemy_died') { const p = ep(ev.enemy); spawnBurstParticles(fx, p.x, p.y, '#ffae42', 24, 1); }
    else if (ev.type === 'boss_phase') showTurnBanner(fx, ev.text, 'The guardian breaks its glass seal!', '#ff7d3b');
    else if (ev.type === 'enemy_turn_banner') { showTurnBanner(fx, 'ENEMY TURN', '', '#ff7852'); playGameSfx('turn'); }
    else if (ev.type === 'player_turn' && ev.turn > 1) showTurnBanner(fx, `YOUR TURN · TURN ${ev.turn}`, `Glow ${c.player.glow}/${c.player.maxGlow}`, '#ffcf5c');
    else if (ev.type === 'card_played') { const p = ev.targetEnemy ? ep(ev.targetEnemy) : (ev.def.target === 'all' ? { x: 870, y: 295 } : { x: 214, y: 290 }); spawnCardTrail(fx, 632, 620, p.x, p.y, getCardPalette(ev.def.family).rim); playGameSfx('card'); }
    else if (ev.type === 'combat_victory') { showTurnBanner(fx, 'VICTORY!', '', '#ffd56b'); playGameSfx('victory'); app.combatEndTimer = app.fastMode ? 0.25 : 0.62; }
    else if (ev.type === 'combat_defeat') { showTurnBanner(fx, 'DEFEATED', '', '#ff5c5c'); app.combatEndTimer = app.fastMode ? 0.3 : 0.72; }
  }
}

function attemptPlayHandCard(app, hi, ti) {
  const c = app.run.combat;
  if (!c || c.phase !== 'player' || c.outcome || !playCard(c, hi, ti)) return false;
  app.selectedCardIdx = app.dragCardIdx = app.hoveredHandIdx = -1; consumeCombatEvents(app); return true;
}

function triggerEndTurn(app) {
  const c = app.run.combat; if (!c || c.phase !== 'player' || c.outcome) return;
  app.selectedCardIdx = app.dragCardIdx = -1; beginEnemyTurn(c); consumeCombatEvents(app); app.enemyStepTimer = app.fastMode ? 0.14 : 0.28;
}

function skipCurrentCombatAnimation(app) {
  const c = app.run.combat; if (!c) return;
  if (c.phase === 'enemy' && !c.outcome) { for (let g = 0; g < 16 && c.phase === 'enemy' && !c.outcome; g++) stepNextEnemyAction(c); consumeCombatEvents(app); app.enemyStepTimer = 0; }
  else if (c.outcome && app.combatEndTimer > 0) app.combatEndTimer = 0.01;
}

function handleHitAction(app, h) {
  const r = app.run, k = h.kind; playGameSfx('click');
  const fn = {
    close_modal: () => { app.modal = null; }, modal_prev: () => { app.modalPage = Math.max(0, app.modalPage - 1); }, modal_next: () => { app.modalPage++; },
    toggle_help: () => { app.modal = app.modal === 'help' ? null : 'help'; }, toggle_mute: toggleAudioMute, toggle_speed: () => { app.fastMode = !app.fastMode; },
    title_new: () => { app.run = createNewRun(app.pendingSeed); app.modal = null; app.selectedCardIdx = app.dragCardIdx = -1; },
    result_new: () => { app.pendingSeed = generateRunSeedCode(Date.now()); app.run = createNewRun(app.pendingSeed); app.modal = null; },
    title_continue: () => { if (app.savedRun) { app.run = app.savedRun; app.run.screen = 'map'; } },
    title_reseed: () => { app.pendingSeed = generateRunSeedCode(Date.now() + hashSeedString(app.pendingSeed)); },
    result_title: () => { app.savedRun = loadRunFromStorage(); app.run.screen = 'title'; },
    map_node: () => { enterMapNode(r, h.nodeId); if (r.combat) consumeCombatEvents(app); }, end_turn: () => triggerEndTurn(app),
    reward_card: () => { pickRewardCard(r, h.index); playGameSfx('gold'); }, reward_skip: () => skipRewardCards(r),
    rest_heal: () => { restHealPlayer(r); playGameSfx('glow'); }, rest_upgrade_open: () => { r.restMode = 'upgrade'; app.modalPage = 0; },
    rest_cancel_up: () => { r.restMode = 'choose'; }, rest_upgrade_pick: () => { restUpgradeCard(r, h.deckIndex); playGameSfx('glow'); }, rest_leave: () => leaveRestScreen(r),
    shop_card: () => { if (buyShopCard(r, h.index)) playGameSfx('gold'); }, shop_relic: () => { if (buyShopRelic(r, h.index)) playGameSfx('gold'); },
    shop_purge_open: () => { r.shop.purgingMode = true; app.modalPage = 0; }, shop_purge_cancel: () => { r.shop.purgingMode = false; },
    shop_purge_pick: () => { if (purgeDeckCardInShop(r, h.deckIndex)) playGameSfx('kindle'); }, shop_leave: () => leaveShopScreen(r),
    event_choice: () => pickEventChoice(r, h.index), event_leave: () => leaveEventScreen(r),
  };
  if (k.startsWith('open_')) { app.modal = k.slice(5); app.modalPage = 0; } else if (fn[k]) fn[k]();
}

function bindInputEvents(app) {
  const cvs = app.canvas;
  const hitAt = (pt, skip) => { for (let i = app.hits.length - 1; i >= 0; i--) { const h = app.hits[i]; if (skip && (h.kind === 'enemy' || h.kind === 'relic_tip')) continue; if (pt.x >= h.x && pt.x <= h.x + h.w && pt.y >= h.y && pt.y <= h.y + h.h) return h; } return null; };
  cvs.addEventListener('pointermove', e => { const pt = mapClientToLogical(cvs, e.clientX, e.clientY); app.mx = pt.x; app.my = pt.y; if (app.dragCardIdx < 0) app.hoveredHandIdx = findHoveredHandCard(app, pt.x, pt.y); });
  cvs.addEventListener('pointerdown', e => {
    initAudioOnGesture(); const pt = mapClientToLogical(cvs, e.clientX, e.clientY); app.mx = pt.x; app.my = pt.y;
    if (e.button === 2) { app.selectedCardIdx = app.dragCardIdx = -1; return; }
    if (app.modal) { const h = hitAt(pt, 0); if (h) handleHitAction(app, h); return; }
    if (app.run.screen === 'combat' && app.run.combat) {
      const c = app.run.combat; if (c.outcome) { skipCurrentCombatAnimation(app); return; }
      const hi = findHoveredHandCard(app, pt.x, pt.y);
      if (hi >= 0 && c.phase === 'player') { app.dragCardIdx = hi; app.dragStartX = pt.x; app.dragStartY = pt.y; return; }
      if (app.selectedCardIdx >= 0 && c.phase === 'player') {
        const ei = findEnemyAtPoint(app, pt.x, pt.y), card = c.piles.hand[app.selectedCardIdx], def = card && getCardDef(card.id, card.upgraded);
        if (def && def.target === 'enemy') { if (ei >= 0) { attemptPlayHandCard(app, app.selectedCardIdx, ei); return; } }
        else if (pt.y < 510 && pt.y > 60) { attemptPlayHandCard(app, app.selectedCardIdx, 0); return; }
        app.selectedCardIdx = -1;
      }
    }
    const h = hitAt(pt, 1); if (h) handleHitAction(app, h);
  });
  cvs.addEventListener('pointerup', e => {
    if (app.dragCardIdx < 0) return;
    const pt = mapClientToLogical(cvs, e.clientX, e.clientY), idx = app.dragCardIdx; app.dragCardIdx = -1;
    const c = app.run.combat; if (!c || idx >= c.piles.hand.length) return;
    const def = getCardDef(c.piles.hand[idx].id, c.piles.hand[idx].upgraded);
    if (Math.hypot(pt.x - app.dragStartX, pt.y - app.dragStartY) < 16) {
      if (def.target !== 'enemy') attemptPlayHandCard(app, idx, 0);
      else { const al = getLivingEnemies(c); if (al.length === 1 && canPlayCard(c, idx, c.enemies.indexOf(al[0]))) attemptPlayHandCard(app, idx, c.enemies.indexOf(al[0])); else app.selectedCardIdx = app.selectedCardIdx === idx ? -1 : idx; }
      return;
    }
    if (def.target === 'enemy') { const ei = findEnemyAtPoint(app, pt.x, pt.y); if (ei >= 0) attemptPlayHandCard(app, idx, ei); else if (pt.y < 500 && getLivingEnemies(c).length === 1) attemptPlayHandCard(app, idx, c.enemies.indexOf(getLivingEnemies(c)[0])); }
    else if (pt.y < 530) attemptPlayHandCard(app, idx, 0);
  });
  cvs.addEventListener('contextmenu', e => e.preventDefault());
  window.addEventListener('keydown', e => {
    initAudioOnGesture(); const k = e.key;
    if (k === 'Tab') { e.preventDefault(); app.modal = app.modal === 'deck' ? null : 'deck'; app.modalPage = 0; return; }
    if (k === 'Escape') { if (app.modal) app.modal = null; else if (app.run.screen === 'rest' && app.run.restMode === 'upgrade') app.run.restMode = 'choose'; else if (app.run.screen === 'shop' && app.run.shop && app.run.shop.purgingMode) app.run.shop.purgingMode = false; else app.selectedCardIdx = app.dragCardIdx = -1; return; }
    if (k === 'h' || k === 'H') { app.modal = app.modal === 'help' ? null : 'help'; return; }
    if (k === 'm' || k === 'M') { toggleAudioMute(); return; }
    if (k === 'f' || k === 'F') { app.fastMode = !app.fastMode; return; }
    if (k === ' ') { e.preventDefault(); skipCurrentCombatAnimation(app); return; }
    if (app.modal || app.run.screen !== 'combat' || !app.run.combat) return;
    const c = app.run.combat;
    if ((k === 'e' || k === 'E' || k === 'Enter') && c.phase === 'player' && !c.outcome) triggerEndTurn(app);
    else if (/^[1-9]$/.test(k) && c.phase === 'player' && !c.outcome) {
      const idx = +k - 1;
      if (idx < c.piles.hand.length) { const def = getCardDef(c.piles.hand[idx].id, c.piles.hand[idx].upgraded); if (app.selectedCardIdx === idx || def.target !== 'enemy') attemptPlayHandCard(app, idx, Math.max(0, c.enemies.findIndex(en => !en.dead))); else app.selectedCardIdx = idx; }
    }
  });
}

function updateGameState(app, dt) {
  const sp = app.fastMode ? 2 : 1; updateEffects(app.fx, dt, sp);
  const c = app.run.combat; if (!c) return;
  if (c.player.hitFlash > 0) c.player.hitFlash = Math.max(0, c.player.hitFlash - dt * 3.5);
  for (const f of c.enemies) { if (f.hitFlash > 0) f.hitFlash = Math.max(0, f.hitFlash - dt * 3.5); if (f.lunge > 0) f.lunge = Math.max(0, f.lunge - dt * 3.6 * sp); if (f.dead && f.deathAnim > 0) f.deathAnim = Math.max(0, f.deathAnim - dt * 2.4 * sp); }
  if (c.phase === 'enemy' && !c.outcome) { app.enemyStepTimer -= dt * sp; if (app.enemyStepTimer <= 0) { stepNextEnemyAction(c); consumeCombatEvents(app); app.enemyStepTimer = c.phase === 'enemy' ? 0.28 : 0; } }
  if (c.outcome && app.combatEndTimer > 0) { app.combatEndTimer -= dt * sp; if (app.combatEndTimer <= 0) { finalizeCombatResult(app.run); app.selectedCardIdx = app.dragCardIdx = -1; } }
}

function renderGameFrame(app) {
  app.hits.length = 0; app.ctx.clearRect(0, 0, 1280, 800);
  const fns = { title: renderTitleScreen, map: renderMapScreen, combat: renderCombatScene, reward: renderRewardScreen, rest: renderRestScreen, shop: renderShopScreen, event: renderEventScreen, result: renderResultScreen };
  if (fns[app.run.screen]) fns[app.run.screen](app.ctx, app);
  if (app.modal) { app.hits.length = 0; renderOverlayModal(app.ctx, app); }
}

function gameLoop(app, ts) {
  if (!app.lastFrameTime) app.lastFrameTime = ts;
  const dt = Math.min(0.05, Math.max(0.001, (ts - app.lastFrameTime) / 1000)); app.lastFrameTime = ts;
  updateGameState(app, dt); renderGameFrame(app); requestAnimationFrame(n => gameLoop(app, n));
}

if (typeof window !== 'undefined') window.addEventListener('DOMContentLoaded', () => createGameApp());
