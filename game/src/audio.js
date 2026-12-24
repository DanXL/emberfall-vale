// Emberfall Vale — tiny synthesized soundscape. No audio files: every chime, step and
// birdsong is an oscillator, so the game stays a handful of static files with no downloads.

let ctx = null;
let muted = false;

export function unlockAudio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === "suspended") ctx.resume();
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

function tone(freq, dur, type = "sine", gain = 0.08, when = 0, slideTo = null) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + when;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  amp.gain.setValueAtTime(0, t0);
  amp.gain.linearRampToValueAtTime(gain, t0 + 0.02);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export const sounds = {
  step() { tone(120 + Math.random() * 40, 0.09, "triangle", 0.025); },
  chime() { tone(880, 0.5, "sine", 0.09); tone(1318, 0.7, "sine", 0.07, 0.12); },
  quest() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.55, "triangle", 0.09, i * 0.13)); },
  shard() { tone(1568, 0.4, "sine", 0.08); tone(2093, 0.55, "sine", 0.06, 0.09); },
  mount() { tone(196, 0.35, "square", 0.045); tone(294, 0.4, "square", 0.04, 0.14); },
  discover() { tone(392, 0.8, "triangle", 0.08); tone(587, 1.0, "triangle", 0.07, 0.18); },
  bird() { tone(2400 + Math.random() * 700, 0.16, "sine", 0.02, 0, 3100); },
};
