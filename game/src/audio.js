// Procedural WebAudio: harbour plucks, lantern chimes, foghorn lows.
// No samples, no network. Starts on first user gesture; M mutes.
let ctx = null;
let master = null;
export let muted = false;

export function initAudio() {
  if (ctx) { if (ctx.state === "suspended") ctx.resume(); return; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.5;
    master.connect(ctx.destination);
  } catch { ctx = null; }
}

export function toggleMute() {
  muted = !muted;
  if (master) master.gain.value = muted ? 0 : 0.5;
  return muted;
}

function tone(freq, dur, type = "sine", vol = 0.2, slideTo = null, delay = 0) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(vol, t0 + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noise(dur, vol = 0.15, freq = 800, delay = 0) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = freq;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(gain).connect(master);
  src.start(t0);
}

export const sfx = {
  click() { tone(660, 0.07, "triangle", 0.12); },
  cardPlay() { noise(0.12, 0.1, 1800); tone(520, 0.12, "triangle", 0.1, 780); },
  cardDraw() { noise(0.08, 0.05, 2400); },
  hit(big = false) { noise(0.16, big ? 0.3 : 0.18, 500); tone(big ? 90 : 130, 0.2, "sine", 0.25, 50); },
  block() { tone(240, 0.14, "square", 0.06, 180); noise(0.08, 0.06, 900); },
  hurt() { tone(220, 0.25, "sawtooth", 0.12, 110); },
  heal() { tone(523, 0.3, "sine", 0.12); tone(784, 0.4, "sine", 0.1, null, 0.1); },
  gold() { tone(1320, 0.12, "triangle", 0.12); tone(1760, 0.18, "triangle", 0.1, null, 0.07); },
  relic() { [659, 880, 1108].forEach((f, i) => tone(f, 0.35, "sine", 0.12, null, i * 0.09)); },
  foghorn() { tone(98, 0.9, "sawtooth", 0.1, 92); tone(147, 0.9, "sine", 0.12, 140); },
  tide() { noise(0.5, 0.08, 400); },
  victory() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.5, "triangle", 0.14, null, i * 0.13)); },
  defeat() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.6, "sine", 0.14, null, i * 0.16)); },
  turn() { tone(440, 0.1, "triangle", 0.08, 554); },
};

// A slow harbour-pluck loop under the game, scheduled sparsely.
let musicTimer = 0;
const SCALE = [262, 294, 330, 392, 440, 523, 587];
let musicStep = 0;
export function updateMusic(dt, playing) {
  if (!ctx || muted || !playing) return;
  musicTimer -= dt;
  if (musicTimer <= 0) {
    musicTimer = 0.9 + Math.random() * 0.7;
    const idx = [0, 2, 4, 3, 5, 4, 2, 1][musicStep % 8];
    tone(SCALE[idx], 1.1, "triangle", 0.045);
    if (musicStep % 4 === 0) tone(131, 2.2, "sine", 0.05);
    musicStep++;
  }
}
