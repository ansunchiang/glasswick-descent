// Pure, DOM-free turn-based combat engine for GLASSWICK: Descent of the Last Ember.

function emitCombatEvent(c, type, data) { c.events.push(Object.assign({ type }, data)); }

function createCombatState(run, enemyIds, nodeType, seed) {
  const rng = createRng(seed || `${run.seed}-c-${run.act}-${run.floorsCleared}`), r = run.relics.slice();
  const maxGlow = GW_CONFIG.BASE_GLOW + (hasRelic(r, 'cracked_astrolabe') ? 1 : 0) + (hasRelic(r, 'beacon_core') ? 1 : 0);
  const c = {
    rng, relics: r, nodeType: nodeType || 'battle', act: run.act, turn: 0, phase: 'player', enemyActionCursor: 0,
    cardsPlayedThisTurn: 0, attacksPlayedThisCombat: 0, echoWellUsedThisTurn: false,
    player: { hp: run.hp, maxHp: run.maxHp, ward: 0, glow: maxGlow, maxGlow, shards: 0, echo: 0, stoked: 0, blaze: 0, temper: 0, brittle: 0, dimmed: 0, keepWardTurns: 0, hitFlash: 0, powers: { cinderAura: 0, glassMantle: 0, mirrorWard: 0, shardForge: 0, echoWell: 0, emberFeedback: 0, lanternSurge: 0 } },
    enemies: enemyIds.map(id => createEnemyInstance(id, rng)), piles: createCombatPiles(run.deck, rng),
    outcome: null, events: [], stats: { damageDealt: 0, damageTaken: 0, cardsPlayed: 0, shatters: 0 },
  };
  applyStartOfCombatRelics(c); startPlayerTurn(c); return c;
}

function drainCombatEvents(c) { return c.events.splice(0, c.events.length); }
function getLivingEnemies(c) { return c.enemies.filter(e => !e.dead && e.hp > 0); }
function getRandomLivingEnemy(c) { const a = getLivingEnemies(c); return a.length ? c.rng.pick(a) : null; }

function applyStartOfCombatRelics(c) {
  const p = c.player, r = c.relics, has = id => hasRelic(r, id);
  if (has('brass_wick')) { p.shards++; const f = getRandomLivingEnemy(c); if (f) applyKindleToEnemy(c, f, 2, 1); }
  if (has('sea_glass_lens')) p.ward += 7;
  if (has('prism_monocle')) p.shards += 2;
  if (has('hollow_fork')) p.echo++;
  if (has('kiln_tongs')) { p.stoked++; p.blaze++; }
  if (has('beacon_core')) p.stoked += 2;
  if (has('cracked_astrolabe')) addCardToPile(c.piles, 'damp_ash', 'discard', 0, c.rng);
}

function startPlayerTurn(c) {
  if (c.outcome) return;
  c.turn++; c.phase = 'player'; c.cardsPlayedThisTurn = 0; c.echoWellUsedThisTurn = false;
  const p = c.player;
  if (p.keepWardTurns > 0) p.keepWardTurns--;
  else if (c.turn > 1) p.ward = Math.min(p.ward, hasRelic(c.relics, 'frostglass_crown') ? 6 : 0);
  p.glow = p.maxGlow + p.powers.lanternSurge;
  if (hasRelic(c.relics, 'tidebell_clapper') && c.turn % 3 === 0) { p.glow++; emitCombatEvent(c, 'float_player', { text: '+1 Glow', color: '#ffae42' }); }
  if (c.turn > 1) { if (p.brittle > 0) p.brittle--; if (p.dimmed > 0) p.dimmed--; }
  if (p.powers.cinderAura > 0) getLivingEnemies(c).forEach(f => applyKindleToEnemy(c, f, p.powers.cinderAura, 0));
  if (hasRelic(c.relics, 'coral_hourglass')) { getLivingEnemies(c).forEach(f => dealRawDamageToEnemy(c, f, 3, 0)); if (checkCombatOutcome(c)) return; }
  drawCardsFromPiles(c.piles, GW_CONFIG.BASE_DRAW + (c.turn === 1 && hasRelic(c.relics, 'annealed_compass') ? 1 : 0), c.rng, p, c.events);
  emitCombatEvent(c, 'player_turn', { turn: c.turn });
}

function canPlayCard(c, hi, ti) {
  if (!c || c.phase !== 'player' || c.outcome) return false;
  const card = c.piles.hand[hi], def = card && getCardDef(card.id, card.upgraded);
  if (!def || def.unplayable) return false;
  const cost = getEffectiveCardCost(card);
  if (cost < 0 || cost > c.player.glow) return false;
  if (def.target === 'enemy') { const en = ti != null ? c.enemies[ti] : getLivingEnemies(c)[0]; if (!en || en.dead || en.hp <= 0) return false; }
  return true;
}

function playCard(c, hi, ti) {
  if (!canPlayCard(c, hi, ti)) return false;
  const card = c.piles.hand.splice(hi, 1)[0], def = getCardDef(card.id, card.upgraded), p = c.player, ev = (t, d) => emitCombatEvent(c, t, d);
  let target = def.target === 'enemy' ? ((ti != null && c.enemies[ti] && !c.enemies[ti].dead) ? c.enemies[ti] : getLivingEnemies(c)[0]) : null;
  p.glow -= getEffectiveCardCost(card); card.tempCost = null; c.cardsPlayedThisTurn++; c.stats.cardsPlayed++;
  ev('card_played', { card, def, targetEnemy: target });

  let casts = 1;
  if (p.echo > 0 && def.type !== 'Status' && def.type !== 'Curse') {
    p.echo--; casts = 2; ev('float_player', { text: 'ECHO x2!', color: '#7db4ff' }); ev('sfx', { name: 'echo' });
    if (p.powers.echoWell > 0 && !c.echoWellUsedThisTurn) { c.echoWellUsedThisTurn = true; drawCardsFromPiles(c.piles, p.powers.echoWell, c.rng, p, c.events); }
  }
  for (let k = 0; k < casts && !c.outcome; k++) {
    if (def.target === 'enemy' && (!target || target.dead)) { target = getLivingEnemies(c)[0] || null; if (!target) break; }
    executeCardEffects(c, def, target); checkCombatOutcome(c);
  }
  if (!c.outcome) {
    if (def.family === 'glass' && p.powers.shardForge > 0) { p.shards += p.powers.shardForge; ev('float_player', { text: `+${p.powers.shardForge} Shard`, color: '#5ce0e6' }); }
    if (def.type === 'Power' && hasRelic(c.relics, 'bell_metal_ring')) { p.glow++; drawCardsFromPiles(c.piles, 1, c.rng, p, c.events); ev('float_player', { text: 'Bell Ring +1 Glow', color: '#f2c761' }); }
    if (hasRelic(c.relics, 'vesper_mirror') && c.cardsPlayedThisTurn % 4 === 0) gainPlayerWard(c, 5);
  }
  (def.exhaust || def.type === 'Power' ? c.piles.exhaust : c.piles.discard).push(card);
  checkCombatOutcome(c); return true;
}

function computePlayerAttackDamage(c, base, en, first) {
  const p = c.player;
  let d = base + p.stoked + (first && !c.attacksPlayedThisCombat && hasRelic(c.relics, 'salt_flint') ? 5 : 0);
  if (p.dimmed > 0) d = Math.floor(d * GW_CONFIG.DIMMED_MULT);
  if (en && en.brittle > 0) d = Math.floor(d * GW_CONFIG.BRITTLE_MULT);
  return Math.max(0, d);
}

function dealRawDamageToEnemy(c, en, amt, direct) {
  if (!en || en.dead || en.hp <= 0) return 0;
  let rem = Math.max(0, Math.floor(amt)), ev = (t, d) => emitCombatEvent(c, t, d);
  if (en.ward > 0 && direct) { const b = Math.min(en.ward, rem); en.ward -= b; rem -= b; }
  if (rem > 0) {
    en.hp = Math.max(0, en.hp - rem); en.hitFlash = 1; c.stats.damageDealt += rem;
    ev('damage_enemy', { enemy: en, amount: rem, isBurn: !direct });
    if (rem >= 14) ev('shake', { strength: Math.min(14, rem * 0.45) });
  } else ev('float_enemy', { enemy: en, text: 'WARDED', color: '#5ce0e6' });
  if (en.hp > 0 && en.phases >= 2 && en.phase === 1 && en.hp <= Math.floor(en.maxHp * 0.5)) {
    en.phase = 2; en.ward += 12; en.stoked += 2; en.turnIndex = 0; en.intent = pickEnemyIntent(en);
    ev('boss_phase', { enemy: en, text: `${en.name}: PHASE II` }); ev('shake', { strength: 12 }); ev('sfx', { name: 'phase' });
  }
  if (en.hp <= 0) { en.hp = 0; en.dead = true; en.deathAnim = 1; ev('enemy_died', { enemy: en }); ev('sfx', { name: 'kill' }); }
  return rem;
}

function applyKindleToEnemy(c, en, amt, skipRelic) {
  if (!en || en.dead) return;
  const tot = Math.max(1, amt + c.player.blaze + (!skipRelic && hasRelic(c.relics, 'cinder_phial') ? 1 : 0));
  en.kindle += tot; emitCombatEvent(c, 'float_enemy', { enemy: en, text: `+${tot} Kindle`, color: '#ff7b2e' }); emitCombatEvent(c, 'sfx', { name: 'kindle' });
}

function gainPlayerWard(c, amt) {
  const tot = Math.max(0, amt + c.player.temper); if (tot <= 0) return;
  c.player.ward += tot; emitCombatEvent(c, 'float_player', { text: `+${tot} Ward`, color: '#5ce0e6' }); emitCombatEvent(c, 'sfx', { name: 'ward' });
}

function executeCardEffects(c, def, target) {
  const p = c.player, fp = (text, color) => emitCombatEvent(c, 'float_player', { text, color }), fe = (enemy, text, color) => emitCombatEvent(c, 'float_enemy', { enemy, text, color }), sfx = name => emitCombatEvent(c, 'sfx', { name });
  const tgts = all => all ? getLivingEnemies(c) : (target && !target.dead ? [target] : []);
  let didAtk = false;
  const hit = (list, base, n, snd) => { for (let h = 0; h < (n || 1); h++) { list.forEach(f => dealRawDamageToEnemy(c, f, computePlayerAttackDamage(c, base, f, !didAtk && h === 0), 1)); sfx(snd || 'hit'); } didAtk = true; };

  for (const { op, v, a, b } of def.eff) {
    if (c.outcome) break;
    if (op === 'dmg' || op === 'dmgAll') hit(tgts(op === 'dmgAll'), v, a);
    else if (op === 'dmgRand') { for (let h = 0; h < (a || 1); h++) { const f = getRandomLivingEnemy(c); if (f) hit([f], v, 1); } }
    else if (op === 'dmgPerShard') { const n = p.shards; if (b & 1) p.shards = 0; hit(tgts(!!(b & 2)), v + n * a, 1, n > 0 ? 'shatter' : 'hit'); }
    else if (op === 'dmgEqualWard') { if (target && !target.dead) hit([target], Math.floor(p.ward * v), 1); }
    else if (op === 'dmgKindle') { if (target && !target.dead) { dealRawDamageToEnemy(c, target, target.kindle * v, 0); sfx('kindle'); } }
    else if (op === 'dmgPerPlayed') hit(tgts(!!b), v + Math.max(0, c.cardsPlayedThisTurn - 1) * a, 1);
    else if (op === 'ward') gainPlayerWard(c, v);
    else if (op === 'wardPerCard') gainPlayerWard(c, v * c.piles.hand.length);
    else if (op === 'wardKeep') { p.keepWardTurns = Math.max(p.keepWardTurns, 1); fp('Ward Retained', '#5ce0e6'); }
    else if (op === 'kindle') tgts(!!a).forEach(f => applyKindleToEnemy(c, f, v, 0));
    else if (op === 'doubleKindle') tgts(!!a).forEach(f => { if (f.kindle > 0) { f.kindle *= 2; fe(f, `x2 Kindle (${f.kindle})`, '#ff6b2b'); sfx('kindle'); } });
    else if (op === 'spreadKindle') { if (target && target.kindle > 0) { getLivingEnemies(c).forEach(f => { if (f !== target) { f.kindle += target.kindle; fe(f, `+${target.kindle} Kindle`, '#ff7b2e'); } }); sfx('kindle'); } }
    else if (op === 'ignite') { for (let t = 0; t < (v || 1); t++) tgts(!!a).forEach(f => { if (!f.dead && f.kindle > 0) { dealRawDamageToEnemy(c, f, f.kindle, 0); if (p.powers.emberFeedback > 0) gainPlayerWard(c, p.powers.emberFeedback); } }); sfx('kindle'); }
    else if (op === 'brittle' || op === 'dimmed') tgts(!!a).forEach(f => { f[op] += v; fe(f, `+${v} ${op[0].toUpperCase() + op.slice(1)}`, op === 'brittle' ? '#7ee6ff' : '#a896ff'); });
    else if (op === 'draw') drawCardsFromPiles(c.piles, v, c.rng, p, c.events);
    else if (op === 'heal') { const bf = p.hp; p.hp = Math.min(p.maxHp, p.hp + v); if (p.hp > bf) fp(`+${p.hp - bf} HP`, '#6ef29b'); }
    else if (op === 'cleanse') { p.brittle = 0; p.dimmed = 0; fp('Cleansed', '#6ef29b'); }
    else if (op === 'hpLoss') { p.hp = Math.max(1, p.hp - v); fp(`-${v} HP`, '#e84d4d'); }
    else if (op === 'discountHand') { const pk = c.rng.shuffle(c.piles.hand.filter(x => getEffectiveCardCost(x) > 0)).slice(0, a || 1); pk.forEach(x => { x.tempCost = Math.max(0, getEffectiveCardCost(x) - (v || 1)); }); if (pk.length) fp(`Discount x${pk.length}`, '#7db4ff'); }
    else if (op === 'recoverDiscard') { for (let k = 0; k < (v || 1) && c.piles.discard.length && c.piles.hand.length < GW_CONFIG.MAX_HAND; k++) { const r = c.piles.discard.pop(); c.piles.hand.push(r); emitCombatEvent(c, 'draw', { card: r }); } }
    else if (op === 'exhaustRandom') {
      if (c.piles.hand.length) { const bad = c.piles.hand.findIndex(x => GW_CARDS[x.id] && (GW_CARDS[x.id].rarity === 'curse' || GW_CARDS[x.id].rarity === 'status')); c.piles.exhaust.push(c.piles.hand.splice(bad >= 0 ? bad : c.rng.int(0, c.piles.hand.length - 1), 1)[0]); }
      if (b) gainPlayerWard(c, b); if (a) drawCardsFromPiles(c.piles, a, c.rng, p, c.events);
    } else if (op === 'shatterNow') {
      const w = p.ward; if (w > 0) { p.ward = 0; const g = Math.max(1, Math.floor(w / 4)); p.shards += g; c.stats.shatters++; emitCombatEvent(c, 'shatter', { shards: g }); sfx('shatter'); getLivingEnemies(c).forEach(f => dealRawDamageToEnemy(c, f, w, 0)); }
    } else if (op === 'power' && p.powers[a] !== undefined) { p.powers[a] += v; fp(def.name, '#ffae42'); sfx('glow'); }
    else if (p[op] !== undefined) {
      p[op] += v; fp(`+${v} ${op[0].toUpperCase() + op.slice(1)}`, { shards: '#5ce0e6', echo: '#7db4ff', glow: '#ffae42', stoked: '#ff8a3d', blaze: '#ff602e', temper: '#5ce0e6' }[op] || '#ffae42');
      if (op === 'shards' || op === 'echo' || op === 'glow') sfx(op === 'shards' ? 'shard' : op);
    }
  }
  if (didAtk) c.attacksPlayedThisCombat++;
}

function dealDamageToPlayer(c, raw, atk) {
  const p = c.player, dmg = Math.max(0, Math.floor(raw)), ev = (t, d) => emitCombatEvent(c, t, d); if (dmg <= 0) return;
  const had = p.ward; let over = dmg;
  if (p.ward > 0) { const b = Math.min(p.ward, over); p.ward -= b; over -= b; }
  if (had > 0 && p.ward === 0) {
    const g = hasRelic(c.relics, 'drowned_rosary') ? 2 : GW_CONFIG.SHATTER_SHARD_GAIN;
    p.shards += g; c.stats.shatters++; ev('shatter', { shards: g }); ev('float_player', { text: `SHATTER! +${g} Shard`, color: '#5ce0e6' }); ev('sfx', { name: 'shatter' });
    if (hasRelic(c.relics, 'drowned_rosary')) getLivingEnemies(c).forEach(f => dealRawDamageToEnemy(c, f, 5, 0));
    if (p.powers.mirrorWard > 0 && atk && !atk.dead) dealRawDamageToEnemy(c, atk, p.powers.mirrorWard, 0);
  }
  if (over > 0) { p.hp = Math.max(0, p.hp - over); p.hitFlash = 1; c.stats.damageTaken += over; ev('damage_player', { amount: over }); ev('shake', { strength: Math.min(16, 4 + over * 0.5) }); ev('sfx', { name: 'player_hit' }); }
  else if (had > 0) { ev('float_player', { text: `WARDED (${dmg})`, color: '#5ce0e6' }); ev('sfx', { name: 'ward' }); }
  checkCombatOutcome(c);
}

function beginEnemyTurn(c) {
  if (c.phase !== 'player' || c.outcome) return false;
  if (c.player.powers.glassMantle > 0) gainPlayerWard(c, c.player.powers.glassMantle);
  discardHandAtEndOfTurn(c.piles, c.player, c.events); c.player.echo = 0;
  if (checkCombatOutcome(c)) return true;
  c.phase = 'enemy'; c.enemyActionCursor = 0; emitCombatEvent(c, 'enemy_turn_banner'); return true;
}

function stepNextEnemyAction(c) {
  if (c.phase !== 'enemy' || c.outcome) return false;
  while (c.enemyActionCursor < c.enemies.length && c.enemies[c.enemyActionCursor].dead) c.enemyActionCursor++;
  if (c.enemyActionCursor >= c.enemies.length) { if (!c.outcome) startPlayerTurn(c); return false; }
  const en = c.enemies[c.enemyActionCursor++]; en.ward = 0;
  if (en.kindle > 0) {
    dealRawDamageToEnemy(c, en, en.kindle, 0);
    if (c.player.powers.emberFeedback > 0) gainPlayerWard(c, c.player.powers.emberFeedback);
    if (!(hasRelic(c.relics, 'brimstone_crucible') && en.kindle >= 6)) en.kindle = Math.max(0, en.kindle - 1);
    emitCombatEvent(c, 'sfx', { name: 'kindle' });
    if (checkCombatOutcome(c) || en.dead) return true;
  }
  const mv = en.intent;
  if (mv) { en.lunge = 1; emitCombatEvent(c, 'enemy_act', { enemy: en, move: mv }); executeEnemyMove(c, en, mv); }
  if (en.brittle > 0) en.brittle--; if (en.dimmed > 0) en.dimmed--;
  if (!en.dead) en.intent = pickEnemyIntent(en);
  checkCombatOutcome(c); return true;
}

function executeEnemyMove(c, en, mv) {
  const p = c.player, ev = (t, d) => emitCombatEvent(c, t, d), d = () => computeEnemyAttackDamage(en, mv.dmg, p);
  if (mv.ward) { en.ward += mv.ward; ev('float_enemy', { enemy: en, text: `+${mv.ward} Ward`, color: '#5ce0e6' }); }
  if (mv.stoked) { en.stoked += mv.stoked; ev('float_enemy', { enemy: en, text: `+${mv.stoked} Stoked`, color: '#ffae42' }); }
  if (mv.kind === 'attack' || mv.kind === 'ward_attack') dealDamageToPlayer(c, d(), en);
  else if (mv.kind === 'multi') { for (let i = 0; i < (mv.hits || 2) && !c.outcome; i++) dealDamageToPlayer(c, d(), en); }
  else if (mv.kind === 'attack_status') { dealDamageToPlayer(c, d(), en); if (!c.outcome && mv.status) { p[mv.status] += (mv.val || 1); ev('float_player', { text: `+${mv.val || 1} ${mv.status[0].toUpperCase() + mv.status.slice(1)}`, color: '#b66bff' }); } }
  else if (mv.kind === 'curse') {
    if (mv.dmg) dealDamageToPlayer(c, d(), en);
    for (let i = 0; i < (mv.count || 1); i++) addCardToPile(c.piles, mv.card || 'damp_ash', 'discard', 0, c.rng);
    ev('float_player', { text: `+${mv.count || 1} ${(GW_CARDS[mv.card || 'damp_ash'] || {}).name || 'Curse'}`, color: '#b66bff' }); ev('sfx', { name: 'curse' });
  } else if (mv.kind === 'summon') {
    if (getLivingEnemies(c).length < 3 && mv.minion) { const m = createEnemyInstance(mv.minion, c.rng); c.enemies.push(m); ev('float_enemy', { enemy: m, text: 'SUMMONED', color: '#ffae42' }); }
    else dealDamageToPlayer(c, computeEnemyAttackDamage(en, 10, p), en);
  } else ev('sfx', { name: 'ward' });
}

function endPlayerTurnImmediate(c) { if (beginEnemyTurn(c)) for (let g = 0; g < 20 && c.phase === 'enemy' && !c.outcome; g++) stepNextEnemyAction(c); }

function checkCombatOutcome(c) {
  if (c.outcome) return c.outcome;
  if (c.player.hp <= 0) { c.player.hp = 0; c.outcome = 'defeat'; c.phase = 'done'; emitCombatEvent(c, 'combat_defeat'); return 'defeat'; }
  if (!getLivingEnemies(c).length) { c.outcome = 'victory'; c.phase = 'done'; emitCombatEvent(c, 'combat_victory'); return 'victory'; }
  return null;
}
