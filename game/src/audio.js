// audio.js — procedural WebAudio: card swishes, lantern chimes, foghorns,
// and a slow harbour-pluck loop. No audio files, nothing over the network.
// Everything is created lazily on the first user gesture, per browser rules.

let ctx = null;
let master = null;
let musicTimer = null;
let muted = false;

function ensure() {
  if (ctx) return true;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.5;
    master.connect(ctx.destination);
    return true;
  } catch (err) {
    return false;
  }
}

export function setMuted(value) {
  muted = value;
  if (master) master.gain.value = muted ? 0 : 0.5;
}

function tone(freq, dur, type, gain, slideTo, delay) {
  if (!ensure()) return;
  const t0 = ctx.currentTime + (delay || 0);
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  amp.gain.setValueAtTime(gain || 0.16, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp);
  amp.connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noise(dur, gain, filterFreq, delay) {
  if (!ensure()) return;
  const t0 = ctx.currentTime + (delay || 0);
  const length = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = filterFreq || 1200;
  filter.Q.value = 0.8;
  const amp = ctx.createGain();
  amp.gain.value = gain || 0.12;
  src.connect(filter);
  filter.connect(amp);
  amp.connect(master);
  src.start(t0);
}

export const sfx = {
  card() { noise(0.14, 0.10, 2200); tone(660, 0.09, 'triangle', 0.05, 880); },
  attack() { noise(0.18, 0.16, 900); tone(190, 0.16, 'sawtooth', 0.07, 90); },
  block() { tone(320, 0.14, 'triangle', 0.12, 240); noise(0.08, 0.06, 500); },
  hurt() { tone(140, 0.24, 'sawtooth', 0.14, 70); noise(0.2, 0.12, 420); },
  coin() { tone(1180, 0.1, 'sine', 0.1); tone(1560, 0.16, 'sine', 0.09, null, 0.07); },
  relic() {
    [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.34, 'triangle', 0.11, null, i * 0.09));
  },
  foghorn() { tone(98, 0.9, 'sawtooth', 0.10, 92); tone(147, 0.9, 'sine', 0.08, 138); },
  turn() { tone(440, 0.1, 'triangle', 0.07, 554); },
  select() { tone(784, 0.07, 'sine', 0.06); },
  error() { tone(196, 0.16, 'square', 0.05, 165); },
  victory() {
    [392, 523, 659, 784, 1046].forEach((f, i) => tone(f, 0.5, 'triangle', 0.12, null, i * 0.13));
  },
  defeat() {
    [330, 262, 196, 131].forEach((f, i) => tone(f, 0.6, 'sine', 0.12, null, i * 0.22));
  },
};

const SCALE = [220, 262, 294, 330, 392, 440, 523];
let step = 0;

export function startMusic() {
  if (!ensure() || musicTimer) return;
  const pluck = () => {
    if (!muted) {
      const note = SCALE[(step * 3 + Math.floor(step / 4)) % SCALE.length];
      tone(note, 1.5, 'triangle', 0.045);
      if (step % 8 === 0) tone(110, 2.6, 'sine', 0.05);
      if (step % 16 === 12) sfx.foghorn();
    }
    step++;
  };
  pluck();
  musicTimer = setInterval(pluck, 1150);
}
