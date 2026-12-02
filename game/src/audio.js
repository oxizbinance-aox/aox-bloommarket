// audio.js — all sound is synthesised with WebAudio, no files: a plip for
// planting, a splash for watering, a two-note chime for harvesting, a ding
// for coins, a pop for shooing, and a tiny arpeggio when the day ends.
// Sound starts only after the player's first gesture (browser rule).

export function makeAudio() {
  return { ctx: null, muted: false };
}

function ensure(audio) {
  if (!audio.ctx) {
    try {
      audio.ctx = new (window.AudioContext || window.webkitAudioContext)();
    } catch {
      audio.ctx = null;
    }
  }
  if (audio.ctx && audio.ctx.state === "suspended") void audio.ctx.resume();
  return audio.ctx;
}

function tone(audio, freq, dur, type = "sine", vol = 0.12, when = 0, slideTo = null) {
  const ctx = ensure(audio);
  if (!ctx || audio.muted) return;
  const t0 = ctx.currentTime + when;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t0);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(ctx.destination);
  o.start(t0);
  o.stop(t0 + dur + 0.05);
}

export const sfx = {
  plant(audio) { tone(audio, 520, 0.09, "triangle", 0.1); tone(audio, 780, 0.1, "triangle", 0.08, 0.06); },
  water(audio) { tone(audio, 900, 0.22, "sine", 0.07, 0, 300); tone(audio, 600, 0.18, "sine", 0.05, 0.08, 240); },
  harvest(audio) { tone(audio, 660, 0.12, "triangle", 0.12); tone(audio, 990, 0.16, "triangle", 0.12, 0.09); },
  coin(audio) { tone(audio, 1320, 0.1, "sine", 0.09); tone(audio, 1760, 0.14, "sine", 0.07, 0.07); },
  shoo(audio) { tone(audio, 300, 0.12, "square", 0.06, 0, 620); },
  pest(audio) { tone(audio, 220, 0.16, "sawtooth", 0.05, 0, 140); },
  dayEnd(audio) { [523, 659, 784].forEach((f, i) => tone(audio, f, 0.16, "triangle", 0.1, i * 0.11)); },
  festival(audio) { [523, 659, 784, 1047].forEach((f, i) => tone(audio, f, 0.22, "triangle", 0.11, i * 0.13)); },
  error(audio) { tone(audio, 180, 0.12, "square", 0.05); },
};
