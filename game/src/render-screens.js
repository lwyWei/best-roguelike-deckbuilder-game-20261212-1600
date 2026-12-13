// Rendering: title, room map, combat (hand + energy + enemy intents),
// card reward, rest/shop/event rooms, victory and defeat screens.
import { cardDef } from './deck-cards.js';
import { energyLabel } from './energy.js';
import { intentLabel } from './enemy-intents.js';
import { ROOM_ICONS, ROOM_NAMES, reachableRooms } from './map-rooms.js';
import { deckSummary } from './run-state.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export function cardHtml(card, attrs = '', extraClass = '') {
  const d = cardDef(card);
  return `<button class="card ${d.kind} ${extraClass}" ${attrs}>
    <span class="card-cost" title="Energy cost">${d.cost}</span>
    <span class="card-icon">${d.icon}</span>
    <span class="card-name">${esc(d.name)}</span>
    <span class="card-kind">${d.kind.toUpperCase()}${d.exhaust ? ' · EXHAUST' : ''}</span>
    <span class="card-text">${esc(d.text)}</span>
  </button>`;
}
function hudHtml(run) {
  const c = run.combat;
  return `<header class="hud">
    <span class="hud-title">🔥 EMBERFALL DECK</span>
    <span class="hud-hp">❤ HP ${Math.max(0, run.hero.hp)} / ${run.hero.maxHp}</span>
    <span>🪙 Gold ${run.hero.gold}</span>
    <span>🗺 Floor ${Math.min(run.floor + 1, 8)} / 8</span>
    <span>🂠 ${deckSummary(run)}</span>
    ${c ? `<span>Draw pile ${c.drawPile.length}</span><span>Discard pile ${c.discardPile.length}</span>` : ''}
    <span class="hud-help">Mouse: click cards & rooms · Keys: 1–9 play card, E end turn, M map</span>
  </header>`;
}
function titleHtml(run) {
  return `<section class="screen title-screen">
    <h1>EMBERFALL<br>DECK</h1>
    <p class="tagline">A roguelike deckbuilder: build your <b>deck</b>, play your <b>hand</b> with
    <b>energy</b>, read every enemy's <b>intent</b>, and climb the <b>map of rooms</b> to end the run.</p>
    <div class="title-cards">${run.deck.slice(0, 5).map((c) => cardHtml(c, 'disabled')).join('')}</div>
    <button class="big-btn" data-action="start-run">▶ START RUN (Enter)</button>
    <p class="controls">Starter deck: 5× Ember Strike, 4× Ash Guard, 1× Kindle · 72 HP · 99 gold<br>
    Win fights to draft 1 of 3 cards · Rest, shop and event rooms bend the run · Beat the Pyre Sovereign on floor 8</p>
  </section>`;
}
function mapHtml(run) {
  const reachable = new Set(reachableRooms(run).map((r) => r.id));
  const floors = [...run.map].reverse().map((rooms) => `<div class="map-floor">
    <span class="floor-label">F${rooms[0].floor + 1}</span>
    ${rooms.map((room) => `<button class="room ${room.kind} ${reachable.has(room.id) ? 'reachable' : ''} ${room.id === run.currentRoomId ? 'current' : ''} ${room.visited ? 'visited' : ''}"
      data-action="enter-room" data-room="${room.id}" ${reachable.has(room.id) ? '' : 'disabled'}>
      <span class="room-icon">${ROOM_ICONS[room.kind]}</span>
      <span class="room-name">${ROOM_NAMES[room.kind]}</span>
      ${room.id === run.currentRoomId ? '<span class="room-here">YOU ARE HERE</span>' : ''}
    </button>`).join('<span class="map-link">⤴</span>')}
  </div>`).join('');
  return `<section class="screen">
    <h2>🗺 MAP OF ROOMS — choose your next room</h2>
    <p class="sub">Glowing rooms are reachable. The run ends at the 👑 BOSS on floor 8 — victory or defeat.</p>
    <div class="room-map">${floors}</div>
    <p class="sub">Your deck (${run.deck.length} cards): ${run.deck.map((c) => esc(cardDef(c).name)).join(' · ')}</p>
  </section>`;
}
function combatHtml(run) {
  const c = run.combat;
  const enemies = c.enemies.map((e, i) => `<button class="enemy ${e.hp <= 0 ? 'dead' : ''} ${i === c.targetIndex ? 'targeted' : ''}"
      data-action="target-enemy" data-index="${i}" ${e.hp <= 0 ? 'disabled' : ''}>
    <span class="enemy-intent">${e.hp > 0 ? intentLabel(e) : 'DEFEATED'}</span>
    <span class="enemy-icon">${e.icon}</span>
    <span class="enemy-name">${esc(e.name)}</span>
    <span class="hpbar"><span style="width:${Math.max(0, e.hp / e.maxHp * 100)}%"></span></span>
    <span class="enemy-hp">HP ${Math.max(0, e.hp)} / ${e.maxHp}${e.block ? ` · 🛡 Block ${e.block}` : ''}${e.strength ? ` · 💪 Str ${e.strength}` : ''}${e.vulnerable ? ` · 🎯 Vuln ${e.vulnerable}` : ''}${e.weak ? ` · 🌫 Weak ${e.weak}` : ''}</span>
  </button>`).join('');
  const hand = c.hand.map((card, i) => {
    const d = cardDef(card);
    return cardHtml(card, `data-action="play-card" data-index="${i}" ${d.cost > c.energy ? 'disabled' : ''}`,
      d.cost > c.energy ? 'unplayable' : 'playable');
  }).join('');
  return `<section class="screen combat-screen">
    <div class="combat-top">
      <div class="hero-box">
        <span class="hero-icon">🧝</span><span class="hero-name">EMBER WARDEN (you)</span>
        <span class="hpbar hero"><span style="width:${Math.max(0, run.hero.hp / run.hero.maxHp * 100)}%"></span></span>
        <span>❤ HP ${Math.max(0, run.hero.hp)} / ${run.hero.maxHp} · 🛡 Block ${c.heroBlock}${c.strength ? ` · 💪 Str ${c.strength}` : ''}</span>
        <span class="energy-counter">⚡ ${energyLabel(c)} ${'●'.repeat(Math.min(c.energy, 6))}${'○'.repeat(Math.max(0, 3 - c.energy))}</span>
      </div>
      <div class="enemies">${enemies}</div>
    </div>
    <div class="combat-log">${c.log.slice(-3).map((l) => `<div>${esc(l)}</div>`).join('')}</div>
    <h3 class="hand-label">YOUR HAND — click a card (or press 1–${c.hand.length}) · click an enemy to target it · Turn ${c.turn}</h3>
    <div class="hand">${hand || '<p class="sub">Hand empty — end your turn.</p>'}</div>
    <div class="combat-actions">
      <span class="pile">🂠 DECK / draw pile: ${c.drawPile.length}</span>
      <button class="big-btn" data-action="end-turn">END TURN (E) ⏭</button>
      <span class="pile">🗑 Discard pile: ${c.discardPile.length}</span>
    </div>
  </section>`;
}
function rewardHtml(run) {
  return `<section class="screen">
    <h2>🏆 VICTORY! Choose 1 of 3 cards to add to your deck</h2>
    <p class="sub">Gold +${run.reward.gold} · Deck grows from ${run.deck.length} to ${run.deck.length + 1} cards — or skip to stay lean.</p>
    <div class="reward-row">${run.reward.cards.map((card, i) =>
      cardHtml(card, `data-action="take-reward" data-index="${i}"`, 'reward-card')).join('')}</div>
    <button class="big-btn ghost" data-action="skip-reward">Skip reward → back to the map</button>
  </section>`;
}
function restHtml(run) {
  return `<section class="screen"><h2>🔥 REST SITE</h2>
    <p class="sub">The embers are warm. HP ${run.hero.hp} / ${run.hero.maxHp} · Deck ${run.deck.length} cards.</p>
    <div class="choice-row">
      <button class="choice" data-action="rest-heal">😴 Rest<br><small>Heal 22 HP</small></button>
      <button class="choice" data-action="rest-upgrade">⚒ Smith<br><small>Upgrade a random card (+)</small></button>
    </div></section>`;
}
function shopHtml(run) {
  return `<section class="screen"><h2>🪙 SHOP — gold ${run.hero.gold}</h2>
    <p class="sub">Buy cards for your deck, heal, or thin the deck by removing a card.</p>
    <div class="reward-row">${run.shop.cards.map((item, i) => item.sold
      ? '<div class="card sold">SOLD</div>'
      : `<div class="shop-item">${cardHtml(item.card, `data-action="buy-card" data-index="${i}" ${run.hero.gold < item.price ? 'disabled' : ''}`)}<span class="price">🪙 ${item.price}</span></div>`).join('')}</div>
    <div class="choice-row">
      <button class="choice" data-action="shop-heal" ${run.hero.gold < 40 ? 'disabled' : ''}>💗 Heal 25 HP<br><small>🪙 40</small></button>
      <button class="choice" data-action="shop-remove" ${run.hero.gold < 50 ? 'disabled' : ''}>✂ Remove a card<br><small>🪙 50 · removes a Strike/Guard</small></button>
      <button class="choice" data-action="leave-room">🚪 Leave shop</button>
    </div></section>`;
}
function eventHtml(run) {
  return `<section class="screen"><h2>❓ ${esc(run.event.title)}</h2>
    <p class="sub event-text">${esc(run.event.text)}</p>
    <div class="choice-row">${run.event.choices.map((ch, i) =>
      `<button class="choice" data-action="event-choice" data-index="${i}">${esc(ch.label)}<br><small>${esc(ch.hint)}</small></button>`).join('')}</div>
  </section>`;
}
function endHtml(run, won) {
  return `<section class="screen end-screen">
    <h1>${won ? '👑 RUN COMPLETE — VICTORY!' : '💀 THE RUN ENDS — DEFEAT'}</h1>
    <p class="tagline">${won ? 'The Pyre Sovereign falls. Your deck carried you through every room.' : 'The embers fade… but a new run, a new deck, a new map await.'}</p>
    <div class="stats">
      <span>Floor reached: ${run.floor + 1} / 8</span><span>Enemies slain: ${run.kills}</span>
      <span>Cards played: ${run.cardsPlayed}</span><span>Final deck: ${run.deck.length} cards</span>
      <span>Gold: ${run.hero.gold}</span><span>HP: ${Math.max(0, run.hero.hp)} / ${run.hero.maxHp}</span>
    </div>
    <button class="big-btn" data-action="restart">↻ NEW RUN (Enter)</button>
  </section>`;
}
export function renderRun(run) {
  const screens = {
    title: () => titleHtml(run), map: () => mapHtml(run), combat: () => combatHtml(run),
    reward: () => rewardHtml(run), rest: () => restHtml(run), shop: () => shopHtml(run),
    event: () => eventHtml(run), victory: () => endHtml(run, true), defeat: () => endHtml(run, false),
  };
  return hudHtml(run) + (run.message ? `<div class="message">${esc(run.message)}</div>` : '') +
    (screens[run.screen] || screens.title)();
}
