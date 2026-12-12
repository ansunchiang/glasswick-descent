// Complete run state machine: Map, Combat, Rewards, Rest, Shop, Events, Result, Save/Load, and ?shot scenes.

function createNewRun(seedInput) {
  const seed = seedInput ? String(seedInput).toUpperCase() : generateRunSeedCode(Date.now());
  return {
    seed, rngState: createRng(seed).getState(), screen: 'map', act: 1,
    hp: GW_CONFIG.START_HP, maxHp: GW_CONFIG.START_HP, gold: GW_CONFIG.START_GOLD,
    deck: GW_CONFIG.STARTER_DECK.map(id => createCardInstance(id, false)),
    relics: ['brass_wick'], map: generateActMap(1, seed),
    combat: null, reward: null, shop: null, activeEvent: null, eventResultText: null,
    restDone: false, restMode: 'choose', purgeCount: 0,
    floorsCleared: 0, combatsWon: 0, elitesSlain: 0, bossesSlain: 0,
    totalDamage: 0, totalCardsPlayed: 0, outcome: null, usedEventIds: [], routeHistory: [],
  };
}

function getRunRng(run, salt) {
  const r = createRng(run.rngState ^ hashSeedString(salt || 's'));
  run.rngState = r.fork('a').getState();
  return r;
}

function enterMapNode(run, nodeId) {
  if (getReachableNodeIds(run.map).indexOf(nodeId) === -1) return false;
  const node = getMapNode(run.map, nodeId); if (!node) return false;
  run.map.currentNodeId = node.id; node.visited = true; run.floorsCleared++;
  run.routeHistory.push({ act: run.act, row: node.row, type: node.type });
  const rng = getRunRng(run, `n-${run.act}-${node.id}`);
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') {
    run.combat = createCombatState(run, pickEncounterIds(run.act, node.type, node.row, rng), node.type, `${run.seed}-f-${run.act}-${node.id}`);
    run.screen = 'combat';
  } else if (node.type === 'rest') { run.restDone = false; run.restMode = 'choose'; run.screen = 'rest'; }
  else if (node.type === 'shop') { run.shop = generateShopInventory(run, rng); run.screen = 'shop'; }
  else if (node.type === 'event') {
    const u = GW_EVENTS.filter(ev => run.usedEventIds.indexOf(ev.id) === -1);
    const ev = rng.pick(u.length ? u : GW_EVENTS);
    run.usedEventIds.push(ev.id); run.activeEvent = ev; run.eventResultText = null; run.screen = 'event';
  }
  saveRunToStorage(run); return true;
}

function finalizeCombatResult(run) {
  const c = run.combat; if (!c || !c.outcome) return;
  run.hp = c.player.hp; run.maxHp = c.player.maxHp; run.totalDamage += c.stats.damageDealt; run.totalCardsPlayed += c.stats.cardsPlayed;
  if (c.outcome === 'defeat') { run.outcome = 'defeat'; run.combat = null; run.screen = 'result'; clearSavedRun(); return; }

  run.combatsWon++; if (c.nodeType === 'elite') run.elitesSlain++; if (c.nodeType === 'boss') run.bossesSlain++;
  if (hasRelic(run.relics, 'moth_lantern')) run.hp = Math.min(run.maxHp, run.hp + 5);
  if (c.nodeType === 'boss' && run.act >= 3) { run.outcome = 'victory'; run.combat = null; run.screen = 'result'; clearSavedRun(); return; }

  const rng = getRunRng(run, `r-${run.act}-${run.floorsCleared}`);
  const range = c.nodeType === 'boss' ? GW_CONFIG.REWARD_GOLD_BOSS : (c.nodeType === 'elite' ? GW_CONFIG.REWARD_GOLD_ELITE : GW_CONFIG.REWARD_GOLD_NORMAL);
  let gold = rng.int(range[0], range[1]);
  if (hasRelic(run.relics, 'soot_ledger')) gold = Math.round(gold * 1.35);
  run.gold += gold;
  const relicId = c.nodeType === 'elite' ? grantRandomRelic(run, rng, ['common', 'uncommon', 'rare']) : (c.nodeType === 'boss' ? grantRandomRelic(run, rng, ['boss', 'rare']) : null);
  run.reward = { nodeType: c.nodeType, gold, relicId, cards: rollCardRewardChoices(run.act, c.nodeType, rng), picked: false, isActBoss: c.nodeType === 'boss' };
  run.combat = null; run.screen = 'reward'; saveRunToStorage(run);
}

function rollCardRewardChoices(act, type, rng) {
  const used = [], out = [];
  for (let i = 0; i < 3; i++) {
    const r = rng.next();
    let rar = type === 'boss' ? (r < 0.7 ? 'rare' : 'uncommon')
      : (type === 'elite' ? (r < 0.28 ? 'rare' : (r < 0.78 ? 'uncommon' : 'common'))
      : (r < (act === 1 ? 0.08 : act === 2 ? 0.16 : 0.24) ? 'rare' : (r < (act === 1 ? 0.5 : 0.68) ? 'uncommon' : 'common')));
    let pool = getRewardCardPool(rar).filter(id => used.indexOf(id) === -1);
    if (!pool.length) pool = getRewardCardPool().filter(id => used.indexOf(id) === -1);
    const id = rng.pick(pool); used.push(id);
    out.push(createCardInstance(id, act >= 2 && rng.next() < (act === 3 ? 0.3 : 0.15)));
  }
  return out;
}

function pickRewardCard(run, idx) {
  if (!run.reward || run.reward.picked) return false;
  if (idx >= 0 && idx < run.reward.cards.length) run.deck.push(run.reward.cards[idx]);
  run.reward.picked = true; leaveRewardScreen(run); return true;
}
function skipRewardCards(run) { if (!run.reward) return false; run.reward.picked = true; leaveRewardScreen(run); return true; }
function leaveRewardScreen(run) {
  const boss = run.reward && run.reward.isActBoss; run.reward = null;
  if (boss && run.act < 3) { run.act++; run.hp = Math.min(run.maxHp, run.hp + Math.round(run.maxHp * GW_CONFIG.ACT_CLEAR_HEAL_RATIO)); run.map = generateActMap(run.act, run.seed); }
  run.screen = 'map'; saveRunToStorage(run);
}

function restHealPlayer(run) {
  if (run.screen !== 'rest' || run.restDone) return 0;
  const b = run.hp; run.hp = Math.min(run.maxHp, run.hp + Math.round(run.maxHp * GW_CONFIG.REST_HEAL_RATIO));
  run.restDone = true; saveRunToStorage(run); return run.hp - b;
}
function restUpgradeCard(run, idx) {
  const c = run.deck[idx];
  if (run.screen !== 'rest' || run.restDone || !c || c.upgraded || !GW_CARDS[c.id] || !GW_CARDS[c.id].up) return false;
  c.upgraded = true; run.restDone = true; run.restMode = 'choose'; saveRunToStorage(run); return true;
}
function leaveRestScreen(run) { run.screen = 'map'; run.restMode = 'choose'; saveRunToStorage(run); }

function generateShopInventory(run, rng) {
  const used = [], cards = [], fams = ['ember', 'glass', 'echo', 'ember', 'neutral'];
  for (let i = 0; i < 5; i++) {
    const r = rng.next(), rar = i === 4 ? null : (r < 0.18 ? 'rare' : (r < 0.58 ? 'uncommon' : 'common'));
    let pool = getRewardCardPool(rar).filter(id => GW_CARDS[id].family === fams[i] && used.indexOf(id) === -1);
    if (!pool.length) pool = getRewardCardPool().filter(id => used.indexOf(id) === -1);
    const id = rng.pick(pool); used.push(id);
    const d = GW_CARDS[id], base = d.rarity === 'rare' ? GW_CONFIG.CARD_PRICE_RARE : (d.rarity === 'uncommon' ? GW_CONFIG.CARD_PRICE_UNCOMMON : GW_CONFIG.CARD_PRICE_COMMON);
    cards.push({ card: createCardInstance(id, false), price: base + rng.int(-6, 8), sold: false });
  }
  const relics = rng.shuffle(getCollectibleRelicIds(run.relics).filter(id => GW_RELICS[id].rarity !== 'boss')).slice(0, 2).map(id => ({
    id, sold: false, price: GW_CONFIG.RELIC_PRICE_BASE + (GW_RELICS[id].rarity === 'rare' ? 55 : (GW_RELICS[id].rarity === 'uncommon' ? 20 : 0)) + rng.int(-10, 12),
  }));
  return { cards, relics, purgeCost: GW_CONFIG.BASE_PURGE_COST + run.purgeCount * GW_CONFIG.PURGE_COST_STEP, purgedHere: false, purgingMode: false };
}

function buyShopCard(run, i) { const it = run.shop && run.shop.cards[i]; if (!it || it.sold || run.gold < it.price) return false; run.gold -= it.price; it.sold = true; run.deck.push(it.card); saveRunToStorage(run); return true; }
function buyShopRelic(run, i) { const it = run.shop && run.shop.relics[i]; if (!it || it.sold || run.gold < it.price) return false; run.gold -= it.price; it.sold = true; run.relics.push(it.id); if (it.id === 'ember_heart_vial') { run.maxHp += 12; run.hp = Math.min(run.maxHp, run.hp + 12); } saveRunToStorage(run); return true; }
function purgeDeckCardInShop(run, idx) { if (!run.shop || run.shop.purgedHere || run.gold < run.shop.purgeCost || run.deck.length <= 5 || idx < 0 || idx >= run.deck.length) return false; run.gold -= run.shop.purgeCost; run.deck.splice(idx, 1); run.purgeCount++; run.shop.purgedHere = true; run.shop.purgingMode = false; saveRunToStorage(run); return true; }
function leaveShopScreen(run) { run.shop = null; run.screen = 'map'; saveRunToStorage(run); }

function pickEventChoice(run, idx) {
  const ch = run.activeEvent && !run.eventResultText && run.activeEvent.choices[idx];
  if (!ch || (ch.canPick && !ch.canPick(run))) return false;
  run.eventResultText = ch.apply(run, getRunRng(run, `ev-${run.activeEvent.id}-${idx}`)); saveRunToStorage(run); return true;
}
function leaveEventScreen(run) { run.activeEvent = null; run.eventResultText = null; run.screen = 'map'; saveRunToStorage(run); }

function saveRunToStorage(run) {
  try {
    if (typeof localStorage === 'undefined' || !run || run.screen === 'title' || run.screen === 'result') return;
    const s = {};
    ['seed', 'rngState', 'act', 'hp', 'maxHp', 'gold', 'deck', 'relics', 'map', 'purgeCount', 'floorsCleared', 'combatsWon', 'elitesSlain', 'bossesSlain', 'totalDamage', 'totalCardsPlayed', 'usedEventIds', 'routeHistory'].forEach(k => { s[k] = run[k]; });
    localStorage.setItem(GW_CONFIG.SAVE_KEY, JSON.stringify(s));
  } catch {}
}
function loadRunFromStorage() {
  try {
    const s = typeof localStorage !== 'undefined' && JSON.parse(localStorage.getItem(GW_CONFIG.SAVE_KEY) || 'null');
    return s && s.map && Array.isArray(s.deck) ? Object.assign(createNewRun(s.seed), s, { screen: 'map', combat: null, reward: null, shop: null, activeEvent: null, eventResultText: null, restDone: false, restMode: 'choose' }) : null;
  } catch { return null; }
}
function clearSavedRun() { try { if (typeof localStorage !== 'undefined') localStorage.removeItem(GW_CONFIG.SAVE_KEY); } catch {} }

function advanceShotMapPath(map, steps) {
  // Find a path from row 0 that lands on a branching node (2 glowing next choices) so Map shows clear route choice!
  let start = map.grid[0].find(n0 => n0.next.some(id1 => { const n1 = getMapNode(map, id1); return n1 && n1.next.some(id2 => { const n2 = getMapNode(map, id2); return n2 && n2.next.length >= 2; }); })) || map.grid[0][0];
  let n = start;
  for (let i = 0; i < steps && n; i++) {
    n.visited = true; map.currentNodeId = n.id;
    const br = n.next.map(id => getMapNode(map, id)).find(x => x && (i === steps - 2 ? x.next.length >= 2 : x.next.some(id2 => (getMapNode(map, id2) || { next: [] }).next.length >= 2)));
    n = br || (n.next.length ? getMapNode(map, n.next[0]) : null);
  }
}

function buildShotScenario(mode, seedParam) {
  const seed = seedParam ? `GW-${String(seedParam).toUpperCase()}` : 'GW-7491', run = createNewRun(seed);
  const mk = s => s.split(',').map(x => createCardInstance(x.replace('+', ''), x.endsWith('+')));
  if (mode === 'cover' || mode === 'battle') {
    Object.assign(run, { act: 1, hp: 58, maxHp: 72, gold: 94, floorsCleared: 3, relics: ['brass_wick', 'sea_glass_lens', 'cinder_phial', 'hollow_fork'], deck: mk('cinder_volley+,prism_guard,shatter_barrage,resonant_chime,flare_lance,wick_lash,pane_guard+,tinder_spark+,glass_tap,splinter_shot,hearth_ward,double_glint,kindling_oil,glaze_shell') });
    advanceShotMapPath(run.map, 3);
    const c = createCombatState(run, ['lamp_eel', 'brineglass_knight', 'tide_chandler'], 'battle', 'cover-7');
    c.turn = 3; Object.assign(c.player, { glow: 2, ward: 12, shards: 2, echo: 1, stoked: 2 });
    c.piles.hand = run.deck.slice(0, 5); c.piles.draw = run.deck.slice(5, 11); c.piles.discard = run.deck.slice(11); c.piles.exhaust = mk('lantern_flare');
    Object.assign(c.enemies[0], { hp: 18, kindle: 5, intent: { kind: 'attack', dmg: 11, label: 'Glass Snap' } });
    Object.assign(c.enemies[1], { hp: 36, ward: 8, brittle: 2, intent: { kind: 'multi', dmg: 6, hits: 2, label: 'Twin Halberd' } });
    Object.assign(c.enemies[2], { hp: 31, kindle: 3, intent: { kind: 'curse', card: 'brine_mire', count: 1, ward: 6, label: 'Tallow Hex' } });
    run.combat = c; run.screen = 'combat';
  } else if (mode === 'map') {
    Object.assign(run, { act: 2, hp: 61, maxHp: 78, gold: 148, floorsCleared: 10, relics: ['brass_wick', 'sea_glass_lens', 'cinder_phial', 'kiln_tongs', 'tidebell_clapper'], map: generateActMap(2, seed), screen: 'map' });
    run.deck.push(...mk('cinder_volley+,shatter_barrage,resonant_chime+,wildfire_arc,aegis_spire,reverb_strike'));
    advanceShotMapPath(run.map, 3);
  } else if (mode === 'reward') {
    Object.assign(run, { act: 2, hp: 64, maxHp: 78, gold: 162, relics: ['brass_wick', 'sea_glass_lens', 'cinder_phial', 'drowned_rosary'], screen: 'reward', reward: { nodeType: 'elite', gold: 38, relicId: 'drowned_rosary', cards: mk('sun_in_glass,shatter_barrage+,grand_reprise'), picked: false, isActBoss: false } });
  } else if (mode === 'shop') {
    Object.assign(run, { act: 2, hp: 56, maxHp: 78, gold: 215, relics: ['brass_wick', 'sea_glass_lens', 'cinder_phial', 'hollow_fork'], screen: 'shop' });
    run.shop = generateShopInventory(run, createRng('shop-7'));
  } else if (mode === 'boss') {
    Object.assign(run, { act: 3, hp: 64, maxHp: 84, gold: 186, floorsCleared: 22, relics: ['brass_wick', 'cinder_phial', 'drowned_rosary', 'kiln_tongs', 'frostglass_crown', 'beacon_core'], map: generateActMap(3, seed), deck: mk('cataclysm_wick+,furnace_burst+,prismatic_nova+,obsidian_mirror,echoing_chord+,cinder_volley+,shatter_barrage+,kiln_heart+,aegis_spire+,tinder_spark+,glass_tap+,reverb_strike,smelting_vow,beacon_pulse,alchemist_salve') });
    run.map.currentNodeId = run.map.bossId;
    const c = createCombatState(run, ['vesper_sovereign'], 'boss', 'boss-3');
    c.turn = 5; Object.assign(c.player, { glow: 3, maxGlow: 4, ward: 24, shards: 4, echo: 1, stoked: 4, blaze: 3 });
    c.piles.hand = run.deck.slice(0, 5); c.piles.draw = run.deck.slice(5, 11); c.piles.discard = run.deck.slice(11); c.piles.exhaust = mk('kiln_heart+,grand_reprise+');
    Object.assign(c.enemies[0], { hp: 96, phase: 2, ward: 16, kindle: 18, brittle: 2, stoked: 3, intent: { kind: 'multi', dmg: 10, hits: 3, label: 'Prism Tempest' } });
    run.combat = c; run.screen = 'combat';
  } else if (mode === 'victory') {
    Object.assign(run, { act: 3, hp: 54, maxHp: 84, gold: 248, floorsCleared: 24, combatsWon: 14, elitesSlain: 3, bossesSlain: 3, totalDamage: 1842, totalCardsPlayed: 216, outcome: 'victory', screen: 'result', relics: ['brass_wick', 'cinder_phial', 'drowned_rosary', 'kiln_tongs', 'beacon_core'] });
    run.deck.push(...mk('sun_in_glass+,prismatic_nova+,grand_reprise+,shatter_barrage+,kiln_heart+,echoing_chord+'));
  } else run.screen = 'title';
  return run;
}
