// 20 original Relics with distinct passive combat and run hooks.

var GW_RELICS = {};
[
  ['brass_wick', "Ilse's Brass Wick", 'starter', 'wick', '#ffae42', 'Start of combat: apply 2 Kindle to a random enemy and gain 1 Shard.'],
  ['sea_glass_lens', 'Sea-Glass Lens', 'common', 'lens', '#5ce0e6', 'Start of combat: gain 7 Ward.'],
  ['salt_flint', 'Salt-Crusted Flint', 'common', 'flint', '#ff7d3b', 'Your first Attack each combat deals +5 damage.'],
  ['tidebell_clapper', 'Tidebell Clapper', 'common', 'bell', '#7db4ff', 'Every 3rd turn in combat, gain +1 Glow.'],
  ['annealed_compass', 'Annealed Compass', 'common', 'compass', '#e8c468', 'Start of combat: draw 1 extra card on Turn 1.'],
  ['cinder_phial', 'Cinder Phial', 'common', 'phial', '#ff602e', 'Whenever you apply Kindle, apply +1 extra Kindle.'],
  ['prism_monocle', 'Prism Monocle', 'common', 'monocle', '#76f0ff', 'Start of combat: gain 2 Shards.'],
  ['moth_lantern', 'Moth-Wing Lantern', 'common', 'moth', '#ffd275', 'After winning a combat, heal 5 HP.'],
  ['drowned_rosary', 'Drowned Rosary', 'uncommon', 'beads', '#6ec4d9', 'Whenever your Ward Shatters, gain 2 Shards and deal 5 dmg to ALL.'],
  ['hollow_fork', 'Hollow Tuning Fork', 'uncommon', 'fork', '#91bfff', 'Start of combat: gain 1 Echo on Turn 1.'],
  ['kiln_tongs', 'Kiln Tongs', 'uncommon', 'tongs', '#ff8838', 'Start of combat: gain 1 Stoked and 1 Blaze.'],
  ['vesper_mirror', 'Vesper Mirror', 'uncommon', 'mirror', '#b685ff', 'Every 4th card you play each turn grants 5 Ward.'],
  ['soot_ledger', 'Soot-Stained Ledger', 'uncommon', 'book', '#d4a86a', 'Earn +35% Gold from all combat rewards.'],
  ['coral_hourglass', 'Coral Hourglass', 'uncommon', 'hourglass', '#ff9678', 'At the start of each turn, deal 3 damage to ALL enemies.'],
  ['ember_heart_vial', 'Ember-Heart Vial', 'rare', 'heart', '#ff4f4f', 'On pickup, gain +12 Max HP and heal 12 HP.'],
  ['bell_metal_ring', 'Bell-Metal Ring', 'rare', 'ring', '#f2c761', 'Whenever you play a Power card, gain +1 Glow and draw 1 card.'],
  ['brimstone_crucible', 'Brimstone Crucible', 'rare', 'crucible', '#ff5c1c', 'Kindle does not tick down on enemies with 6 or more Kindle.'],
  ['frostglass_crown', 'Frostglass Crown', 'rare', 'crown', '#88f3ff', 'At end of turn, retain up to 6 Ward into the next turn.'],
  ['cracked_astrolabe', 'Cracked Astrolabe', 'boss', 'astrolabe', '#ffd066', 'Gain +1 max Glow every turn. Start combat with 1 Damp Ash in discard.'],
  ['beacon_core', 'Beacon Core', 'boss', 'beacon', '#ffa938', 'Gain +1 max Glow every turn and start combat with +2 Stoked.'],
].forEach(([id, name, rarity, icon, color, desc]) => { GW_RELICS[id] = { id, name, rarity, icon, color, desc }; });

function hasRelic(relicIds, id) { return Array.isArray(relicIds) && relicIds.indexOf(id) !== -1; }

function getCollectibleRelicIds(owned, tier) {
  return Object.keys(GW_RELICS).filter(id => {
    const r = GW_RELICS[id];
    return r.rarity !== 'starter' && (!owned || owned.indexOf(id) === -1) && (!tier || r.rarity === tier);
  });
}
