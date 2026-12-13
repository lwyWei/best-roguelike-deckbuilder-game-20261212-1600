// Emberfall Deck — main: wires the run, room map, combat, card rewards,
// rest/shop/event rooms and the end of the run together. Mouse + keyboard.
import { makeCard, REWARD_POOL, cardDef } from './deck-cards.js';
import { startCombat, playCardFromHand, endPlayerTurn } from './combat.js';
import { findRoom } from './map-rooms.js';
import { newRun } from './run-state.js';
import { renderRun } from './render-screens.js';
import { playSound } from './sound.js';

const app = document.getElementById('app');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || (Date.now() % 1000000000);
let run = newRun(seed);

function draw() { app.innerHTML = renderRun(run); }
function toMap(message = '') { run.screen = 'map'; run.message = message; run.combat = null; draw(); }
function draftReward(gold) {
  const cards = [];
  while (cards.length < 3) {
    const id = REWARD_POOL[Math.floor(run.rng() * REWARD_POOL.length)];
    if (!cards.some((c) => c.id === id)) cards.push(makeCard(id));
  }
  run.hero.gold += gold;
  run.reward = { cards, gold };
  run.screen = 'reward';
}
function afterCombatWon() {
  playSound('win');
  const kind = run.combat.roomKind;
  if (kind === 'boss') { run.screen = 'victory'; run.combat = null; draw(); return; }
  draftReward(kind === 'elite' ? 45 : 18 + Math.floor(run.rng() * 14));
  if (kind === 'elite') run.hero.hp = Math.min(run.hero.maxHp, run.hero.hp + 6);
  draw();
}
function enterRoom(room) {
  room.visited = true;
  run.currentRoomId = room.id;
  run.floor = room.floor;
  run.message = '';
  if (room.kind === 'fight' || room.kind === 'elite' || room.kind === 'boss') {
    startCombat(run, room.kind); playSound('turn');
  } else if (room.kind === 'rest') run.screen = 'rest';
  else if (room.kind === 'shop') {
    run.shop = { cards: [0, 1, 2].map(() => ({
      card: makeCard(REWARD_POOL[Math.floor(run.rng() * REWARD_POOL.length)]),
      price: 45 + Math.floor(run.rng() * 40), sold: false,
    })) };
    run.screen = 'shop';
  } else if (room.kind === 'event') {
    run.event = run.rng() < 0.5
      ? { title: 'A shrine of coals', text: 'An old shrine hums with banked fire. An offering bowl waits, and so does a blessing.',
          choices: [
            { label: '🪙 Offer 30 gold', hint: 'Upgrade a random card', apply: () => { if (run.hero.gold >= 30) { run.hero.gold -= 30; upgradeRandom(); return 'The shrine flares — a card is upgraded!'; } return 'Not enough gold.'; } },
            { label: '🙏 Pray quietly', hint: 'Heal 12 HP', apply: () => { run.hero.hp = Math.min(run.hero.maxHp, run.hero.hp + 12); return 'Warmth mends you (+12 HP).'; } },
          ] }
      : { title: 'A trapped ember sprite', text: 'A sprite rattles a cage of slag. "Free me and I will teach your deck a trick — or take my hoard instead."',
          choices: [
            { label: '🔓 Free the sprite', hint: 'Add a random rare card to your deck', apply: () => { const c = makeCard(REWARD_POOL[Math.floor(run.rng() * REWARD_POOL.length)]); run.deck.push(c); return `The sprite teaches you ${cardDef(c).name}!`; } },
            { label: '🪙 Take the hoard', hint: 'Gain 55 gold', apply: () => { run.hero.gold += 55; playSound('gold'); return 'You pocket 55 gold.'; } },
          ] };
    run.screen = 'event';
  }
  draw();
}
function upgradeRandom() {
  const plain = run.deck.filter((c) => !c.upgraded);
  if (plain.length) plain[Math.floor(run.rng() * plain.length)].upgraded = true;
}
const actions = {
  'start-run': () => { run.screen = 'map'; run.message = 'Choose a glowing room to begin the climb.'; playSound('card'); draw(); },
  'restart': () => { run = newRun((Date.now() % 1000000000) + 7); run.screen = 'map'; draw(); },
  'enter-room': (el) => enterRoom(findRoom(run.map, el.dataset.room)),
  'target-enemy': (el) => { run.combat.targetIndex = Number(el.dataset.index); draw(); },
  'play-card': (el) => {
    const result = playCardFromHand(run, Number(el.dataset.index));
    playSound(result === 'won' ? 'win' : 'hit');
    if (result === 'won') afterCombatWon(); else draw();
  },
  'end-turn': () => {
    const result = endPlayerTurn(run);
    playSound(result === 'lost' ? 'hurt' : 'turn');
    if (result === 'lost') { run.screen = 'defeat'; run.combat = null; }
    draw();
  },
  'take-reward': (el) => {
    const card = run.reward.cards[Number(el.dataset.index)];
    run.deck.push(card); playSound('gold');
    toMap(`Added ${cardDef(card).name} to your deck (${run.deck.length} cards). Choose the next room.`);
  },
  'skip-reward': () => toMap('Reward skipped — a lean deck is a fast deck.'),
  'rest-heal': () => { run.hero.hp = Math.min(run.hero.maxHp, run.hero.hp + 22); toMap('You rest by the fire (+22 HP).'); },
  'rest-upgrade': () => { upgradeRandom(); toMap('The smith upgrades a card in your deck (+).'); },
  'buy-card': (el) => {
    const item = run.shop.cards[Number(el.dataset.index)];
    if (run.hero.gold >= item.price && !item.sold) {
      run.hero.gold -= item.price; item.sold = true; run.deck.push(item.card); playSound('gold');
    }
    draw();
  },
  'shop-heal': () => { if (run.hero.gold >= 40) { run.hero.gold -= 40; run.hero.hp = Math.min(run.hero.maxHp, run.hero.hp + 25); } draw(); },
  'shop-remove': () => {
    if (run.hero.gold >= 50) {
      const i = run.deck.findIndex((c) => c.id === 'strike' || c.id === 'guard');
      if (i >= 0) { run.hero.gold -= 50; run.deck.splice(i, 1); }
    }
    draw();
  },
  'leave-room': () => toMap('You leave the shop and face the map again.'),
  'event-choice': (el) => { const msg = run.event.choices[Number(el.dataset.index)].apply(); toMap(msg); },
};
app.addEventListener('click', (event) => {
  const el = event.target.closest('[data-action]');
  if (el && !el.disabled && actions[el.dataset.action]) actions[el.dataset.action](el);
});
window.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' && (run.screen === 'title' || run.screen === 'victory' || run.screen === 'defeat')) {
    actions[run.screen === 'title' ? 'start-run' : 'restart']();
  } else if (run.screen === 'combat' && /^[1-9]$/.test(event.key)) {
    const i = Number(event.key) - 1;
    if (run.combat.hand[i]) actions['play-card']({ dataset: { index: String(i) } });
  } else if (run.screen === 'combat' && (event.key === 'e' || event.key === 'E')) actions['end-turn']();
  else if (event.key === 'm' || event.key === 'M') { if (run.screen !== 'combat') toMap(); }
});

// Screenshot staging (?shot=title|combat|map|reward): deterministic scenes
// showing the deck, hand, energy counter, enemy intents and room map.
const shot = params.get('shot');
if (shot === 'combat' || shot === 'reward') {
  run.screen = 'map';
  enterRoom(run.map[2][0].kind === 'fight' ? run.map[2][0] : { ...run.map[2][0], kind: 'fight' });
  if (shot === 'reward') { run.combat = null; draftReward(24); }
} else if (shot === 'map') {
  run.screen = 'map';
  run.map[0][0].visited = true; run.currentRoomId = run.map[0][0].id;
  run.message = 'Choose a glowing room — fight, elite, rest, shop, event… the boss waits on floor 8.';
}
draw();
