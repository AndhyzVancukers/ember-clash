// Ember Clash — synthesized sound effects. No audio files: every sound is a
// short WebAudio oscillator/noise burst, so the game ships no assets and
// plays with no network. Audio starts only after the first user gesture.
let ctx = null;
let muted = false;

function audio() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type, vol, slideTo) {
  if (muted) return;
  try {
    const ac = audio();
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ac.currentTime);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + dur);
    gain.gain.setValueAtTime(vol, ac.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
    osc.connect(gain).connect(ac.destination);
    osc.start();
    osc.stop(ac.currentTime + dur);
  } catch (e) { /* audio unavailable: the game plays on silently */ }
}

function noise(dur, vol, lowpass) {
  if (muted) return;
  try {
    const ac = audio();
    const len = Math.floor(ac.sampleRate * dur);
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ac.createBufferSource();
    src.buffer = buf;
    const filter = ac.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = lowpass;
    const gain = ac.createGain();
    gain.gain.value = vol;
    src.connect(filter).connect(gain).connect(ac.destination);
    src.start();
  } catch (e) { /* audio unavailable */ }
}

export const sfx = {
  unlock() { try { audio(); } catch (e) { /* no audio */ } },
  toggleMute() { muted = !muted; return muted; },
  punch() { noise(0.09, 0.5, 900); tone(160, 0.08, 'square', 0.25, 60); },
  kick() { noise(0.14, 0.6, 600); tone(110, 0.12, 'square', 0.3, 45); },
  block() { tone(320, 0.06, 'triangle', 0.2, 240); },
  jump() { tone(280, 0.14, 'sine', 0.18, 560); },
  fireball() { noise(0.3, 0.35, 2400); tone(520, 0.28, 'sawtooth', 0.16, 140); },
  hit() { noise(0.07, 0.45, 1200); },
  ko() { tone(220, 0.5, 'sawtooth', 0.3, 40); noise(0.5, 0.5, 500); },
  round() { tone(440, 0.12, 'square', 0.22); setTimeout(() => tone(660, 0.18, 'square', 0.22), 120); },
  win() { [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, 0.22, 'triangle', 0.25), i * 130)); },
};
