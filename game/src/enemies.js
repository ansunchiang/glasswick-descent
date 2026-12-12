// Bestiary of 23 original enemies (16 normal, 4 elites, 3 multi-phase Act Bosses) plus summoned minion.

var GW_ENEMIES = {};
const _TR = { n: 'normal', e: 'elite', b: 'boss', m: 'minion' };
const A = (dmg, label) => ({ kind: 'attack', dmg, label });
const M = (dmg, hits, label) => ({ kind: 'multi', dmg, hits, label });
const S = (dmg, status, val, label) => ({ kind: 'attack_status', dmg, status, val, label });
const W = (dmg, ward, label) => ({ kind: 'ward_attack', dmg, ward, label });
const B = (ward, stoked, label) => ({ kind: 'ward_buff', ward, stoked: stoked || 0, label });
const X = (card, count, ward, label, dmg) => ({ kind: 'curse', card, count, ward: ward || 0, dmg: dmg || 0, label });
const C = (ward, stoked, label) => ({ kind: 'charge', ward, stoked: stoked || 0, label });
const U = (minion, ward, label) => ({ kind: 'summon', minion, ward, label });

function registerEnemies(rows) {
  for (const [spec, hp, sz, moves, p2] of rows) {
    const [id, name, t, act, art] = spec.split('|');
    GW_ENEMIES[id] = { id, name, tier: _TR[t], act: +act, hp, art: art || id, size: sz, phases: p2 ? 2 : 1, moves, phase2Moves: p2 || null };
  }
}

registerEnemies([
  // Act I Normal (6)
  ['lamp_eel|Lamp-Eel|n|1', [28, 34], 1, [A(9, 'Coil Bite'), S(6, 'dimmed', 1, 'Murk Flash'), A(11, 'Glass Snap')]],
  ['silt_urchin|Silt Urchin|n|1', [24, 30], 0.92, [B(8, 2, 'Spine Shell'), M(4, 2, 'Spine Volley'), A(10, 'Salt Spike')]],
  ['glass_moth|Glass Moth|n|1', [26, 32], 0.95, [X('damp_ash', 1, 6, 'Ash Dust'), A(8, 'Wing Slash'), M(5, 2, 'Flutter Cut')]],
  ['brineglass_knight|Brineglass Knight|n|1|brine_knight', [42, 48], 1.12, [W(7, 8, 'Pane Thrust'), M(6, 2, 'Twin Halberd'), B(10, 2, 'Salt Oath')]],
  ['tide_chandler|Tide-Chandler|n|1', [36, 42], 1.05, [X('brine_mire', 1, 5, 'Tallow Hex'), A(11, 'Wick Swing'), S(7, 'brittle', 1, 'Cold Wax')]],
  ['driftwood_husk|Driftwood Husk|n|1|drift_husk', [46, 54], 1.1, [C(8, 0, 'Creak & Gather'), A(16, 'Hull Slam'), S(8, 'dimmed', 1, 'Barnacle Scrape')]],
  // Act II Normal (5)
  ['belfry_wisp|Belfry Wisp|n|2', [38, 46], 0.96, [S(9, 'brittle', 2, 'Chime Sear'), M(6, 2, 'Spark Dance'), X('soot_veil', 1, 8, 'Veil Mist')]],
  ['cracked_censer|Cracked Censer|n|2', [52, 60], 1.08, [W(10, 10, 'Chain Swing'), X('damp_ash', 2, 0, 'Cinder Cloud'), A(16, 'Brazier Drop')]],
  ['soot_hound|Soot-Hound|n|2', [44, 52], 1.02, [M(5, 3, 'Cinder Fang'), B(0, 3, 'Howl of Ash'), A(13, 'Pounce')]],
  ['mirror_wraith|Mirror-Wraith|n|2', [50, 58], 1.08, [B(14, 2, 'Silver Glaze'), A(14, 'Shard Scythe'), S(9, 'dimmed', 2, 'Glare')]],
  ['lead_golem|Lead-Pane Golem|n|2', [64, 74], 1.18, [C(14, 0, 'Brace Mullion'), A(21, 'Window Crush'), W(11, 10, 'Lead Fist')]],
  // Act III Normal (5)
  ['abyssal_angler|Abyssal Angler|n|3|abyss_angler', [62, 72], 1.14, [S(12, 'brittle', 2, 'Lure Snap'), A(19, 'Abyssal Maw'), X('brine_mire', 2, 8, 'Deep Ink')]],
  ['vesper_cantor|Vesper Cantor|n|3', [58, 66], 1.05, [X('choir_echo', 2, 10, 'Drowned Hymn'), M(7, 3, 'Harmonic Lash'), B(12, 3, 'High Chord')]],
  ['kiln_stalker|Kiln Stalker|n|3', [66, 76], 1.12, [M(8, 2, 'Slag Claws'), C(10, 2, 'Vent Heat'), A(24, 'Molten Lunge')]],
  ['refraction_twin|Refraction Twin|n|3|refract_twin', [48, 56], 1, [W(11, 12, 'Prism Cut'), M(6, 3, 'Split Beam'), S(10, 'dimmed', 2, 'Blinding Glint')]],
  ['drowned_warden|Drowned Warden|n|3|drown_warden', [76, 86], 1.18, [W(14, 14, 'Lantern Pike'), S(15, 'brittle', 2, 'Sunken Verdict'), M(9, 2, 'Relic Sweep')]],
  // Elites (4)
  ['gilded_nautilus|Gilded Nautilus|e|1|gilded_naut', [76, 84], 1.24, [B(14, 2, 'Brass Spiral'), M(6, 2, 'Jet Tendrils'), S(14, 'brittle', 2, 'Shell Crush'), X('brine_mire', 1, 12, 'Salt Tide')]],
  ['threefold_prism|The Threefold Prism|e|1|tri_prism', [70, 78], 1.2, [M(5, 3, 'Triad Ray'), B(12, 2, 'Align Facets'), X('soot_veil', 1, 0, 'Violet Split', 10)]],
  ['belfry_ringer|Belfry Bell-Ringer|e|2|bell_ringer', [108, 118], 1.28, [X('choir_echo', 2, 12, 'Toll of Glass'), A(19, 'Clapper Smash'), M(7, 3, 'Peal Barrage'), B(16, 3, 'Iron Resonance')]],
  ['pyreglass_colossus|Pyreglass Colossus|e|3|pyre_colossus', [134, 146], 1.34, [C(18, 2, 'Stoke Crucible'), A(28, 'Slag Hammer'), M(9, 3, 'Glass Shrapnel'), W(16, 16, 'Kiln Bastion')]],
  // Multi-Phase Act Bosses (3)
  ['brass_lanterner|The Brass Lanterner|b|1|boss_lanterner', [118, 118], 1.42, [U('wick_mote', 10, 'Kindle Wicks'), S(13, 'brittle', 2, 'Oil Flood'), A(18, 'Lantern Slam'), B(14, 2, 'Brass Shutter')], [M(9, 2, 'Furnace Flail'), X('brine_mire', 2, 12, 'Boiling Tallow'), A(22, 'Shattering Beacon')]],
  ['hollow_choir|The Hollow Choir|b|2|boss_choir', [164, 164], 1.46, [X('choir_echo', 2, 14, 'Sunken Canticle'), M(7, 3, 'Threefold Verse'), S(15, 'dimmed', 2, 'Dampening Hymn'), C(18, 3, 'Draw Breath'), A(25, 'Glass Crescendo')], [M(9, 3, 'Shattered Aria'), X('soot_veil', 2, 16, 'Requiem Mist'), A(27, 'Final Resonance')]],
  ['vesper_sovereign|Vesper, Shard-Sovereign|b|3|boss_vesper', [216, 216], 1.5, [B(22, 3, 'Eclipse Mirror'), M(8, 3, 'Refracted Crown'), S(18, 'brittle', 2, 'Brittle Decree'), X('brine_mire', 2, 14, 'Violet Flood')], [C(20, 3, 'Beacon Eclipse'), M(10, 3, 'Prism Tempest'), A(31, 'Sovereign Fracture')]],
  // Summoned Minion
  ['wick_mote|Wick-Mote|m|1', [16, 20], 0.78, [A(6, 'Spark Peck'), X('damp_ash', 1, 0, 'Flicker Ash')]],
]);

var GW_ENCOUNTERS = {
  1: { easy: [['lamp_eel', 'silt_urchin'], ['glass_moth', 'lamp_eel'], ['driftwood_husk']], normal: [['brineglass_knight', 'lamp_eel'], ['tide_chandler', 'silt_urchin'], ['lamp_eel', 'brineglass_knight', 'tide_chandler'], ['glass_moth', 'driftwood_husk']], elite: [['gilded_nautilus'], ['threefold_prism']], boss: [['brass_lanterner']] },
  2: { easy: [['belfry_wisp', 'soot_hound'], ['cracked_censer', 'belfry_wisp']], normal: [['mirror_wraith', 'soot_hound'], ['lead_golem', 'belfry_wisp'], ['cracked_censer', 'mirror_wraith'], ['soot_hound', 'soot_hound', 'belfry_wisp']], elite: [['belfry_ringer'], ['threefold_prism', 'belfry_wisp']], boss: [['hollow_choir']] },
  3: { easy: [['refraction_twin', 'refraction_twin'], ['abyssal_angler', 'vesper_cantor']], normal: [['kiln_stalker', 'vesper_cantor'], ['drowned_warden', 'refraction_twin'], ['abyssal_angler', 'kiln_stalker']], elite: [['pyreglass_colossus']], boss: [['vesper_sovereign']] },
};

let _nextEnemyUid = 1;

function createEnemyInstance(id, rng) {
  const d = GW_ENEMIES[id]; if (!d) throw new Error('Unknown enemy: ' + id);
  const maxHp = rng ? rng.int(d.hp[0], d.hp[1]) : d.hp[0];
  const en = { uid: 'e_' + (_nextEnemyUid++), id: d.id, name: d.name, tier: d.tier, art: d.art, size: d.size || 1, hp: maxHp, maxHp, ward: 0, kindle: 0, brittle: 0, dimmed: 0, stoked: 0, phase: 1, phases: d.phases || 1, turnIndex: 0, intent: null, dead: false, deathAnim: 0, hitFlash: 0, lunge: 0, bobOffset: rng ? rng.next() * 6.2832 : 0 };
  en.intent = pickEnemyIntent(en); return en;
}

function pickEnemyIntent(en) {
  const d = GW_ENEMIES[en.id], list = (en.phase >= 2 && d.phase2Moves) ? d.phase2Moves : d.moves;
  return Object.assign({}, list[en.turnIndex++ % list.length]);
}

function pickEncounterIds(act, type, row, rng) {
  const t = GW_ENCOUNTERS[act] || GW_ENCOUNTERS[1];
  if (type === 'boss') return t.boss[0].slice();
  if (type === 'elite') return rng.pick(t.elite).slice();
  return rng.pick(row <= 1 && t.easy.length ? t.easy : t.normal).slice();
}

function computeEnemyAttackDamage(en, base, player) {
  let d = base + (en.stoked || 0);
  if (en.dimmed > 0) d = Math.floor(d * GW_CONFIG.DIMMED_MULT);
  if (player && player.brittle > 0) d = Math.floor(d * GW_CONFIG.BRITTLE_MULT);
  return Math.max(0, d);
}
