let ctx = null;
let muted = false;

function getCtx() {
  if (muted) return null;
  if (!ctx) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    ctx = new AudioCtx();
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

function tone(freq, duration, type = 'sine', volume = 0.08, endFreq = null, delay = 0) {
  const audio = getCtx();
  if (!audio) return;
  const now = audio.currentTime + delay;
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
  gain.gain.setValueAtTime(volume, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(audio.destination);
  osc.start(now);
  osc.stop(now + duration + 0.01);
}

export function playClick() {
  tone(520, 0.05, 'triangle', 0.07, 740);
}

export function playType() {
  const f = 280 + Math.random() * 140;
  tone(f, 0.035, 'square', 0.03, f * 0.7);
}

export function playBubblePop(kind = 'quality') {
  const base = kind === 'crit' ? 880 : kind === 'hype' ? 580 : 460;
  const f = base + Math.random() * 90;
  tone(f, 0.075, 'sine', 0.045, f * 1.28);
}

export function playViral() {
  tone(440, 0.09, 'triangle', 0.09, 660, 0);
  tone(660, 0.12, 'triangle', 0.09, 990, 0.07);
}

export function playCash() {
  tone(880, 0.08, 'sine', 0.08, 1320, 0);
  tone(1320, 0.14, 'sine', 0.08, 1760, 0.06);
}

export function playLevelUp() {
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((n, i) => tone(n, 0.16, 'triangle', 0.1, n * 1.02, i * 0.09));
}

export function playFlop() {
  tone(260, 0.16, 'sawtooth', 0.06, 180, 0);
  tone(175, 0.24, 'sawtooth', 0.06, 120, 0.14);
}

export function playAchievement() {
  tone(783.99, 0.09, 'sine', 0.08, 1046.5, 0);
  tone(1046.5, 0.16, 'triangle', 0.09, 1318.5, 0.08);
}

export function playVictoryFanfare() {
  const melody = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.5];
  melody.forEach((n, i) => tone(n, 0.2, 'triangle', 0.1, n * 1.01, i * 0.11));
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}
