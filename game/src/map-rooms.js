// The map of rooms: a branching climb of fight / elite / rest / shop / event
// rooms that ends a run at the boss room on the top floor.
export const ROOM_ICONS = { fight: '⚔', elite: '💀', rest: '🔥', shop: '🪙', event: '❓', boss: '👑' };
export const ROOM_NAMES = { fight: 'Fight', elite: 'Elite', rest: 'Rest Site', shop: 'Shop', event: 'Event', boss: 'BOSS' };
export const MAP_FLOORS = 8;
export function generateRoomMap(rng) {
  const floors = [];
  for (let floor = 0; floor < MAP_FLOORS; floor++) {
    const width = floor === MAP_FLOORS - 1 ? 1 : 2 + Math.floor(rng() * 2);
    const rooms = [];
    for (let col = 0; col < width; col++) {
      let kind = 'fight';
      if (floor === MAP_FLOORS - 1) kind = 'boss';
      else if (floor === MAP_FLOORS - 2) kind = col === 0 ? 'rest' : 'elite';
      else if (floor >= 2) {
        const roll = rng();
        kind = roll < 0.5 ? 'fight' : roll < 0.65 ? 'event' : roll < 0.78 ? 'shop' : roll < 0.9 ? 'rest' : 'elite';
      }
      rooms.push({ id: `r${floor}-${col}`, floor, col, kind, next: [], visited: false });
    }
    floors.push(rooms);
  }
  for (let floor = 0; floor < MAP_FLOORS - 1; floor++) {
    const here = floors[floor], above = floors[floor + 1];
    for (const room of here) {
      const nearest = above.reduce((best, r) =>
        Math.abs(r.col / Math.max(1, above.length - 1) - room.col / Math.max(1, here.length - 1)) <
        Math.abs(best.col / Math.max(1, above.length - 1) - room.col / Math.max(1, here.length - 1)) ? r : best, above[0]);
      room.next.push(nearest.id);
      const extra = above[Math.floor(rng() * above.length)];
      if (extra.id !== nearest.id && rng() < 0.5) room.next.push(extra.id);
    }
    for (const room of above) {
      if (!here.some((r) => r.next.includes(room.id))) {
        here[Math.floor(rng() * here.length)].next.push(room.id);
      }
    }
  }
  return floors;
}
export function findRoom(map, id) {
  for (const floor of map) for (const room of floor) if (room.id === id) return room;
  return null;
}
export function reachableRooms(run) {
  if (!run.currentRoomId) return run.map[0];
  const current = findRoom(run.map, run.currentRoomId);
  return current.next.map((id) => findRoom(run.map, id)).filter(Boolean);
}
