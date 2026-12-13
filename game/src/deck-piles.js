// Deck piles: draw pile, hand and discard pile, with reshuffling.
export function shuffleDeck(cards, rng) {
  const pile = [...cards];
  for (let i = pile.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [pile[i], pile[j]] = [pile[j], pile[i]];
  }
  return pile;
}
export function drawCardsFromDeck(combat, count, rng) {
  for (let n = 0; n < count; n++) {
    if (combat.drawPile.length === 0) {
      if (combat.discardPile.length === 0) return;
      combat.drawPile = shuffleDeck(combat.discardPile, rng);
      combat.discardPile = [];
      combat.log.push('Discard pile shuffled back into the deck.');
    }
    if (combat.hand.length >= 10) return;
    combat.hand.push(combat.drawPile.pop());
  }
}
export function discardHand(combat) {
  combat.discardPile.push(...combat.hand);
  combat.hand = [];
}
