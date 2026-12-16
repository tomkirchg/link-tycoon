import { unlockAudio, isMuted, duckMusic, getNoiseBuffers } from './audioCore.js';

const MAX_VOICES = 14;
const PENTA = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.5];
let activeVoices = 0, lastHoverTs = 0, lastSliderTs = 0, bubbleStep = 0, lastBubbleTs = 0;

const run = (fn) => (...a) => {
  if (isMuted()) return;
  const g = unlockAudio();
  if (g && g.ctx.state === 'running') fn(g, ...a);
};

function wireVoice(g, src, vol, t0, atk, end, pan, flt, q = 1) {
  const { ctx, sfxBus } = g, gain = ctx.createGain(), nodes = [src, gain];
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.linearRampToValueAtTime(vol, t0 + atk);
  gain.gain.exponentialRampToValueAtTime(0.0001, end);
  let out = sfxBus;
  if (Number.isFinite(pan) && pan && typeof ctx.createStereoPanner === 'function') {
    const p = ctx.createStereoPanner(); p.pan.value = Math.max(-0.6, Math.min(0.6, pan));
    p.connect(sfxBus); nodes.push(p); out = p;
  }
  if (flt) {
    const bf = ctx.createBiquadFilter(); bf.type = flt[0]; bf.Q.value = q; bf.frequency.setValueAtTime(flt[1], t0);
    if (flt[2]) bf.frequency.exponentialRampToValueAtTime(flt[2], end);
    src.connect(bf); bf.connect(gain); nodes.push(bf);
  } else src.connect(gain);
  gain.connect(out);
  activeVoices++;
  let released = false, timer = null;
  const release = () => {
    if (released) return;
    released = true;
    if (timer !== null) { clearTimeout(timer); timer = null; }
    activeVoices = Math.max(0, activeVoices - 1);
    for (const n of nodes) { try { n.disconnect(); } catch {} }
  };
  src.onended = release;
  const ttlMs = Math.max(60, Math.ceil((end - ctx.currentTime + 0.14) * 1000));
  timer = setTimeout(release, ttlMs);
  return release;
}

function tone(g, { f, f2, dur = 0.08, type = 'sine', vol = 0.08, delay = 0, atk = 0.005, pan = 0, flt, q = 1 }) {
  if (activeVoices >= MAX_VOICES) return;
  const t0 = g.ctx.currentTime + delay, end = t0 + Math.max(atk + 0.006, dur), osc = g.ctx.createOscillator();
  osc.type = type; osc.frequency.setValueAtTime(Math.max(20, f), t0);
  if (f2) osc.frequency.exponentialRampToValueAtTime(Math.max(20, f2), end);
  const release = wireVoice(g, osc, vol, t0, atk, end, pan, flt, q);
  try { osc.start(t0); osc.stop(end + 0.015); } catch { release(); }
}

function noise(g, { pink = false, dur = 0.04, vol = 0.05, delay = 0, atk = 0.004, fType = 'bandpass', f = 1800, f2, q = 2, pan = 0 }) {
  if (activeVoices >= MAX_VOICES) return;
  const t0 = g.ctx.currentTime + delay, end = t0 + Math.max(atk + 0.006, dur);
  const src = g.ctx.createBufferSource(), bufs = getNoiseBuffers(g.ctx);
  src.buffer = pink ? bufs.pink : bufs.white;
  const release = wireVoice(g, src, vol, t0, atk, end, pan, [fType, f, f2], q);
  try { src.start(t0, Math.random() * 0.5, dur + 0.02); } catch { release(); }
}

const seq = (g, notes, step, o) => notes.forEach((f, i) => tone(g, { ...o, f, delay: (o.delay || 0) + i * step }));
export const playClick = run((g) => { noise(g, { fType: 'highpass', f: 3200, q: 1.2, dur: 0.018, vol: 0.04 }); tone(g, { f: 960, f2: 1280, dur: 0.042, type: 'triangle', vol: 0.065, atk: 0.004 }); });
export const playHover = run((g) => { const n = Date.now(); if (n - lastHoverTs < 55) return; lastHoverTs = n; tone(g, { f: 1420, f2: 1180, dur: 0.022, vol: 0.018, atk: 0.004 }); });
export const playType = run((g) => {
  noise(g, { f: 2400 + Math.random() * 900, q: 2.2, dur: 0.022, vol: 0.055 });
  const low = 170 + Math.random() * 48; tone(g, { f: low, f2: low * 0.52, dur: 0.036, type: 'triangle', vol: 0.055, atk: 0.004 });
});
export const playCoffee = run((g) => {
  noise(g, { pink: true, f: 950, f2: 3400, q: 1.5, dur: 0.34, vol: 0.095, atk: 0.025 });
  tone(g, { f: 2150, f2: 2220, dur: 0.09, vol: 0.055, delay: 0.14 }); tone(g, { f: 2880, f2: 2950, dur: 0.14, type: 'triangle', vol: 0.06, delay: 0.23 });
});
export const playBubblePop = run((g, isHype = false, pan = 0) => {
  const now = Date.now(); bubbleStep = now - lastBubbleTs > 1100 ? 0 : (bubbleStep + 1) % PENTA.length; lastBubbleTs = now;
  const crit = isHype === 'crit', hype = isHype === true || isHype === 'hype' || crit;
  const base = PENTA[bubbleStep] * (crit ? 1.45 : hype ? 1.18 : 1);
  tone(g, { f: base * 0.96, f2: base * 1.08, dur: 0.11, type: 'triangle', vol: 0.075, pan });
  tone(g, { f: base * 2, f2: base * 2.04, dur: 0.06, vol: 0.032, pan, atk: 0.004 });
});
export const playBugSquash = run((g, pan = 0) => {
  noise(g, { f: 1600, f2: 460, q: 2, dur: 0.055, vol: 0.08, pan });
  tone(g, { f: 360, f2: 110, dur: 0.07, type: 'triangle', vol: 0.075, pan });
  seq(g, [880, 1318.5], 0.05, { dur: 0.11, type: 'triangle', vol: 0.07, delay: 0.05, pan });
});
export const playSparkHit = run((g, combo = 1, pan = 0) => {
  const m = Math.pow(2, Math.min(Math.max(0, combo - 1), 10) / 12);
  seq(g, [659.25 * m, 987.77 * m, 1318.5 * m], 0.042, { dur: 0.12, type: 'triangle', vol: 0.065, pan });
});
export const playSliderTick = run((g, value = 50) => {
  const now = Date.now(); if (now - lastSliderTs < 28) return; lastSliderTs = now;
  const n = Number(value) || 0, v = n > 1 ? Math.min(1, n / 100) : Math.max(0, n);
  noise(g, { fType: 'highpass', f: 3800, q: 1, dur: 0.012, vol: 0.025 }); tone(g, { f: 620 + v * 680, dur: 0.022, type: 'triangle', vol: 0.04, atk: 0.004 });
});
export const playJudgeReveal = run((g, score10 = 7) => {
  const s = Math.max(1, Math.min(10, Number(score10) || 5));
  if (s < 5) {
    noise(g, { pink: true, fType: 'lowpass', f: 380, q: 1, dur: 0.09, vol: 0.065 });
    tone(g, { f: 150, f2: 82, dur: 0.18, type: 'triangle', vol: 0.09, flt: ['lowpass', 420] });
  } else if (s < 9) {
    const f = 270 + s * 42;
    tone(g, { f, f2: f * 1.02, dur: 0.17, type: 'triangle', vol: 0.09 }); tone(g, { f: f * 2, dur: 0.11, vol: 0.045, delay: 0.015 });
  } else {
    seq(g, s >= 10 ? [523.25, 659.25, 783.99, 1046.5, 1318.5] : [523.25, 659.25, 783.99, 1046.5], 0.035, { dur: 0.22, type: 'triangle', vol: 0.075 });
  }
});
export const playViral = run((g) => {
  seq(g, [440, 659.25, 880], 0.065, { dur: 0.18, type: 'sawtooth', vol: 0.06, flt: ['lowpass', 900, 3400], q: 1.8 });
  tone(g, { f: 1318.5, dur: 0.26, vol: 0.055, delay: 0.17 });
});
export const playCash = run((g) => {
  noise(g, { fType: 'highpass', f: 4000, q: 1.5, dur: 0.028, vol: 0.045 });
  tone(g, { f: 1568, dur: 0.14, vol: 0.07, delay: 0.015 }); tone(g, { f: 3136, dur: 0.1, vol: 0.032, delay: 0.015 });
  tone(g, { f: 2093, dur: 0.22, type: 'triangle', vol: 0.075, delay: 0.08 });
});
export const playLevelUp = run((g) => {
  duckMusic(6, 0.7);
  tone(g, { f: 130.8, f2: 65.4, dur: 0.34, vol: 0.11 });
  seq(g, [523.25, 659.25, 783.99, 987.77, 1174.66], 0.075, { dur: 0.24, type: 'triangle', vol: 0.08 });
});
export const playFlop = run((g) => {
  tone(g, { f: 277, f2: 233, dur: 0.19, type: 'sawtooth', vol: 0.065, flt: ['lowpass', 1400, 420], q: 3.2 });
  tone(g, { f: 220, f2: 142, dur: 0.32, type: 'sawtooth', vol: 0.065, delay: 0.17, flt: ['lowpass', 1100, 260], q: 3.2 });
});
export const playAchievement = run((g) => seq(g, [783.99, 987.77, 1174.66, 1567.98], 0.055, { dur: 0.18, type: 'triangle', vol: 0.07 }));
export const playVictoryFanfare = run((g) => {
  duckMusic(8, 1.2);
  tone(g, { f: 130.81, dur: 0.85, vol: 0.1 });
  seq(g, [523.25, 659.25, 783.99, 1046.5, 987.77, 1046.5], 0.1, { dur: 0.2, type: 'sawtooth', vol: 0.055, flt: ['lowpass', 2400], q: 1.2 });
  tone(g, { f: 1318.5, dur: 0.55, type: 'sawtooth', vol: 0.06, delay: 0.6, flt: ['lowpass', 2600] });
  tone(g, { f: 1046.5, dur: 0.55, type: 'triangle', vol: 0.065, delay: 0.6 });
});
export const playClash = run((g) => {
  duckMusic(7, 0.65);
  tone(g, { f: 112, f2: 46, dur: 0.38, vol: 0.12 }); noise(g, { pink: true, f: 420, f2: 160, q: 1.5, dur: 0.15, vol: 0.085 });
  seq(g, [146.83, 207.65], 0, { dur: 0.34, type: 'sawtooth', vol: 0.06, flt: ['lowpass', 2200, 340], q: 2.5 });
});
