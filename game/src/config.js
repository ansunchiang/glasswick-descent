// Central balance constants, palette, act definitions, layout metrics, and keyword glossary.

var GW_CONFIG = {
  WIDTH: 1280, HEIGHT: 800, SAVE_KEY: 'glasswick_descent_save_v1',
  START_HP: 72, BASE_GLOW: 3, BASE_DRAW: 5, MAX_HAND: 10, START_GOLD: 85,
  REST_HEAL_RATIO: 0.34, BASE_PURGE_COST: 65, PURGE_COST_STEP: 25,
  REWARD_GOLD_NORMAL: [16, 24], REWARD_GOLD_ELITE: [30, 42], REWARD_GOLD_BOSS: [65, 85],
  ACT_CLEAR_HEAL_RATIO: 0.45,
  CARD_PRICE_COMMON: 48, CARD_PRICE_UNCOMMON: 78, CARD_PRICE_RARE: 132, RELIC_PRICE_BASE: 145,
  MAP_ROWS: 7, MAP_COLS: 4, BRITTLE_MULT: 1.5, DIMMED_MULT: 0.75, SHATTER_SHARD_GAIN: 1,
  STARTER_DECK: ['wick_lash', 'wick_lash', 'wick_lash', 'wick_lash', 'pane_guard', 'pane_guard', 'pane_guard', 'pane_guard', 'tinder_spark', 'glass_tap'],
  ACTS: [
    { id: 1, roman: 'I', name: 'The Drowned Nave', subtitle: 'Submerged lantern aisles where salt creeps through leaded panes', bossId: 'brass_lanterner', bgTop: '#061923', bgMid: '#0d3140', bgLow: '#112936', accent: '#f5a63b', glassTint: '#2b7a8c' },
    { id: 2, roman: 'II', name: 'The Cracked Belfry', subtitle: 'Hollow brass bell-towers echoing beneath tidal stone', bossId: 'hollow_choir', bgTop: '#0b1429', bgMid: '#182442', bgLow: '#1f2338', accent: '#f0944d', glassTint: '#4d6699' },
    { id: 3, roman: 'III', name: 'The Sunken Beacon', subtitle: 'The furnace core of the spire, fractured by violet refraction', bossId: 'vesper_sovereign', bgTop: '#160c1c', bgMid: '#281633', bgLow: '#1c1528', accent: '#ff8a3d', glassTint: '#7a4d96' },
  ],
  PALETTE: { upgradeGreen: '#6ef29b', amber: '#ffae42', glass: '#5ce0e6', echo: '#7db4ff', curse: '#b66bff', cream: '#f7eedc' },
  CARD: { W: 176, H: 244, HOVER_SCALE: 1.15, HAND_Y: 678, HOVER_Y: 636 },
  KEYWORDS: {
    Kindle: 'Burns at start of enemy turn for stack dmg, then ticks down by 1.',
    Ward: 'Absorbs incoming damage until the start of your next turn.',
    Shatter: 'When enemy damage breaks all of your Ward, gain 1 Shard.',
    Shards: 'Crystalline splinters spent or counted by Glass cards for high damage.',
    Brittle: 'Target takes 50% more direct attack damage. Decays by 1 each turn.',
    Dimmed: 'Target deals 25% less direct attack damage. Decays by 1 each turn.',
    Echo: 'Your next playable card this turn is cast twice.',
    Stoked: 'Increases all direct attack damage for the rest of combat.',
    Blaze: 'Adds extra Kindle whenever you apply Kindle for the rest of combat.',
    Temper: 'Adds extra Ward whenever you gain Ward for the rest of combat.',
    Retain: 'Stays in hand at end of turn instead of discarding.',
    Exhaust: 'Moved to the Ash pile for the rest of this combat when played.',
    Glow: 'Energy spent to play cards each turn (refreshes to max Glow).',
  },
};
