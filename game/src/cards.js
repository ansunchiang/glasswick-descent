// 81 original Glasswick cards (Starter, Ember, Glass, Echo, Neutral, Status/Curse), each upgradeable to +.

var GW_CARDS = {};
const _F = { e: 'ember', g: 'glass', c: 'echo', n: 'neutral', x: 'curse' };
const _T = { A: 'Attack', S: 'Skill', P: 'Power', T: 'Status', C: 'Curse' };
const _R = { s: 'starter', c: 'common', u: 'uncommon', r: 'rare', t: 'status', x: 'curse' };
const _G = { e: 'enemy', s: 'self', a: 'all' };

function parseCardEffects(str) {
  if (!str) return [];
  const out = [], specs = [
    [/^da(\d+)(?:x(\d+))?$/, m => ({ op: 'dmgAll', v: +m[1], a: +(m[2] || 1), b: 0 })],
    [/^dr(\d+)x(\d+)$/, m => ({ op: 'dmgRand', v: +m[1], a: +m[2], b: 0 })],
    [/^d(\d+)(?:x(\d+))?$/, m => ({ op: 'dmg', v: +m[1], a: +(m[2] || 1), b: 0 })],
    [/^ps(\d+)\+(\d+)([sa]*)$/, m => ({ op: 'dmgPerShard', v: +m[1], a: +m[2], b: (m[3].includes('s') ? 1 : 0) | (m[3].includes('a') ? 2 : 0) })],
    [/^pp(\d+)\+(\d+)(a?)$/, m => ({ op: 'dmgPerPlayed', v: +m[1], a: +m[2], b: m[3] ? 1 : 0 })],
    [/^dw(\d+)$/, m => ({ op: 'dmgEqualWard', v: +m[1], a: 0, b: 0 })],
    [/^dk(\d+)$/, m => ({ op: 'dmgKindle', v: +m[1], a: 0, b: 0 })],
    [/^wc(\d+)$/, m => ({ op: 'wardPerCard', v: +m[1], a: 0, b: 0 })],
    [/^wk$/, () => ({ op: 'wardKeep', v: 1, a: 0, b: 0 })],
    [/^w(\d+)$/, m => ({ op: 'ward', v: +m[1], a: 0, b: 0 })],
    [/^k(\d+)(a?)$/, m => ({ op: 'kindle', v: +m[1], a: m[2] ? 1 : 0, b: 0 })],
    [/^kd(a?)$/, m => ({ op: 'doubleKindle', v: 0, a: m[1] ? 1 : 0, b: 0 })],
    [/^ks$/, () => ({ op: 'spreadKindle', v: 0, a: 0, b: 0 })],
    [/^ig(\d+)(a?)$/, m => ({ op: 'ignite', v: +m[1], a: m[2] ? 1 : 0, b: 0 })],
    [/^br(\d+)(a?)$/, m => ({ op: 'brittle', v: +m[1], a: m[2] ? 1 : 0, b: 0 })],
    [/^dm(\d+)(a?)$/, m => ({ op: 'dimmed', v: +m[1], a: m[2] ? 1 : 0, b: 0 })],
    [/^(sh|ec|gl|r|st|bl|tp|hl|hp|rc)(\d+)$/, m => ({ op: { sh: 'shards', ec: 'echo', gl: 'glow', r: 'draw', st: 'stoked', bl: 'blaze', tp: 'temper', hl: 'heal', hp: 'hpLoss', rc: 'recoverDiscard' }[m[1]], v: +m[2], a: 0, b: 0 })],
    [/^cl$/, () => ({ op: 'cleanse', v: 0, a: 0, b: 0 })],
    [/^sn$/, () => ({ op: 'shatterNow', v: 0, a: 0, b: 0 })],
    [/^dc(\d+)x(\d+)$/, m => ({ op: 'discountHand', v: +m[1], a: +m[2], b: 0 })],
    [/^ex(\d+)\+(\d+)$/, m => ({ op: 'exhaustRandom', v: 1, a: +m[1], b: +m[2] })],
    [/^pw:([a-zA-Z]+):(\d+)$/, m => ({ op: 'power', v: +m[2], a: m[1], b: 0 })],
  ];
  for (const tok of str.split(',')) for (const [re, fn] of specs) { const m = re.exec(tok); if (m) { out.push(fn(m)); break; } }
  return out;
}

function registerCardsFromTable(rows) {
  for (const [spec, effStr, upStr, fl] of rows) {
    const [id, name, m, art] = spec.split('|'), o = fl || {};
    const card = {
      id, name, family: _F[m[0]], type: _T[m[1]], rarity: _R[m[2]], cost: m[3] === 'x' ? -1 : +m[3], target: _G[m[4]], art,
      eff: parseCardEffects(effStr), retain: !!o.ret, exhaust: !!o.exh, unplayable: !!o.unp, ethereal: !!o.eth,
      endTurnDmg: o.etd || 0, endTurnDim: o.etm || 0, onDrawWardLoss: o.dwl || 0, descOverride: o.desc || null,
    };
    if (upStr || o.uc !== undefined) {
      card.up = {};
      if (upStr) card.up.eff = parseCardEffects(upStr);
      if (o.uc !== undefined) card.up.cost = o.uc;
    }
    GW_CARDS[id] = card;
  }
}

registerCardsFromTable([
  // Starter (4)
  ['wick_lash|Wick Lash|eAs1e|flame', 'd6', 'd9'], ['pane_guard|Pane Guard|gSs1s|shield', 'w5', 'w8'],
  ['tinder_spark|Tinder Spark|eAs1e|spark', 'd4,k3', 'd6,k5'], ['glass_tap|Glass Tap|gAs1e|shard', 'd4,w4,sh1', 'd6,w6,sh1'],
  // Ember (22)
  ['cinder_volley|Cinder Volley|eAc1e|flame', 'd4x2,k2', 'd5x2,k4'], ['hearth_ward|Hearth Ward|eSc1e|brazier', 'w6,k3', 'w9,k4'],
  ['scorch_draft|Scorch Draft|eSc1a|wave', 'k4a,dm1a', 'k6a,dm2a'], ['ember_jab|Ember Jab|eAc0e|needle', 'd4,k2', 'd6,k3'],
  ['coal_toss|Coal Toss|eAc1a|flame', 'dr5x2,k2a', 'dr6x3,k2a'], ['ash_sweep|Ash Sweep|eAc1a|blade', 'da6,k2a', 'da9,k3a'],
  ['stoking_breath|Stoking Breath|eSc1s|brazier', 'st2,r1', 'st3,r1'], ['flare_lance|Flare Lance|eAc2e|spear', 'd14,k4', 'd19,k6'],
  ['kindling_oil|Kindling Oil|eSc1e|brazier', 'k6,br1', 'k8,br2'], ['furnace_burst|Furnace Burst|eAu2e|flame', 'd10,ig1', 'd14,ig2'],
  ['wildfire_arc|Wildfire Arc|eSu1e|brazier', 'k4,ks', 'k6,ks'], ['blazing_mantle|Blazing Mantle|ePu1s|core', 'bl2', 'bl3'],
  ['pyre_detonate|Pyre Detonate|eAu1e|nova', 'dk2', 'dk3', { exh: 1 }], ['bellows_roar|Bellows Roar|eSu1e|flame', 'kd', 'kd', { uc: 0 }],
  ['soot_shroud|Soot Shroud|eSu1s|brazier', 'w9,k3a', 'w13,k4a'], ['searing_brand|Searing Brand|eAu1e|spear', 'd8,br2', 'd12,br3', { ret: 1 }],
  ['lantern_flare|Lantern Flare|eSu0s|sun', 'hp3,gl2,r1', 'hp2,gl2,r2', { exh: 1 }], ['kiln_heart|Kiln Heart|ePr2s|core', 'pw:cinderAura:3,bl1', 'pw:cinderAura:4,bl2', { uc: 1 }],
  ['sun_in_glass|Sun in Glass|eAr2a|sun', 'da14,k5a', 'da20,k7a'], ['cataclysm_wick|Cataclysm Wick|eSr2a|brazier', 'kda,ig1a', 'kda,ig1a', { exh: 1, uc: 1 }],
  ['phoenix_oil|Ember Rebirth|ePr1s|sun', 'pw:emberFeedback:3,st2', 'pw:emberFeedback:5,st3'], ['smelting_vow|Smelting Vow|eAr2e|blade', 'd18,st3,k5', 'd24,st4,k7'],
  // Glass (22)
  ['pane_bash|Pane Bash|gAc1e|shard', 'w5,d5', 'w8,d7'], ['prism_guard|Prism Guard|gSc1s|prism', 'w7,sh1', 'w10,sh2'],
  ['splinter_shot|Splinter Shot|gAc1e|shard', 'ps5+4', 'ps7+5'], ['frosted_edge|Frosted Edge|gAc1e|blade', 'd7,br2', 'd10,br3'],
  ['brine_shield|Brine Shield|gSc2s|prism', 'w14', 'w19', { ret: 1 }], ['crystal_needle|Crystal Needle|gAc0e|needle', 'd4,sh1', 'd6,sh2'],
  ['glaze_shell|Glaze Shell|gSc1s|mirror', 'w8,r1', 'w11,r1'], ['cut_glass|Cut Glass|gAc1a|shard', 'da5,sh1', 'da8,sh2'],
  ['fracture_bolt|Fracture Bolt|gAc1e|spear', 'd8,dm1', 'd11,dm2'], ['shatter_barrage|Shatter Barrage|gAu1e|shard', 'ps4+7s', 'ps6+10s'],
  ['aegis_spire|Aegis Spire|gSu2s|prism', 'w12,wk', 'w17,wk'], ['shard_storm|Shard Storm|gAu2a|shard', 'ps6+5sa', 'ps9+7sa'],
  ['tempered_hull|Tempered Hull|gPu1s|mirror', 'tp2', 'tp3'], ['mirror_crack|Mirror Crack|gSu1s|mirror', 'sn', 'sn', { uc: 0 }],
  ['refracting_wall|Refracting Wall|gPu1s|prism', 'pw:mirrorWard:7', 'pw:mirrorWard:11'], ['faceted_lance|Faceted Lance|gAu1e|spear', 'dw1', 'dw1', { uc: 0 }],
  ['brittle_wave|Brittle Wave|gSu1a|prism', 'br2a,w6,sh1', 'br3a,w9,sh2'], ['cathedral_pane|Cathedral Pane|gPr2s|prism', 'pw:glassMantle:6,tp1', 'pw:glassMantle:8,tp2', { uc: 1 }],
  ['prismatic_nova|Prismatic Nova|gAr2a|star', 'sh3,ps8+5a', 'sh4,ps10+6a'], ['obsidian_mirror|Obsidian Mirror|gSr2s|mirror', 'w18,sh2,dm2a', 'w24,sh3,dm3a'],
  ['shard_engine|Shard Engine|gPr1s|core', 'pw:shardForge:1', 'pw:shardForge:1', { uc: 0 }], ['diamond_bastion|Beacon Bastion|gSr2s|prism', 'w26,wk', 'w36,wk', { exh: 1 }],
  // Echo (21)
  ['resonant_chime|Resonant Chime|cSc1s|bell', 'ec1,w4', 'ec1,w7,r1'], ['double_glint|Double Glint|cAc1e|spear', 'd4x2,r1', 'd6x2,r1'],
  ['quick_flicker|Quick Flicker|cSc0s|bell', 'r2', 'r3'], ['bell_tap|Bell Tap|cAc0e|bell', 'd5', 'd8'],
  ['still_water|Still Water|cSc1s|bell', 'w6,dc1x1', 'w9,dc1x2'], ['ripple_cut|Ripple Cut|cAc1e|blade', 'pp5+2', 'pp7+3'],
  ['tideshift|Tideshift|cSc1s|bell', 'gl1,r2', 'gl2,r2'], ['humming_spark|Humming Spark|cAc1e|bell', 'd6,gl1', 'd9,gl1'],
  ['echoing_chord|Echoing Chord|cSu1s|bell', 'ec1,r1', 'ec1,r1', { ret: 1, uc: 0 }], ['harmonic_surge|Harmonic Surge|cSu0s|sun', 'gl2', 'gl3', { exh: 1 }],
  ['reverb_strike|Reverb Volley|cAu2e|spear', 'd6x3', 'd8x3'], ['lantern_loop|Lantern Loop|cSu1s|bell', 'rc1,w5', 'rc1,w7', { uc: 0 }],
  ['cadence_ward|Cadence Ward|cSu1s|bell', 'wc3', 'wc4'], ['whisper_step|Whisper Step|cSu0s|bell', 'w5,r1', 'w8,r1'],
  ['resonance_draw|Resonance Well|cPu1s|core', 'pw:echoWell:1', 'pw:echoWell:1', { uc: 0 }], ['tuning_beam|Tuning Beam|cAu1a|spear', 'da7,r1', 'da10,r2'],
  ['grand_reprise|Grand Reprise|cSr2s|bell', 'ec2,gl1,r2', 'ec2,gl1,r2', { exh: 1, uc: 1 }], ['eternal_wick|Eternal Wick|cPr2s|sun', 'pw:lanternSurge:1', 'pw:lanternSurge:1', { uc: 1 }],
  ['chorus_of_glass|Chorus of Glass|cAr2a|star', 'pp8+4a', 'pp11+5a'], ['pendulum_burst|Pendulum Burst|cAr1e|bell', 'd10,ec1', 'd14,ec1'],
  ['beacon_pulse|Beacon Pulse|cSr1s|sun', 'r3,dc1x3', 'r3,dc1x3', { exh: 1, uc: 0 }],
  // Neutral Craft (6)
  ['alchemist_salve|Glass Salve|nSu1s|vial', 'hl7,cl', 'hl11,cl', { exh: 1 }], ['oil_flask|Refined Oil|nSc0s|vial', 'gl1,r1', 'gl1,r2', { exh: 1 }],
  ['wick_trim|Wick Trim|nSu0s|vial', 'ex2+4', 'ex2+8'], ['deep_breath|Steady Lamp|nSc0s|vial', 'w4,cl', 'w7,cl', { ret: 1 }],
  ['salvage_lens|Salvage Lens|nSu1s|vial', 'sh2,r2', 'sh3,r2'], ['starlight_vial|Beacon Tonic|nSr1s|star', 'w10,st2,bl2,sh2', 'w12,st3,bl2,sh2', { exh: 1, uc: 0 }],
  // Statuses & Curses (6)
  ['damp_ash|Damp Ash|xTtxs|curse', '', '', { unp: 1, eth: 1, desc: 'Unplayable. Exhausts at end of turn.' }],
  ['brine_mire|Brine Mire|xTt1s|curse', '', '', { exh: 1, etd: 3, desc: 'Exhaust. Held at turn end: lose 3 HP.' }],
  ['hairline_crack|Hairline Crack|xCxxs|curse', '', '', { unp: 1, dwl: 2, desc: 'Unplayable Curse. Drawn: lose 2 Ward.' }],
  ['sunken_dread|Sunken Dread|xCxxs|curse', '', '', { unp: 1, eth: 1, desc: 'Unplayable Curse. Exhausts at turn end.' }],
  ['choir_echo|Choir Echo|xTt1s|curse', '', '', { exh: 1, desc: 'Exhaust. Clogs your hand.' }],
  ['soot_veil|Soot Veil|xTtxs|curse', '', '', { unp: 1, eth: 1, etm: 1, desc: 'Unplayable. Held: +1 Dimmed. Exhausts.' }],
]);

let _nextCardUid = 1;

function getCardDef(id, up) {
  const b = GW_CARDS[id]; if (!b) return null;
  return up && b.up ? Object.assign({}, b, b.up, { id: b.id, name: b.name + '+', upgraded: true }) : Object.assign({}, b, { upgraded: false });
}
function createCardInstance(id, up) { return { uid: 'c_' + (_nextCardUid++), id, upgraded: !!up, tempCost: null }; }
function getEffectiveCardCost(card) {
  const d = getCardDef(card.id, card.upgraded);
  if (!d || d.unplayable || d.cost < 0) return -1;
  return card.tempCost != null ? Math.max(0, card.tempCost) : d.cost;
}

function describeCardEffects(card, combat, foe) {
  const def = getCardDef(card.id, card.upgraded);
  if (!def) return '';
  if (def.descOverride) return def.descOverride;
  const p = combat ? combat.player : null;
  const cd = (v, e) => {
    if (!p) return v;
    let d = v + (p.stoked || 0);
    if (p.dimmed > 0) d = Math.floor(d * GW_CONFIG.DIMMED_MULT);
    if (e && e.brittle > 0) d = Math.floor(d * GW_CONFIG.BRITTLE_MULT);
    return Math.max(0, d);
  };
  const cw = v => p ? Math.max(0, v + (p.temper || 0)) : v, ck = v => p ? v + (p.blaze || 0) : v;
  const pwr = { cinderAura: v => `Each turn: ${v} Kindle ALL.`, glassMantle: v => `End turn: +${v} Ward.`, mirrorWard: v => `On Shatter: ${v} dmg back.`, shardForge: v => `Glass cards: +${v} Shard.`, echoWell: v => `First Echo: Draw ${v}.`, emberFeedback: v => `Kindle ticks: +${v} Ward.`, lanternSurge: v => `Start turn: +${v} Glow.` };
  const cap = s => s[0].toUpperCase() + s.slice(1);
  const fmt = {
    dmg: (v, a) => `Deal ${cd(v, foe)}${a > 1 ? 'x' + a : ''} dmg.`,
    dmgAll: (v, a) => `Deal ${cd(v, 0)}${a > 1 ? 'x' + a : ''} dmg to ALL.`,
    dmgRand: (v, a) => `Deal ${cd(v, 0)} dmg ${a}x random.`,
    dmgPerShard: (v, a, b) => `Deal ${cd(v + (p ? p.shards : 0) * a, b & 2 ? 0 : foe)} (+${a}/Shard)${b & 2 ? ' to ALL' : ''}.${b & 1 ? ' Spend Shards.' : ''}`,
    dmgEqualWard: v => p ? `Deal Ward (${cd(Math.floor(p.ward * v), foe)}) dmg.` : 'Deal dmg equal to Ward.',
    dmgKindle: v => `Deal ${v}x foe Kindle dmg.`,
    dmgPerPlayed: (v, a, b) => `Deal ${cd(v + (combat ? combat.cardsPlayedThisTurn : 0) * a, b ? 0 : foe)} (+${a}/play)${b ? ' to ALL' : ''}.`,
    ward: v => `Gain ${cw(v)} Ward.`, wardPerCard: v => `Gain ${cw(v)} Ward per card.`, wardKeep: () => 'Keep Ward next turn.',
    kindle: (v, a) => `Apply ${ck(v)} Kindle${a ? ' to ALL' : ''}.`, doubleKindle: (v, a) => `Double Kindle${a ? ' on ALL' : ''}.`,
    spreadKindle: () => 'Spread Kindle to ALL.', ignite: (v, a) => `Trigger Kindle${v > 1 ? ' ' + v + 'x' : ''}${a ? ' ALL' : ''}.`,
    brittle: (v, a) => `Apply ${v} Brittle${a ? ' to ALL' : ''}.`, dimmed: (v, a) => `Apply ${v} Dimmed${a ? ' to ALL' : ''}.`,
    shards: v => `Gain ${v} Shard${v > 1 ? 's' : ''}.`, glow: v => `Gain +${v} Glow.`, draw: v => `Draw ${v}.`,
    heal: v => `Heal ${v} HP.`, cleanse: () => 'Cleanse debuffs.', hpLoss: v => `Lose ${v} HP.`,
    discountHand: (v, a) => `Discount ${a} card${a > 1 ? 's' : ''} by ${v}.`, recoverDiscard: v => `Return ${v} from Discard.`,
    exhaustRandom: (v, a, b) => `Exhaust 1: Draw ${a}, +${b} Ward.`, shatterNow: () => 'Shatter Ward into Shards & dmg ALL.',
    power: (v, a) => pwr[a] ? pwr[a](v) : '',
  };
  const out = def.eff.map(({ op, v, a, b }) => fmt[op] ? fmt[op](v, a, b) : `Gain ${v} ${cap(op)}.`);
  if (def.retain) out.push('Retain.');
  if (def.exhaust) out.push('Exhaust.');
  return out.join(' ');
}

function getRewardCardPool(rar) {
  return Object.keys(GW_CARDS).filter(id => { const c = GW_CARDS[id]; return c.rarity !== 'starter' && c.rarity !== 'status' && c.rarity !== 'curse' && (!rar || c.rarity === rar); });
}
