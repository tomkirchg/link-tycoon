import { getOwnedMask } from './deskPropsRenderer.js';

const RAY_THEMES = [
  { ox: 0.78, oy: 0.18, dx: -0.34, rgb: '186,210,235', a: 0.16, mote: '#e2e8f0' },
  { ox: 0.88, oy: 0.24, dx: -0.38, rgb: '224,242,254', a: 0.14, mote: '#f1f5f9' },
  { ox: 0.66, oy: 0.22, dx: -0.28, rgb: '254,240,138', a: 0.20, mote: '#fef3c7' },
  { ox: 0.82, oy: 0.20, dx: -0.32, rgb: '129,140,248', a: 0.16, mote: '#a5f3fc' },
  { ox: 0.51, oy: 0.22, dx: 0.08,  rgb: '253,186,116', a: 0.20, mote: '#fde047' },
  { ox: 0.66, oy: 0.27, dx: -0.22, rgb: '56,189,248',  a: 0.16, mote: '#bae6fd' },
  { ox: 0.50, oy: 0.24, dx: 0.00,  rgb: '253,224,71',  a: 0.20, mote: '#fef08a' },
  { ox: 0.58, oy: 0.28, dx: -0.10, rgb: '56,189,248',  a: 0.18, mote: '#7dd3fc' },
];
const MOTES = Array.from({ length: 20 }, (_, i) => ({
  u: ((i * 0.173) % 0.84) + 0.08, v: ((i * 0.291) % 0.64) + 0.10,
  sp: 0.008 + (i % 5) * 0.003, ph: i * 1.37, r: 1.4 + (i % 3) * 0.85,
}));
const _rayCache = { w: 0, h: 0, rankId: -1, canvas: null };
const _vigCache = { w: 0, h: 0, base: null, tired: null, red: null, gold: null, blue: null };
const _glowCache = new Map();
let _aoSprite = null;

function makeRadialSprite(size, stops) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  const g = c.getContext('2d'), h = size * 0.5, grad = g.createRadialGradient(h, h, 1, h, h, h - 1);
  for (let i = 0; i < stops.length; i++) grad.addColorStop(stops[i][0], stops[i][1]);
  g.fillStyle = grad; g.fillRect(0, 0, size, size);
  return c;
}

function getAoSprite() {
  return _aoSprite || (_aoSprite = makeRadialSprite(128, [
    [0, 'rgba(2,6,23,0.92)'], [0.48, 'rgba(2,6,23,0.45)'], [0.8, 'rgba(2,6,23,0.12)'], [1, 'rgba(2,6,23,0)'],
  ]));
}

function getGlowSprite(key, rgb) {
  let c = _glowCache.get(key);
  if (!c) { c = makeRadialSprite(128, [[0, `rgba(${rgb},0.9)`], [0.45, `rgba(${rgb},0.35)`], [1, `rgba(${rgb},0)`]]); _glowCache.set(key, c); }
  return c;
}

function getRayLayer(w, h, rankId) {
  if (_rayCache.w === w && _rayCache.h === h && _rayCache.rankId === rankId && _rayCache.canvas) return _rayCache.canvas;
  const c = _rayCache.canvas || document.createElement('canvas');
  c.width = Math.max(1, Math.floor(w)); c.height = Math.max(1, Math.floor(h));
  const g = c.getContext('2d'), th = RAY_THEMES[rankId] || RAY_THEMES[0];
  g.clearRect(0, 0, c.width, c.height);
  for (let i = 0; i < 3; i++) {
    const ox = w * (th.ox + (i - 1) * 0.095), oy = h * th.oy, spread = w * (0.075 + i * 0.02), bx = ox + w * th.dx, by = h * 0.92;
    const grad = g.createLinearGradient(ox, oy, bx, by), a = th.a * (i === 1 ? 1 : 0.62);
    grad.addColorStop(0, `rgba(${th.rgb},0)`); grad.addColorStop(0.14, `rgba(${th.rgb},${a})`);
    grad.addColorStop(0.68, `rgba(${th.rgb},${a * 0.28})`); grad.addColorStop(1, `rgba(${th.rgb},0)`);
    g.fillStyle = grad; g.beginPath();
    g.moveTo(ox - spread * 0.42, oy); g.lineTo(ox + spread * 0.42, oy);
    g.lineTo(bx + spread * 1.35, by); g.lineTo(bx - spread * 0.95, by); g.closePath(); g.fill();
  }
  _rayCache.w = w; _rayCache.h = h; _rayCache.rankId = rankId; _rayCache.canvas = c;
  return c;
}

function makeVigCanvas(w, h, innerR, edgeCol) {
  const c = document.createElement('canvas'); c.width = Math.max(1, Math.floor(w)); c.height = Math.max(1, Math.floor(h));
  const g = c.getContext('2d'), cx = w * 0.5, cy = h * 0.5, maxR = Math.hypot(cx, cy);
  const grad = g.createRadialGradient(cx, cy, maxR * innerR, cx, cy, maxR);
  grad.addColorStop(0, 'rgba(0,0,0,0)'); grad.addColorStop(1, edgeCol);
  g.fillStyle = grad; g.fillRect(0, 0, w, h);
  return c;
}

function ensureVigCache(w, h) {
  if (_vigCache.w === w && _vigCache.h === h && _vigCache.base) return;
  _vigCache.w = w; _vigCache.h = h;
  _vigCache.base = makeVigCanvas(w, h, 0.46, 'rgba(2,6,23,0.34)');
  _vigCache.tired = makeVigCanvas(w, h, 0.42, 'rgba(15,23,42,0.56)');
  _vigCache.red = makeVigCanvas(w, h, 0.58, 'rgba(220,38,38,0.45)');
  _vigCache.gold = makeVigCanvas(w, h, 0.58, 'rgba(250,204,21,0.38)');
  _vigCache.blue = makeVigCanvas(w, h, 0.58, 'rgba(56,189,248,0.32)');
}

export function drawAtmosphericLighting(ctx, view, state, rank, time) {
  const { w, h } = view, rId = rank?.id || 0, th = RAY_THEMES[rId] || RAY_THEMES[0];
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  ctx.globalAlpha = 0.88 + 0.12 * Math.sin(time * 0.7);
  ctx.drawImage(getRayLayer(w, h, rId), Math.sin(time * 0.45) * 10, 0);
  ctx.fillStyle = th.mote;
  for (let i = 0; i < MOTES.length; i++) {
    const m = MOTES[i];
    const x = ((m.u + Math.sin(time * 0.55 + m.ph) * 0.025 + time * m.sp * 0.4) % 1) * w;
    const y = (((m.v - time * m.sp) % 0.78) + 0.78) % 0.78 * h;
    ctx.globalAlpha = 0.16 + 0.26 * Math.abs(Math.sin(time * 1.4 + m.ph));
    ctx.beginPath(); ctx.arc(x, y, m.r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function drawAo(ctx, ao, x, y, rx, ry, alpha) {
  ctx.save(); ctx.translate(x, y); ctx.scale(1, ry / rx);
  ctx.globalAlpha = alpha; ctx.drawImage(ao, -rx, -rx, rx * 2, rx * 2); ctx.restore();
}

export function drawDeskContactShadows(ctx, cx, cy, deskW) {
  const ao = getAoSprite();
  drawAo(ctx, ao, cx, cy + 104, deskW * 0.60, 22, 0.54);
  drawAo(ctx, ao, cx, cy + 92, 62, 15, 0.36);
  drawAo(ctx, ao, cx - deskW * 0.42, cy + 106, 36, 11, 0.48);
  drawAo(ctx, ao, cx + deskW * 0.42, cy + 106, 36, 11, 0.48);
}

export function drawDeskDynamicGlow(ctx, cx, cy, state, rank, time) {
  const mask = getOwnedMask(state.ownedUpgrades);
  const typing = state.typingTimer > 0, intense = Boolean(state.activeDraft) || Boolean(state.viralWave);
  const pulse = (intense ? 0.24 : typing ? 0.16 : 0.09) + Math.sin(time * (intense ? 9 : 3.2)) * 0.03;
  const monKey = state.viralWave ? 'gold' : intense ? 'cyan' : 'blue';
  const monRgb = state.viralWave ? '251,191,36' : intense ? '56,189,248' : '99,179,237';
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  ctx.globalAlpha = pulse;
  ctx.drawImage(getGlowSprite(monKey, monRgb), cx - 155, cy - 120, 220, 175);
  if (mask & 1) {
    ctx.globalAlpha = 0.22 + Math.sin(time * 2.4) * 0.03;
    ctx.drawImage(getGlowSprite('warm', '254,240,138'), cx - 280, cy - 170, 290, 240);
  }
  ctx.restore();
}

export function drawCinematicVignette(ctx, view, state, time) {
  ensureVigCache(view.w, view.h);
  const shadowban = typeof state.credibility === 'number' && state.credibility < 25;
  const tired = (state.energy ?? 100) < 20, hotStreak = (state.algoStreak || 0) >= 3 || Boolean(state.viralWave);
  ctx.save();
  ctx.drawImage(tired ? _vigCache.tired : _vigCache.base, 0, 0);
  if (shadowban || hotStreak || tired) {
    ctx.globalAlpha = 0.55 + 0.35 * Math.sin(time * (shadowban ? 5.5 : 3.2));
    ctx.drawImage(shadowban ? _vigCache.red : hotStreak ? _vigCache.gold : _vigCache.blue, 0, 0);
  }
  ctx.restore();
}
