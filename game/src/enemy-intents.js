// Enemies and their intents: what each enemy will do next turn, shown openly.
const ENEMY_TYPES = {
  imp:    { name: 'Cinder Imp',    icon: '👺', hp: 28, moves: [['attack', 6], ['attack', 8], ['defend', 6]] },
  cultist:{ name: 'Ash Cultist',   icon: '🧙', hp: 34, moves: [['buff', 2], ['attack', 7], ['attack', 9]] },
  hound:  { name: 'Ember Hound',   icon: '🐺', hp: 24, moves: [['attack', 5], ['attack', 5], ['attack', 10]] },
  golem:  { name: 'Slag Golem',    icon: '🗿', hp: 52, moves: [['defend', 10], ['attack', 11], ['attack', 7]] },
  wraith: { name: 'Smoke Wraith',  icon: '👻', hp: 30, moves: [['weaken', 1], ['attack', 8], ['attack', 8]] },
  knight: { name: 'Fallen Knight', icon: '♞', hp: 64, moves: [['attack', 10], ['defend', 12], ['attack', 14]] },
  boss:   { name: 'PYRE SOVEREIGN',icon: '👑', hp: 118, moves: [['attack', 12], ['buff', 3], ['attack', 16], ['defend', 14]] },
};
export function makeEnemy(type, floor, rng) {
  const base = ENEMY_TYPES[type];
  const hp = Math.round(base.hp * (1 + floor * 0.06) + rng() * 6);
  return {
    type, name: base.name, icon: base.icon, hp, maxHp: hp, block: 0,
    strength: 0, vulnerable: 0, weak: 0, moves: base.moves,
    intent: null, moveIndex: Math.floor(rng() * base.moves.length),
  };
}
export function rollEnemyIntent(enemy) {
  const [kind, value] = enemy.moves[enemy.moveIndex % enemy.moves.length];
  enemy.moveIndex++;
  enemy.intent = { kind, value };
  return enemy.intent;
}
export function intentLabel(enemy) {
  const i = enemy.intent;
  if (!i) return 'INTENT: ?';
  if (i.kind === 'attack') return `INTENT: ⚔ Attack ${i.value + enemy.strength}`;
  if (i.kind === 'defend') return `INTENT: 🛡 Defend ${i.value}`;
  if (i.kind === 'buff') return `INTENT: 💪 Gain ${i.value} Strength`;
  if (i.kind === 'weaken') return 'INTENT: 🌫 Weaken you';
  return 'INTENT: ?';
}
export function encounterForRoom(roomKind, floor, rng) {
  if (roomKind === 'boss') return [makeEnemy('boss', floor, rng)];
  if (roomKind === 'elite') return [makeEnemy(floor > 4 ? 'knight' : 'golem', floor, rng)];
  const pool = floor < 3 ? ['imp', 'hound'] : ['imp', 'cultist', 'hound', 'wraith'];
  const first = pool[Math.floor(rng() * pool.length)];
  if (floor >= 2 && rng() < 0.55) {
    const second = pool[Math.floor(rng() * pool.length)];
    return [makeEnemy(first, floor, rng), makeEnemy(second, floor, rng)];
  }
  return [makeEnemy(first, floor, rng)];
}
