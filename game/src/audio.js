// audio.js — tiny synthesized chimes, no audio files. N toggles sound.

let context = null;
let enabled = true;

export function toggleSound() {
  enabled = !enabled;
  return enabled;
}

export function playChime(kind) {
  if (!enabled) return;
  try {
    context = context || new (window.AudioContext || window.webkitAudioContext)();
    const notes = { shard: [880, 1320], lantern: [523, 659, 784, 1046], quest: [659, 784, 988], talk: [440, 554] };
    const seq = notes[kind] || notes.talk;
    seq.forEach((freq, i) => {
      const osc = context.createOscillator();
      const gain = context.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.12, context.currentTime + i * 0.09);
      gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + i * 0.09 + 0.35);
      osc.connect(gain).connect(context.destination);
      osc.start(context.currentTime + i * 0.09);
      osc.stop(context.currentTime + i * 0.09 + 0.4);
    });
  } catch {
    enabled = false;
  }
}
