// Tideglass — synthesized sound: bell strikes, card swishes, tide noise and
// a slow ambient pad, all from WebAudio oscillators. No audio files.
// Browsers require a user gesture first, so the context is created lazily
// on the first click/keypress; screenshot scenes stay silent.

let ctx = null;
let master = null;
let muted = false;
let padNodes = null;

export function isMuted() { return muted; }

export function ensureAudio() {
  if (ctx || typeof window === 'undefined' || !window.AudioContext) return;
  try {
    ctx = new window.AudioContext();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.5;
    master.connect(ctx.destination);
    startPad();
  } catch { ctx = null; }
}

export function toggleMute() {
  muted = !muted;
  if (master && ctx) master.gain.setValueAtTime(muted ? 0 : 0.5, ctx.currentTime);
  return muted;
}

function tone(freq, dur, { type = 'sine', gain = 0.16, slide = 0, delay = 0 } = {}) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(master);
  osc.start(t0); osc.stop(t0 + dur + 0.05);
}

// A struck bell: inharmonic partials with a long decay.
function bell(base = 392, gain = 0.14, delay = 0) {
  for (const [mult, g] of [[1, 1], [2.02, 0.55], [2.94, 0.32], [4.2, 0.16]]) {
    tone(base * mult, 1.6, { gain: gain * g, delay });
  }
}

function noise(dur, { gain = 0.1, freq = 900, delay = 0 } = {}) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource(); src.buffer = buffer;
  const filter = ctx.createBiquadFilter(); filter.type = 'bandpass'; filter.frequency.value = freq; filter.Q.value = 0.8;
  const g = ctx.createGain(); g.gain.value = gain;
  src.connect(filter).connect(g).connect(master);
  src.start(t0);
}

// Slow tide pad: two detuned sines through a breathing lowpass.
function startPad() {
  if (!ctx || padNodes) return;
  const gain = ctx.createGain(); gain.gain.value = 0.035;
  const filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 420;
  const a = ctx.createOscillator(); a.type = 'sine'; a.frequency.value = 98;
  const b = ctx.createOscillator(); b.type = 'sine'; b.frequency.value = 147.3;
  const c = ctx.createOscillator(); c.type = 'triangle'; c.frequency.value = 196.5;
  const cg = ctx.createGain(); cg.gain.value = 0.35;
  const lfo = ctx.createOscillator(); lfo.frequency.value = 0.07;
  const lfoGain = ctx.createGain(); lfoGain.gain.value = 160;
  lfo.connect(lfoGain).connect(filter.frequency);
  a.connect(filter); b.connect(filter); c.connect(cg).connect(filter);
  filter.connect(gain).connect(master);
  a.start(); b.start(); c.start(); lfo.start();
  padNodes = { a, b, c, lfo };
}

export const sfx = {
  click: () => tone(660, 0.08, { type: 'triangle', gain: 0.08 }),
  card: () => { noise(0.14, { gain: 0.07, freq: 1600 }); tone(520, 0.1, { type: 'triangle', gain: 0.05 }); },
  attack: () => { noise(0.18, { gain: 0.14, freq: 700 }); tone(180, 0.22, { type: 'sawtooth', gain: 0.06, slide: -110 }); },
  bellCard: () => bell(523, 0.1),
  block: () => tone(240, 0.16, { type: 'triangle', gain: 0.1, slide: 60 }),
  hurt: () => tone(140, 0.3, { type: 'sawtooth', gain: 0.09, slide: -70 }),
  heal: () => { tone(523, 0.35, { gain: 0.08 }); tone(784, 0.45, { gain: 0.07, delay: 0.09 }); },
  coin: () => { tone(1180, 0.12, { type: 'triangle', gain: 0.08 }); tone(1560, 0.18, { type: 'triangle', gain: 0.07, delay: 0.06 }); },
  potion: () => { tone(420, 0.2, { gain: 0.09, slide: 260 }); noise(0.2, { gain: 0.04, freq: 2200 }); },
  death: () => { bell(196, 0.13); noise(0.5, { gain: 0.08, freq: 500 }); },
  victory: () => { bell(392, 0.12); bell(523, 0.11, 0.16); bell(659, 0.12, 0.32); },
  defeat: () => { bell(262, 0.12); bell(196, 0.12, 0.3); tone(98, 1.4, { gain: 0.1, delay: 0.5 }); },
  turn: () => tone(440, 0.1, { type: 'triangle', gain: 0.06 }),
  select: () => tone(880, 0.07, { type: 'triangle', gain: 0.06 }),
  error: () => tone(160, 0.16, { type: 'square', gain: 0.05 }),
  phase: () => { bell(147, 0.16); bell(294, 0.1, 0.12); },
};
