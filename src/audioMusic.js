import { getAudioGraph, getNoiseBuffers } from './audioCore.js';

const LOOKAHEAD_MS = 120;
const SCHEDULE_AHEAD = 0.28;
const TIER_CHORDS = [
  // Ranks 0-1: Warm Lo-Fi Rhodes (Fmaj7 -> Em7 -> Dm7 -> Cmaj7)
  [[174.61, 220, 261.63, 329.63], [164.81, 196, 246.94, 293.66], [146.83, 174.61, 220, 261.63], [130.81, 164.81, 196, 246.94]],
  // Ranks 2-4: Upbeat Indie Pluck + Bass (Am -> F -> C -> G)
  [[220, 261.63, 329.63, 392], [174.61, 220, 261.63, 349.23], [261.63, 329.63, 392, 493.88], [196, 246.94, 293.66, 392]],
  // Ranks 5-7: Lush Synthwave Pads + Bells (Cmaj9 -> Am9 -> Fmaj7 -> G6)
  [[130.81, 196, 246.94, 293.66], [110, 164.81, 246.94, 261.63], [174.61, 220, 261.63, 329.63], [196, 246.94, 293.66, 329.63]],
];
const TIER_BPM = [82, 108, 116];
const INDIE_ARP = [0, 2, 1, 3, 2, 1, 3, 2];
const BELL_STEPS = new Set([0, 3, 4, 6, 7]);

let timerId = null, running = false, step = 0, nextTime = 0;
const state = { rankIndex: 0, isDrafting: false, streak: 0 };
const getTier = () => (state.rankIndex >= 5 ? 2 : state.rankIndex >= 2 ? 1 : 0);

function playMusicTone(g, { f, dur, type = 'triangle', vol = 0.14, t0, atk = 0.015, flt = 1600, fltEnd, detune = 0 }) {
  const { ctx, musicBus } = g, end = t0 + Math.max(atk + 0.02, dur);
  const osc = ctx.createOscillator(), bf = ctx.createBiquadFilter(), gain = ctx.createGain();
  osc.type = type; osc.frequency.setValueAtTime(f, t0);
  if (detune) osc.detune.setValueAtTime(detune, t0);
  bf.type = 'lowpass'; bf.frequency.setValueAtTime(flt, t0);
  if (fltEnd) bf.frequency.exponentialRampToValueAtTime(fltEnd, end);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.linearRampToValueAtTime(vol, t0 + atk);
  gain.gain.exponentialRampToValueAtTime(0.0001, end);
  osc.connect(bf); bf.connect(gain); gain.connect(musicBus);
  osc.onended = () => { try { osc.disconnect(); bf.disconnect(); gain.disconnect(); } catch {} };
  osc.start(t0); osc.stop(end + 0.02);
}

function playMusicNoise(g, { pink = false, dur = 0.03, vol = 0.06, t0, fType = 'highpass', f = 6500, q = 1.2 }) {
  const { ctx, musicBus } = g, bufs = getNoiseBuffers(ctx);
  const src = ctx.createBufferSource(), bf = ctx.createBiquadFilter(), gain = ctx.createGain();
  src.buffer = pink ? bufs.pink : bufs.white;
  bf.type = fType; bf.Q.value = q; bf.frequency.setValueAtTime(f, t0);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.linearRampToValueAtTime(vol, t0 + 0.005);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(bf); bf.connect(gain); gain.connect(musicBus);
  src.onended = () => { try { src.disconnect(); bf.disconnect(); gain.disconnect(); } catch {} };
  src.start(t0, Math.random() * 0.6, dur + 0.02);
}

function scheduleStep(g, t0, idx) {
  const tier = getTier(), bar = Math.floor(idx / 8) % 4, beat = idx % 8;
  const chord = TIER_CHORDS[tier][bar], bright = Math.min(state.streak, 5) * 95;
  if (tier === 0) {
    if (beat === 0) {
      chord.forEach((f, i) => playMusicTone(g, { f, dur: 2.6, vol: 0.13, t0: t0 + i * 0.025, atk: 0.04, flt: 950 + bright }));
      playMusicNoise(g, { pink: true, dur: 1.4, vol: 0.035, t0, fType: 'lowpass', f: 850, q: 0.7 });
    }
    if (beat === 0 || beat === 5) {
      playMusicTone(g, { f: chord[beat === 0 ? 3 : 2] * 2, dur: 0.55, type: 'sine', vol: 0.075, t0, atk: 0.012, flt: 2200 + bright });
    }
  } else if (tier === 1) {
    if (beat % 2 === 0) {
      playMusicTone(g, { f: chord[0] * (beat === 6 ? 0.75 : 0.5), dur: 0.34, vol: 0.22, t0, atk: 0.012, flt: 520 });
    }
    playMusicTone(g, { f: chord[INDIE_ARP[beat]] * (beat % 4 === 3 ? 2 : 1), dur: 0.28, vol: 0.13, t0, atk: 0.008, flt: 2200 + bright, fltEnd: 520 });
  } else {
    if (beat === 0) {
      chord.forEach((f, i) => playMusicTone(g, { f, dur: 2.15, type: 'sawtooth', vol: 0.075, t0, atk: 0.32, flt: 880 + bright, detune: i % 2 ? 7 : -7 }));
    }
    if (BELL_STEPS.has(beat)) {
      playMusicTone(g, { f: chord[beat % chord.length] * 2, dur: 0.52, type: 'sine', vol: 0.095, t0, atk: 0.01, flt: 3200 + bright });
    }
  }
  if (state.isDrafting) {
    const accent = beat % 2 === 1;
    playMusicNoise(g, { dur: accent ? 0.032 : 0.02, vol: accent ? 0.095 : 0.05, t0, fType: 'highpass', f: accent ? 6800 : 8200 });
  }
}

function tickScheduler() {
  if (!running || (typeof document !== 'undefined' && document.hidden)) return;
  const g = getAudioGraph();
  if (!g || g.ctx.state !== 'running') return;
  const now = g.ctx.currentTime;
  if (nextTime < now - 0.12) nextTime = now + 0.04;
  const stepDur = 60 / TIER_BPM[getTier()] / 2;
  while (nextTime < now + SCHEDULE_AHEAD) {
    scheduleStep(g, nextTime, step++);
    nextTime += stepDur;
  }
}

export function setMusicContext(rankIndex = 0, isDrafting = false, streak = 0) {
  state.rankIndex = Math.max(0, Number(rankIndex) || 0);
  state.isDrafting = Boolean(isDrafting);
  state.streak = Math.max(0, Number(streak) || 0);
}

export function setMusicActive(active) {
  if (active && !running) {
    const g = getAudioGraph();
    if (!g) return;
    running = true;
    nextTime = g.ctx.currentTime + 0.06;
    timerId = setInterval(tickScheduler, LOOKAHEAD_MS);
    tickScheduler();
  } else if (!active && running) {
    running = false;
    if (timerId !== null) { clearInterval(timerId); timerId = null; }
  }
}

export function isMusicRunning() { return running; }
