// Synthesized sound effects (WebAudio, no external files).
let ctx = null;
export function playSound(kind) {
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    const notes = { card: [520, 0.07], hit: [160, 0.12], block: [300, 0.09], hurt: [110, 0.16], win: [660, 0.25], gold: [880, 0.1], turn: [440, 0.06] };
    const [freq, dur] = notes[kind] || notes.card;
    const osc = ctx.createOscillator(), gain = ctx.createGain();
    osc.type = kind === 'hit' || kind === 'hurt' ? 'sawtooth' : 'triangle';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.12, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    osc.connect(gain).connect(ctx.destination);
    osc.start(); osc.stop(ctx.currentTime + dur);
  } catch (e) { /* sound is optional */ }
}
