// Run state: one roguelike run — hero, deck, gold, room map, screen.
import { starterDeck } from './deck-cards.js';
import { generateRoomMap } from './map-rooms.js';
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function rng() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function newRun(seed) {
  const rng = mulberry32(seed);
  return {
    seed, rng, screen: 'title',
    hero: { hp: 72, maxHp: 72, gold: 99 },
    deck: starterDeck(),
    map: generateRoomMap(rng),
    currentRoomId: null, floor: 0,
    combat: null, reward: null, shop: null, event: null,
    kills: 0, cardsPlayed: 0, message: '',
  };
}
export function deckSummary(run) {
  return `DECK ${run.deck.length} cards`;
}
