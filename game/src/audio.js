// Tiny synthesized chimes — no audio files, everything is oscillators.
// The context only starts after the player's first gesture.
let ctx = null;

export function wakeAudio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === "suspended") ctx.resume();
}

function tone(freq, dur, type = "sine", gain = 0.12, when = 0) {
  if (!ctx) return;
  const t = ctx.currentTime + when;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

export const sfx = {
  coin() { tone(1318, 0.14, "sine", 0.09); tone(1760, 0.2, "sine", 0.07, 0.06); },
  shard() { [880, 1108, 1318, 1760].forEach((f, i) => tone(f, 0.42, "triangle", 0.12, i * 0.09)); },
  beacon() { tone(196, 1.1, "triangle", 0.16); tone(392, 1.1, "sine", 0.1, 0.08); tone(587, 0.9, "sine", 0.07, 0.16); },
  talk() { tone(660, 0.09, "triangle", 0.06); },
  quest() { [523, 659, 784].forEach((f, i) => tone(f, 0.34, "triangle", 0.11, i * 0.11)); },
  cart() { tone(147, 0.3, "sawtooth", 0.045); tone(220, 0.34, "sawtooth", 0.035, 0.07); },
  finale() { [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.8, "triangle", 0.12, i * 0.14)); },
};
