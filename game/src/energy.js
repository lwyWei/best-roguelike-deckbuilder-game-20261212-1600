// Energy counter: refills to max at the start of every player turn.
export const MAX_ENERGY = 3;
export function refillEnergy(combat) { combat.energy = MAX_ENERGY; }
export function spendEnergy(combat, cost) {
  if (combat.energy < cost) return false;
  combat.energy -= cost;
  return true;
}
export function gainEnergy(combat, amount) { combat.energy += amount; }
export function energyLabel(combat) { return `ENERGY ${combat.energy} / ${MAX_ENERGY}`; }
