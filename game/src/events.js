// 8 original narrative encounters inside the Glasswick spire.

function makeEvent(id, title, body, choices) { return { id, title, body, choices }; }
function evHeal(r, amt) { const b = r.hp; r.hp = Math.min(r.maxHp, r.hp + amt); return r.hp - b; }

var GW_EVENTS = [
  makeEvent('singing_kiln', 'The Singing Kiln', 'A cracked kiln hums in the flooded nave, amber coals glowing behind its grate.', [
    { label: 'Anneal a card in the coals', detail: 'Upgrade a random card. Lose 6 HP.', apply(r, g) { r.hp = Math.max(1, r.hp - 6); const u = upgradeRandomDeckCard(r.deck, g); return u ? `${getCardDef(u.id, 1).name} glows bright. (-6 HP)` : 'You warm your hands. (-6 HP)'; } },
    { label: 'Sift the brass ash-pan', detail: 'Gain 55 Gold.', apply(r) { r.gold += 55; return 'You recover 55 brass coins.'; } },
    { label: 'Rest beside the warm flue', detail: 'Heal 14 HP.', apply(r) { return `Warmth returns (+${evHeal(r, 14)} HP).`; } },
  ]),
  makeEvent('drowned_apothecary', 'The Drowned Apothecary', 'Rows of sealed amber phials bob beneath green glass; one glows with liquid fire.', [
    { label: 'Drink the Ember Draught', detail: '+8 Max HP & heal 8. Gain Hairline Crack curse.', apply(r) { r.maxHp += 8; evHeal(r, 8); r.deck.push(createCardInstance('hairline_crack', 0)); return '+8 Max HP, though Hairline Crack enters your deck.'; } },
    { label: 'Pocket the Glass Salve', detail: 'Add Glass Salve to your deck.', apply(r) { r.deck.push(createCardInstance('alchemist_salve', 0)); return 'You stow a sealed Glass Salve.'; } },
    { label: 'Move on quietly', detail: 'Heal 8 HP.', apply(r) { return `You catch your breath (+${evHeal(r, 8)} HP).`; } },
  ]),
  makeEvent('mirror_still_water', 'Mirror of Still Water', 'Black rainwater pools on a silvered pane. Your reflection carries a brighter flame.', [
    { label: 'Surrender a burden', detail: 'Remove 1 curse or starter card.', apply(r, g) { const m = removeWeakestCard(r.deck, g); return m ? `The water swallows ${getCardDef(m.id, m.upgraded).name}.` : 'The mirror ripples softly.'; } },
    { label: 'Reach for the brighter flame', detail: 'Gain a random Rare card. Lose 8 HP.', apply(r, g) { r.hp = Math.max(1, r.hp - 8); const id = g.pick(getRewardCardPool('rare')); r.deck.push(createCardInstance(id, 0)); return `Cold water bites (-8 HP), leaving ${getCardDef(id, 0).name}.`; } },
  ]),
  makeEvent('sleepless_glassblower', 'The Sleepless Glassblower', 'An elderly lantern-wright spins molten threads atop a dry ledge.', [
    { label: 'Commission a Relic (65g)', detail: 'Pay 65 Gold for a random Relic.', canPick: r => r.gold >= 65, apply(r, g) { r.gold -= 65; const id = grantRandomRelic(r, g, ['common', 'uncommon']); return id ? `He sets ${GW_RELICS[id].name} into your palm.` : 'His tray is bare.'; } },
    { label: 'Re-temper two panes (45g)', detail: 'Upgrade 2 random cards for 45g.', canPick: r => r.gold >= 45, apply(r, g) { r.gold -= 45; const n = [upgradeRandomDeckCard(r.deck, g), upgradeRandomDeckCard(r.deck, g)].filter(Boolean).map(c => getCardDef(c.id, 1).name); return n.length ? `Annealed: ${n.join(' & ')}.` : 'All cards gleam.'; } },
    { label: 'Share lantern stories', detail: 'Gain 30 Gold and heal 6 HP.', apply(r) { r.gold += 30; return `He offers 30g and warm tea (+${evHeal(r, 6)} HP).`; } },
  ]),
  makeEvent('sunken_reliquary', 'Sunken Reliquary', 'A brass reliquary rests behind a stained-glass lattice crusted in salt.', [
    { label: 'Pry the lattice open', detail: 'Gain a Relic. Lose 10 HP.', apply(r, g) { r.hp = Math.max(1, r.hp - 10); const id = grantRandomRelic(r, g, ['common', 'uncommon', 'rare']); return id ? `Glass bites (-10 HP), claiming ${GW_RELICS[id].name}!` : 'Only brass dust (-10 HP).'; } },
    { label: 'Melt the salt lock slowly', detail: 'Gain 40 Gold and Refined Oil.', apply(r) { r.gold += 40; r.deck.push(createCardInstance('oil_flask', 0)); return 'You claim 40g and Refined Oil safely.'; } },
  ]),
  makeEvent('salt_shrine', 'Salt-Eaten Shrine', 'A drowned altar bears three lantern emblems: Flame, Shard, and Bell.', [
    { label: 'Invoke Flame', detail: 'Gain an upgraded Ember uncommon card.', apply(r, g) { const id = g.pick(getRewardCardPool('uncommon').filter(k => GW_CARDS[k].family === 'ember')); r.deck.push(createCardInstance(id, 1)); return `Sparks etch ${getCardDef(id, 1).name}.`; } },
    { label: 'Invoke Shard', detail: 'Gain an upgraded Glass uncommon card.', apply(r, g) { const id = g.pick(getRewardCardPool('uncommon').filter(k => GW_CARDS[k].family === 'glass')); r.deck.push(createCardInstance(id, 1)); return `Refraction forms ${getCardDef(id, 1).name}.`; } },
    { label: 'Invoke Bell', detail: 'Gain an upgraded Echo uncommon card.', apply(r, g) { const id = g.pick(getRewardCardPool('uncommon').filter(k => GW_CARDS[k].family === 'echo')); r.deck.push(createCardInstance(id, 1)); return `A clear chime grants ${getCardDef(id, 1).name}.`; } },
  ]),
  makeEvent('stray_moth', 'The Stray Lamp-Moth', 'A translucent lantern-moth circles Ilse\'s staff, trailing warm gold pollen.', [
    { label: 'Feed it lantern oil', detail: 'Heal 18 HP and gain 25 Gold.', apply(r) { r.gold += 25; return `Warm pollen mends wounds (+${evHeal(r, 18)} HP, +25g).`; } },
    { label: 'Follow to a flooded cache', detail: 'Gain 70 Gold. Add Sunken Dread curse.', apply(r) { r.gold += 70; r.deck.push(createCardInstance('sunken_dread', 0)); return 'You scoop 70g, stirring a Sunken Dread.'; } },
  ]),
  makeEvent('bell_rope_fog', 'Bell-Rope in the Fog', 'A braided brass cord hangs from an invisible vault: "ONE TOLL FOR THE BRAVE."', [
    { label: 'Pull the bell-rope', detail: 'Upgrade 1 random card and gain 35g.', apply(r, g) { r.gold += 35; const u = upgradeRandomDeckCard(r.deck, g); return u ? `Coins fall (+35g) and temper ${getCardDef(u.id, 1).name}!` : 'Coins rain down (+35g).'; } },
    { label: 'Cut a brass strand', detail: '+6 Max HP and remove 1 weak card.', apply(r, g) { r.maxHp += 6; evHeal(r, 6); const m = removeWeakestCard(r.deck, g); return m ? `+6 Max HP; shed ${getCardDef(m.id, m.upgraded).name}.` : 'Reinforced lantern (+6 Max HP).'; } },
  ]),
];

function upgradeRandomDeckCard(deck, rng) {
  const c = deck.filter(x => !x.upgraded && GW_CARDS[x.id] && GW_CARDS[x.id].up);
  if (!c.length) return null; const p = rng.pick(c); p.upgraded = true; return p;
}

function removeWeakestCard(deck, rng) {
  const bad = deck.filter(x => GW_CARDS[x.id] && (GW_CARDS[x.id].rarity === 'curse' || GW_CARDS[x.id].rarity === 'status'));
  const st = deck.filter(x => GW_CARDS[x.id] && GW_CARDS[x.id].rarity === 'starter');
  const pool = bad.length ? bad : (st.length ? st : deck);
  if (!pool.length || deck.length <= 5) return null;
  const t = rng.pick(pool), i = deck.indexOf(t); if (i >= 0) deck.splice(i, 1); return t;
}

function grantRandomRelic(run, rng, tiers) {
  const pool = Object.keys(GW_RELICS).filter(id => run.relics.indexOf(id) === -1 && (!tiers || tiers.indexOf(GW_RELICS[id].rarity) !== -1));
  if (!pool.length) return null;
  const p = rng.pick(pool); run.relics.push(p);
  if (p === 'ember_heart_vial') { run.maxHp += 12; evHeal(run, 12); }
  return p;
}
