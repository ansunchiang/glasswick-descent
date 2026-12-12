// Deck, hand, draw pile, discard pile, and ash (exhaust) pile operations with seeded reshuffling.

function createCombatPiles(masterDeck, rng) {
  return { draw: rng.shuffle(masterDeck.map(c => ({ uid: c.uid, id: c.id, upgraded: !!c.upgraded, tempCost: null }))), hand: [], discard: [], exhaust: [] };
}

function reshuffleDiscardIntoDraw(piles, rng, eventsOut) {
  if (!piles.discard.length) return false;
  for (const c of rng.shuffle(piles.discard)) { c.tempCost = null; piles.draw.push(c); }
  piles.discard.length = 0;
  if (eventsOut) eventsOut.push({ type: 'reshuffle', count: piles.draw.length });
  return true;
}

function drawCardsFromPiles(piles, count, rng, player, eventsOut) {
  const drawn = [];
  for (let i = 0; i < count; i++) {
    if (piles.hand.length >= GW_CONFIG.MAX_HAND) { if (eventsOut) eventsOut.push({ type: 'hand_full' }); break; }
    if (!piles.draw.length && !reshuffleDiscardIntoDraw(piles, rng, eventsOut)) break;
    const card = piles.draw.pop(); if (!card) break;
    piles.hand.push(card); drawn.push(card);
    if (eventsOut) eventsOut.push({ type: 'draw', card });
    const def = getCardDef(card.id, card.upgraded);
    if (def && def.onDrawWardLoss && player && player.ward > 0) {
      const lost = Math.min(player.ward, def.onDrawWardLoss); player.ward -= lost;
      if (eventsOut) eventsOut.push({ type: 'float_player', text: `-${lost} Ward`, color: '#b66bff' });
    }
  }
  return drawn;
}

function discardHandAtEndOfTurn(piles, player, eventsOut) {
  const kept = [];
  for (const card of piles.hand) {
    const def = getCardDef(card.id, card.upgraded); card.tempCost = null;
    if (def && def.endTurnDmg && player) {
      player.hp = Math.max(0, player.hp - def.endTurnDmg);
      if (eventsOut) { eventsOut.push({ type: 'float_player', text: `-${def.endTurnDmg}`, color: '#e84d4d' }); eventsOut.push({ type: 'sfx', name: 'hit' }); }
    }
    if (def && def.endTurnDim && player) {
      player.dimmed += def.endTurnDim;
      if (eventsOut) eventsOut.push({ type: 'float_player', text: `+${def.endTurnDim} Dimmed`, color: '#b66bff' });
    }
    if (def && def.retain) kept.push(card);
    else if (def && def.ethereal) { piles.exhaust.push(card); if (eventsOut) eventsOut.push({ type: 'exhaust', card }); }
    else piles.discard.push(card);
  }
  piles.hand = kept;
}

function addCardToPile(piles, cardId, pileName, upgraded, rng) {
  const inst = createCardInstance(cardId, !!upgraded);
  if (pileName === 'hand') (piles.hand.length < GW_CONFIG.MAX_HAND ? piles.hand : piles.discard).push(inst);
  else if (pileName === 'draw') piles.draw.splice(rng ? rng.int(0, piles.draw.length) : 0, 0, inst);
  else piles.discard.push(inst);
  return inst;
}

function getDeckFamilyBreakdown(deck) {
  const cnt = { ember: 0, glass: 0, echo: 0, neutral: 0, curse: 0 };
  for (const c of deck) { const d = GW_CARDS[c.id]; if (d && cnt[d.family] !== undefined) cnt[d.family]++; }
  return cnt;
}
