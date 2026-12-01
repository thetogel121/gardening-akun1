// Procedural WebAudio: every sound is synthesised here, no audio files.
// A short tone helper plus a little noise burst for water. The context is
// created lazily on the first player gesture, so browsers allow it.
let context = null;

function ensureContext() {
  if (context) return context;
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;
    context = new AudioContextClass();
  } catch {
    return null;
  }
  return context;
}

function tone(freq, dur, type, gainValue, when) {
  const ctx = ensureContext();
  if (!ctx) return;
  if (ctx.state === 'suspended') ctx.resume();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  const start = ctx.currentTime + (when || 0);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(gainValue, start + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(start);
  osc.stop(start + dur + 0.05);
}

function waterNoise() {
  const ctx = ensureContext();
  if (!ctx) return;
  if (ctx.state === 'suspended') ctx.resume();
  const length = Math.floor(ctx.sampleRate * 0.35);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / length) * 0.25;
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 1400;
  source.connect(filter);
  filter.connect(ctx.destination);
  source.start();
}

export function playSound(name) {
  if (!name) return;
  ensureContext();
  if (name === 'plant') { tone(392, 0.12, 'triangle', 0.12); tone(523, 0.14, 'triangle', 0.1, 0.07); }
  else if (name === 'water') { waterNoise(); tone(220, 0.2, 'sine', 0.05); }
  else if (name === 'harvest') { tone(523, 0.1, 'triangle', 0.12); tone(659, 0.1, 'triangle', 0.12, 0.08); tone(784, 0.18, 'triangle', 0.12, 0.16); }
  else if (name === 'buy' || name === 'sell') { tone(660, 0.1, 'square', 0.06); tone(880, 0.16, 'square', 0.06, 0.08); }
  else if (name === 'compost') { tone(330, 0.12, 'triangle', 0.1); tone(294, 0.16, 'triangle', 0.1, 0.08); }
  else if (name === 'build') { tone(196, 0.12, 'square', 0.08); tone(262, 0.12, 'square', 0.08, 0.08); tone(330, 0.18, 'square', 0.08, 0.16); }
  else if (name === 'season') { tone(523, 0.14, 'sine', 0.1); tone(659, 0.14, 'sine', 0.1, 0.12); tone(784, 0.22, 'sine', 0.1, 0.24); }
  else if (name === 'deny') { tone(160, 0.15, 'sawtooth', 0.06); }
}

export function unlockAudio() {
  ensureContext();
}
