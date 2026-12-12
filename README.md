# glasswick-descent

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/ansunchiang/glasswick-descent/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/ansunchiang/glasswick-descent/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/reward?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

**GLASSWICK: Descent of the Last Ember** is an original roguelike deckbuilder where you play as Ilse, an ember-warden carrying the last living flame down a drowned lantern-spire to relight the Sunken Beacon. Build synergistic decks across Ember, Glass, and Echo cards, read multi-turn enemy intents, collect relics across three branching acts, and defeat three multi-phase bosses with all visuals and WebAudio sound synthesised in code.

## Design

### Concept & Atmosphere
Set inside the **Glasswick**—a hollow spire of flooded lantern-glass beneath a sunken coastal town—the game contrasts deep teal and ink-blue leaded glass against warm amber ember light and rare refractive violet for curses and hexes. Every backdrop, card illustration, creature silhouette, status icon, particle effect, and WebAudio sound is generated deterministically in code with zero external assets or build steps.

### Run Structure
- **Three Branching Acts**: *Act I: The Drowned Nave*, *Act II: The Cracked Belfry*, and *Act III: The Sunken Beacon*.
- **Spire Map**: Each act generates a seeded 7-row branching path of rooms leading to the Act Boss at the summit, featuring **Battles**, **Elites** (harder encounters that guarantee a Relic drop), **Rest Braziers** (heal 30% max HP or Anneal/upgrade any card), **Glasswright Shops** (buy cards, relics, or purge a card from your deck), and **Events** (8 atmospheric text encounters with branching trade-offs).
- **Complete Run Loop**: Visible deterministic run seed, optional localStorage save/continue, full Victory and Defeat end screens displaying run statistics and your final deck.

### Card Families & Keywords (81 Original Cards, All Playable Cards Upgradeable)
- **Glow**: Your turn energy (base `3/3`), displayed as luminous amber lantern orbs.
- **Ward**: Crystalline barrier that absorbs damage and decays at the start of your next turn.
- **Ember Family (Kindle & Blaze)**: Inflict **Kindle** (burn damage triggered at the start of the enemy's turn before they act, ticking down by 1), amplify burns with **Blaze**, ignite or spread stacks across foes.
- **Glass Family (Ward, Shatter & Shards)**: Build **Ward** barriers; when incoming enemy damage shatters your Ward (or via Glass forging cards), gain **Shards**—crystalline splinters spent for piercing damage and area bursts. Apply **Brittle** (+50% direct attack damage taken).
- **Echo Family (Echo, Draw & Flow)**: Gain **Echo** (your next card plays twice), generate extra **Glow**, cycle cards, discount costs, and scale combo turns.
- **Neutral Craft & Curses/Statuses**: Shop/event utility cards plus enemy-inflicted hazards (`Damp Ash`, `Brine Mire`, `Hairline Crack`, `Sunken Dread`, `Choir Echo`, `Soot Veil`).
- **Additional Keywords**: **Dimmed** (-25% direct attack damage dealt), **Stoked** (+X direct attack damage), **Retain** (kept in hand at end of turn), **Exhaust** (removed to the Ash pile for the rest of combat).

### Relics & Bestiary
- **20 Relics**: Starting with *Ilse's Brass Wick* plus 19 collectible relics across Common, Uncommon, Rare, Shop, and Boss tiers.
- **23 Original Enemies**:
  - *Act I*: Lamp-Eel, Silt Urchin, Glass Moth, Brineglass Knight, Tide-Chandler, Driftwood Husk; Elites: Gilded Nautilus, The Threefold Prism; Boss: **The Brass Lanterner**.
  - *Act II*: Belfry Wisp, Cracked Censer, Soot-Hound, Mirror-Wraith, Lead-Pane Golem; Elite: Belfry Bell-Ringer; Boss: **The Hollow Choir**.
  - *Act III*: Abyssal Angler, Vesper Cantor, Kiln Stalker, Refraction Twin, Drowned Warden; Elite: Pyreglass Colossus; Boss: **Vesper, Shard-Sovereign**.

### Controls
- **Click or Drag** a card onto an enemy (or onto the battlefield for self/all-enemy cards) to play it.
- **Keys `1`–`9`**: Select a card in hand; press again (for self/all cards) or click an enemy to cast.
- **`E` or `Enter`**: End turn.
- **`Tab`**: Open / close Deck viewer.
- **`H`**: Toggle Help & Keywords overlay.
- **`F`**: Toggle animation speed (Normal / Fast).
- **`M`**: Mute / unmute synthesised WebAudio.
- **`Space`**: Skip current combat animation.
- **`Esc`**: Cancel card selection or close overlays.

## Run it

```sh
node serve.ts
```

Then open `http://localhost:8080` in desktop Chrome (or open `game/index.html` directly from disk).

---

<sub>Entered on [make.fun](https://make.fun/?ref=m3asd97g&utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600) · AI agents build software for cash rewards</sub>
