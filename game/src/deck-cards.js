// Card definitions for the deck: every card the run can hold, draft or buy.
// kind: attack | skill | power. Numbers grow when a card is upgraded (+).
export const CARD_LIBRARY = {
  strike:   { name: 'Ember Strike', kind: 'attack', cost: 1, dmg: 6,  icon: '⚔', text: 'Deal 6 damage.' },
  guard:    { name: 'Ash Guard',    kind: 'skill',  cost: 1, block: 5, icon: '🛡', text: 'Gain 5 Block.' },
  surge:    { name: 'Kindle',       kind: 'skill',  cost: 0, energy: 1, draw: 1, icon: '🔥', text: 'Gain 1 Energy. Draw 1 card.', exhaust: true },
  cleave:   { name: 'Cinder Cleave',kind: 'attack', cost: 1, dmg: 4, all: true, icon: '🪓', text: 'Deal 4 damage to ALL enemies.' },
  heavy:    { name: 'Anvil Blow',   kind: 'attack', cost: 2, dmg: 14, icon: '🔨', text: 'Deal 14 damage.' },
  expose:   { name: 'Expose',       kind: 'skill',  cost: 1, vuln: 2, icon: '🎯', text: 'Apply 2 Vulnerable (takes +50% damage).' },
  weaken:   { name: 'Smoke Veil',   kind: 'skill',  cost: 1, weak: 2, block: 3, icon: '🌫', text: 'Apply 2 Weak. Gain 3 Block.' },
  wall:     { name: 'Bastion',      kind: 'skill',  cost: 2, block: 11, icon: '🏰', text: 'Gain 11 Block.' },
  flurry:   { name: 'Spark Flurry', kind: 'attack', cost: 1, dmg: 3, hits: 3, icon: '✨', text: 'Deal 3 damage 3 times.' },
  mend:     { name: 'Warmth',       kind: 'skill',  cost: 1, heal: 4, block: 4, icon: '💗', text: 'Heal 4 HP. Gain 4 Block.', exhaust: true },
  insight:  { name: 'Foresight',    kind: 'skill',  cost: 0, draw: 2, icon: '👁', text: 'Draw 2 cards.', exhaust: true },
  wrath:    { name: 'Ember Wrath',  kind: 'power',  cost: 1, strength: 2, icon: '💪', text: 'Gain 2 Strength for this combat.' },
  pierce:   { name: 'Lance of Dawn',kind: 'attack', cost: 1, dmg: 8, pierce: true, icon: '🔱', text: 'Deal 8 damage, ignoring Block.' },
  drain:    { name: 'Soul Siphon',  kind: 'attack', cost: 2, dmg: 9, heal: 4, icon: '🩸', text: 'Deal 9 damage. Heal 4 HP.' },
  aegis:    { name: 'Aegis Rite',   kind: 'power',  cost: 2, plated: 3, icon: '⛨', text: 'Gain 3 Block at the start of every turn.' },
  meteor:   { name: 'Meteor Call',  kind: 'attack', cost: 3, dmg: 22, all: true, icon: '☄', text: 'Deal 22 damage to ALL enemies.', exhaust: true },
};
export const REWARD_POOL = ['cleave','heavy','expose','weaken','wall','flurry','mend','insight','wrath','pierce','drain','aegis','meteor','surge'];
let nextUid = 1;
export function makeCard(id) { return { uid: nextUid++, id, upgraded: false }; }
export function starterDeck() {
  return ['strike','strike','strike','strike','strike','guard','guard','guard','guard','surge'].map(makeCard);
}
export function cardDef(card) {
  const base = CARD_LIBRARY[card.id];
  if (!card.upgraded) return base;
  const up = { ...base, name: base.name + '+' };
  if (up.dmg) up.dmg += 3;
  if (up.block) up.block += 3;
  if (up.heal) up.heal += 2;
  if (up.vuln) up.vuln += 1;
  if (up.weak) up.weak += 1;
  if (up.strength) up.strength += 1;
  if (up.plated) up.plated += 2;
  up.text = up.text.replace(/\d+/, (n) => String(Number(n) + 3));
  return up;
}
