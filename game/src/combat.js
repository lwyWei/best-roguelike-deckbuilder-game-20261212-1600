// Turn-based combat: play cards from hand with energy, then enemies act on
// the intents they showed. Block absorbs damage; Vulnerable/Weak modify it.
import { cardDef } from './deck-cards.js';
import { shuffleDeck, drawCardsFromDeck, discardHand } from './deck-piles.js';
import { refillEnergy, spendEnergy, gainEnergy } from './energy.js';
import { encounterForRoom, rollEnemyIntent } from './enemy-intents.js';

export function startCombat(run, roomKind) {
  const enemies = encounterForRoom(roomKind, run.floor, run.rng);
  enemies.forEach(rollEnemyIntent);
  run.combat = {
    roomKind, enemies, turn: 1, energy: 3, heroBlock: 0,
    strength: 0, plated: 0, heroWeak: 0,
    drawPile: shuffleDeck(run.deck, run.rng), hand: [], discardPile: [], exhaustPile: [],
    targetIndex: 0, log: [`${enemies.map((e) => e.name).join(' and ')} block${enemies.length > 1 ? '' : 's'} your path!`],
  };
  drawCardsFromDeck(run.combat, 5, run.rng);
  run.screen = 'combat';
}
export function livingEnemies(combat) { return combat.enemies.filter((e) => e.hp > 0); }
function damageEnemy(run, enemy, amount, pierce) {
  let dmg = amount + run.combat.strength;
  if (enemy.vulnerable > 0) dmg = Math.floor(dmg * 1.5);
  if (!pierce) { const absorbed = Math.min(enemy.block, dmg); enemy.block -= absorbed; dmg -= absorbed; }
  enemy.hp -= dmg;
  run.combat.log.push(`${enemy.name} takes ${dmg} damage${enemy.hp <= 0 ? ' and falls!' : ''}.`);
  if (enemy.hp <= 0) run.kills++;
}
export function playCardFromHand(run, handIndex) {
  const combat = run.combat;
  const card = combat.hand[handIndex];
  if (!card) return 'none';
  const def = cardDef(card);
  if (!spendEnergy(combat, def.cost)) { combat.log.push(`Not enough ENERGY for ${def.name}.`); return 'no-energy'; }
  combat.hand.splice(handIndex, 1);
  run.cardsPlayed++;
  const target = combat.enemies[combat.targetIndex]?.hp > 0
    ? combat.enemies[combat.targetIndex] : livingEnemies(combat)[0];
  if (def.dmg) {
    const targets = def.all ? livingEnemies(combat) : [target].filter(Boolean);
    for (const enemy of targets) for (let hit = 0; hit < (def.hits || 1); hit++) {
      if (enemy.hp > 0) damageEnemy(run, enemy, def.dmg, def.pierce);
    }
  }
  if (def.block) combat.heroBlock += def.block;
  if (def.heal) run.hero.hp = Math.min(run.hero.maxHp, run.hero.hp + def.heal);
  if (def.energy) gainEnergy(combat, def.energy);
  if (def.draw) drawCardsFromDeck(combat, def.draw, run.rng);
  if (def.strength) combat.strength += def.strength;
  if (def.plated) combat.plated += def.plated;
  if (def.vuln && target) target.vulnerable += def.vuln;
  if (def.weak && target) target.weak += def.weak;
  combat.log.push(`You play ${def.name}.`);
  if (def.exhaust || def.kind === 'power') combat.exhaustPile.push(card);
  else combat.discardPile.push(card);
  if (livingEnemies(combat).length === 0) return 'won';
  return 'played';
}
export function endPlayerTurn(run) {
  const combat = run.combat;
  discardHand(combat);
  for (const enemy of livingEnemies(combat)) {
    const intent = enemy.intent;
    enemy.block = 0;
    if (intent.kind === 'attack') {
      let dmg = intent.value + enemy.strength;
      if (enemy.weak > 0) dmg = Math.floor(dmg * 0.75);
      const absorbed = Math.min(combat.heroBlock, dmg);
      combat.heroBlock -= absorbed; dmg -= absorbed;
      run.hero.hp -= dmg;
      combat.log.push(`${enemy.name} attacks for ${intent.value + enemy.strength} — you take ${dmg}.`);
    } else if (intent.kind === 'defend') {
      enemy.block += intent.value;
      combat.log.push(`${enemy.name} gains ${intent.value} Block.`);
    } else if (intent.kind === 'buff') {
      enemy.strength += intent.value;
      combat.log.push(`${enemy.name} gains ${intent.value} Strength.`);
    } else if (intent.kind === 'weaken') {
      combat.heroWeak += 1;
      combat.log.push(`${enemy.name} weakens you.`);
    }
    if (enemy.vulnerable > 0) enemy.vulnerable--;
    if (enemy.weak > 0) enemy.weak--;
    rollEnemyIntent(enemy);
    if (run.hero.hp <= 0) return 'lost';
  }
  combat.turn++;
  combat.heroBlock = combat.plated;
  refillEnergy(combat);
  drawCardsFromDeck(combat, 5, run.rng);
  combat.log.push(`— Turn ${combat.turn}: ENERGY refilled, new hand drawn. —`);
  return 'continue';
}
