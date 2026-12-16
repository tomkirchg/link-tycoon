const PREFS_KEY = 'synergy_audio_prefs';
const MUSIC_LEVEL = 0.11;
let graph = null, gestureUnlocked = false, listenersAttached = false;
let suspendTimer = null, cachedCtx = null, noiseCache = null, detachGesture = null;
const stateListeners = new Set();

const prefs = (() => {
  try {
    const raw = typeof localStorage === 'undefined' ? {} : JSON.parse(localStorage.getItem(PREFS_KEY) || '{}');
    return { sfxMuted: Boolean(raw.sfxMuted), musicMuted: Boolean(raw.musicMuted) };
  } catch { return { sfxMuted: false, musicMuted: false }; }
})();
const savePrefs = () => { try { if (typeof localStorage !== 'undefined') localStorage.setItem(PREFS_KEY, JSON.stringify(prefs)); } catch {} };
const isHidden = () => typeof document !== 'undefined' && Boolean(document.hidden);

function rampGain(param, ctx, target, sec) {
  const now = ctx.currentTime, cur = Math.max(0.0001, Number.isFinite(param.value) ? param.value : 0.0001);
  param.cancelScheduledValues(now); param.setValueAtTime(cur, now);
  param.exponentialRampToValueAtTime(Math.max(0.0001, target), now + Math.max(0.005, sec));
}

const canMusicPlay = () => Boolean(graph && gestureUnlocked && !prefs.sfxMuted && !prefs.musicMuted && !isHidden() && graph.ctx.state === 'running');
export const getAudioGraph = () => graph;
export const isMuted = () => prefs.sfxMuted;
export const isMusicMuted = () => prefs.sfxMuted || prefs.musicMuted;

function notifyState() {
  const active = canMusicPlay();
  for (const fn of stateListeners) { try { fn(active); } catch {} }
}
export function onAudioStateChange(fn) {
  if (typeof fn !== 'function') return () => {};
  stateListeners.add(fn);
  return () => stateListeners.delete(fn);
}

function safeResume(g, onReady) {
  const done = () => { if (detachGesture && g.ctx.state === 'running') detachGesture(); onReady(); };
  if (g.ctx.state === 'suspended') {
    try { const p = g.ctx.resume(); if (p?.then) p.then(done).catch(() => {}); else done(); } catch {}
  } else if (g.ctx.state === 'running') done();
}
function resumeAndFadeIn(g, fadeSec = 0.05) {
  safeResume(g, () => {
    if (!graph || graph !== g || prefs.sfxMuted || isHidden()) return;
    rampGain(g.masterGain.gain, g.ctx, 1.0, fadeSec);
    if (!prefs.musicMuted) rampGain(g.musicBus.gain, g.ctx, MUSIC_LEVEL, Math.min(0.04, fadeSec));
    notifyState();
  });
}

function buildGraph() {
  if (graph) return graph;
  try {
    const AudioCtx = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
    if (!AudioCtx) return null;
    const ctx = new AudioCtx(), compressor = ctx.createDynamicsCompressor();
    compressor.threshold.value = -14; compressor.knee.value = 18; compressor.ratio.value = 6;
    compressor.attack.value = 0.004; compressor.release.value = 0.14;
    const masterGain = ctx.createGain(), sfxBus = ctx.createGain(), musicBus = ctx.createGain();
    masterGain.gain.value = (prefs.sfxMuted || isHidden()) ? 0.0001 : 1.0;
    sfxBus.gain.value = 1.0; musicBus.gain.value = prefs.musicMuted ? 0.0001 : MUSIC_LEVEL;
    sfxBus.connect(masterGain); musicBus.connect(masterGain);
    masterGain.connect(compressor); compressor.connect(ctx.destination);
    ctx.onstatechange = notifyState;
    return (graph = { ctx, sfxBus, musicBus, masterGain, compressor });
  } catch { return null; }
}

export function getNoiseBuffers(ctx) {
  if (noiseCache && cachedCtx === ctx) return noiseCache;
  const len = Math.floor(ctx.sampleRate * 1.5);
  const white = ctx.createBuffer(1, len, ctx.sampleRate), pink = ctx.createBuffer(1, len, ctx.sampleRate);
  const w = white.getChannelData(0), p = pink.getChannelData(0);
  let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
  for (let i = 0; i < len; i++) {
    const r = Math.random() * 2 - 1; w[i] = r;
    b0 = 0.99886 * b0 + r * 0.0555179; b1 = 0.99332 * b1 + r * 0.0750759; b2 = 0.96900 * b2 + r * 0.1538520;
    b3 = 0.86650 * b3 + r * 0.3104856; b4 = 0.55000 * b4 + r * 0.5329522; b5 = -0.7616 * b5 - r * 0.0168980;
    p[i] = Math.max(-1, Math.min(1, (b0 + b1 + b2 + b3 + b4 + b5 + b6 + r * 0.5362) * 0.11)); b6 = r * 0.115926;
  }
  cachedCtx = ctx; return (noiseCache = { white, pink });
}

export function duckMusic(dbDrop = 6, holdSec = 0.7) {
  if (!graph || prefs.sfxMuted || prefs.musicMuted || isHidden() || graph.ctx.state !== 'running') return;
  const param = graph.musicBus.gain, now = graph.ctx.currentTime;
  const cur = Math.max(0.0001, Number.isFinite(param.value) ? param.value : MUSIC_LEVEL);
  const dip = Math.min(cur, Math.max(0.0001, MUSIC_LEVEL * Math.pow(10, -Math.abs(Number(dbDrop) || 6) / 20)));
  const hold = Math.max(0.05, Number(holdSec) || 0.7);
  param.cancelScheduledValues(now); param.setValueAtTime(cur, now);
  param.exponentialRampToValueAtTime(dip, now + 0.035);
  param.setValueAtTime(dip, now + 0.035 + hold);
  param.exponentialRampToValueAtTime(MUSIC_LEVEL, now + 0.035 + hold + 0.45);
}

export function unlockAudio(fromGesture = false) {
  if (fromGesture) gestureUnlocked = true;
  initAudioLifecycle();
  const g = buildGraph();
  if (!g) return null;
  if (!prefs.sfxMuted && !isHidden()) safeResume(g, notifyState); else notifyState();
  return g;
}

export function toggleMute() {
  prefs.sfxMuted = !prefs.sfxMuted; savePrefs();
  if (prefs.sfxMuted) { if (graph) rampGain(graph.masterGain.gain, graph.ctx, 0.0001, 0.02); notifyState(); }
  else { const g = unlockAudio(true); if (g && !isHidden()) resumeAndFadeIn(g, 0.03); }
  return prefs.sfxMuted;
}
export function toggleMusic() {
  if (prefs.sfxMuted || prefs.musicMuted) { prefs.musicMuted = false; prefs.sfxMuted = false; }
  else prefs.musicMuted = true;
  savePrefs();
  const g = unlockAudio(true);
  if (g) {
    if (!prefs.musicMuted && !isHidden()) resumeAndFadeIn(g, 0.03);
    else { rampGain(g.musicBus.gain, g.ctx, 0.0001, 0.04); notifyState(); }
  }
  return isMusicMuted();
}

export function initAudioLifecycle() {
  if (listenersAttached || typeof window === 'undefined') return;
  listenersAttached = true;
  const onGesture = () => unlockAudio(true);
  detachGesture = () => { window.removeEventListener('pointerdown', onGesture, true); window.removeEventListener('keydown', onGesture, true); detachGesture = null; };
  window.addEventListener('pointerdown', onGesture, { passive: true, capture: true });
  window.addEventListener('keydown', onGesture, { passive: true, capture: true });
  if (typeof document === 'undefined') return;
  document.addEventListener('visibilitychange', () => {
    if (!graph) return;
    if (suspendTimer) { clearTimeout(suspendTimer); suspendTimer = null; }
    if (document.hidden) {
      rampGain(graph.masterGain.gain, graph.ctx, 0.0001, 0.035); notifyState();
      suspendTimer = setTimeout(() => { if (isHidden() && graph?.ctx.state === 'running') { try { graph.ctx.suspend().catch(() => {}); } catch {} } }, 45);
    } else if (!prefs.sfxMuted) resumeAndFadeIn(graph, 0.05);
  });
}
