const MAX_ITEMS = 90, MAX_FLOATS = 16, MAX_BUBBLES = 32, MAX_RINGS = 12;
const spriteCache = new Map();
const makePool = (n, fn) => { const a = new Array(n); for (let i = 0; i < n; i++) a[i] = fn(); return a; };
const swapPool = (pool, c, i) => { const l = c - 1; if (i !== l) { const t = pool[i]; pool[i] = pool[l]; pool[l] = t; } return l; };
const easeOutBack = (t) => 1 + 2.70158 * Math.pow(t - 1, 3) + 1.70158 * Math.pow(t - 1, 2);

function getEmojiSprite(sym) {
  let c = spriteCache.get(sym);
  if (c) return c;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  c = document.createElement('canvas'); c.width = c.height = 36 * dpr;
  const g = c.getContext('2d');
  g.scale(dpr, dpr); g.font = '24px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(sym, 18, 19); spriteCache.set(sym, c); return c;
}
export function createParticleSystem() {
  return {
    items: makePool(MAX_ITEMS, () => ({ x: 0, y: 0, vx: 0, vy: 0, alpha: 0, life: 0, maxLife: 1, size: 12, kind: 0, spin: 0, sprite: null })),
    floats: makePool(MAX_FLOATS, () => ({ x: 0, y: 0, vy: -48, text: '', color: '#fff', alpha: 0, life: 0, maxLife: 1.1 })),
    bubbles: makePool(MAX_BUBBLES, () => ({ sx: 0, sy: 0, tx: 0, ty: 0, x: 0, y: 0, x1: 0, y1: 0, x2: 0, y2: 0, label: '', color: '#2563eb', t: 0, dur: 0.72, arc: -40 })),
    rings: makePool(MAX_RINGS, () => ({ x: 0, y: 0, r: 6, maxR: 60, life: 0, maxLife: 0.45, color: '#fbbf24' })),
    ic: 0, fc: 0, bc: 0, rc: 0, iCur: 0, fCur: 0, bCur: 0, rCur: 0, shake: 0, flash: 0, steamTimer: 0,
  };
}
function allocSlot(pool, countKey, curKey, max, sys) {
  if (sys[countKey] < max) return pool[sys[countKey]++];
  const idx = sys[curKey]; sys[curKey] = (idx + 1) % max; return pool[idx];
}
export function spawnShockwave(sys, x, y, color = '#fbbf24', maxR = 64) {
  const r = allocSlot(sys.rings, 'rc', 'rCur', MAX_RINGS, sys);
  r.x = x; r.y = y; r.r = 8; r.maxR = maxR; r.life = r.maxLife = 0.42; r.color = color;
}
export function spawnBurst(sys, x, y, symbols = ['👍', '🔥', '💡'], count = 8) {
  const allowed = Math.min(count, 20);
  for (let i = 0; i < allowed; i++) {
    const p = allocSlot(sys.items, 'ic', 'iCur', MAX_ITEMS, sys);
    const a = -Math.PI * 0.5 + (Math.random() - 0.5) * 2.1, sp = 75 + Math.random() * 145, sym = symbols[i % symbols.length];
    p.x = x; p.y = y; p.vx = Math.cos(a) * sp; p.vy = Math.sin(a) * sp - 28;
    p.alpha = 1; p.life = p.maxLife = 0.7 + Math.random() * 0.45; p.spin = Math.random() * 6.28;
    if (sym === '💶' || sym === '🪙') { p.kind = 2; p.size = 7 + Math.random() * 3; p.sprite = null; }
    else if (sym === '✨' || sym === '⚡') { p.kind = i % 2 === 0 ? 3 : 4; p.size = 8 + Math.random() * 4; p.sprite = null; }
    else { p.kind = 1; p.size = 18 + Math.random() * 8; p.sprite = getEmojiSprite(sym); }
  }
  if (count >= 10) spawnShockwave(sys, x, y, symbols.includes('👑') ? '#fbbf24' : '#38bdf8', 78);
}

export function spawnFloatText(sys, x, y, text, color = '#22c55e') {
  const f = allocSlot(sys.floats, 'fc', 'fCur', MAX_FLOATS, sys);
  f.x = x; f.y = y; f.vy = -50; f.text = text; f.color = color; f.alpha = 1; f.life = f.maxLife = 1.1;
}
export function spawnDevBubble(sys, x, y, tx, ty, label, color = '#2563eb') {
  const b = allocSlot(sys.bubbles, 'bc', 'bCur', MAX_BUBBLES, sys);
  b.sx = b.x = b.x1 = b.x2 = x; b.sy = b.y = b.y1 = b.y2 = y; b.tx = tx; b.ty = ty;
  b.label = label; b.color = color; b.t = 0; b.dur = 0.72; b.arc = -38 - Math.random() * 24;
}
export function triggerShake(sys, intensity = 6, flash = 0.2) { sys.shake = Math.max(sys.shake, intensity); sys.flash = Math.max(sys.flash, flash); }
export function spawnSteam(sys, x, y) {
  if (sys.ic >= MAX_ITEMS - 14) return;
  const p = sys.items[sys.ic++];
  p.x = x + (Math.random() - 0.5) * 6; p.y = y; p.vx = (Math.random() - 0.5) * 6; p.vy = -22 - Math.random() * 8;
  p.alpha = 0.85; p.life = p.maxLife = 1.35; p.size = 12; p.kind = 0; p.spin = Math.random() * 6.28; p.sprite = null;
}

export function updateParticles(sys, dt) {
  for (let i = sys.ic - 1; i >= 0; i--) {
    const p = sys.items[i];
    p.x += (p.vx + (p.kind === 0 ? Math.sin(p.life * 5.2 + p.spin) * 11 : 0)) * dt; p.y += p.vy * dt;
    p.spin += dt * (p.kind === 0 ? 3.5 : 9); p.life -= dt;
    if (p.kind > 0) p.vy += 200 * dt; else p.size += dt * 9;
    if (p.life <= 0) { sys.ic = swapPool(sys.items, sys.ic, i); continue; }
    const ratio = p.life / p.maxLife;
    p.alpha = p.kind === 0 ? Math.sin(ratio * Math.PI) * 0.92 : ratio;
  }
  for (let i = sys.fc - 1; i >= 0; i--) {
    const f = sys.floats[i]; f.y += f.vy * dt; f.life -= dt;
    if (f.life <= 0) { sys.fc = swapPool(sys.floats, sys.fc, i); continue; }
    f.alpha = Math.min(1, f.life * 1.45);
  }
  for (let i = sys.bc - 1; i >= 0; i--) {
    const b = sys.bubbles[i]; b.t += dt / b.dur;
    if (b.t >= 1) { sys.bc = swapPool(sys.bubbles, sys.bc, i); continue; }
    b.x2 = b.x1; b.y2 = b.y1; b.x1 = b.x; b.y1 = b.y;
    const e = 1 - (1 - b.t) * (1 - b.t);
    b.x = b.sx + (b.tx - b.sx) * e; b.y = b.sy + (b.ty - b.sy) * e + Math.sin(b.t * Math.PI) * b.arc;
  }
  for (let i = sys.rc - 1; i >= 0; i--) {
    const r = sys.rings[i]; r.life -= dt;
    if (r.life <= 0) { sys.rc = swapPool(sys.rings, sys.rc, i); continue; }
    r.r = 8 + (1 - r.life / r.maxLife) * r.maxR;
  }
  sys.shake = Math.max(0, sys.shake - 24 * dt); sys.flash = Math.max(0, sys.flash - 1.6 * dt);
}

function drawSteamWisp(ctx, p, overdose) {
  const h = p.size * 1.15, sway = Math.sin(p.spin) * 5.5;
  ctx.lineCap = 'round';
  ctx.globalAlpha = p.alpha * 0.42; ctx.strokeStyle = overdose ? '#92400e' : '#334155'; ctx.lineWidth = 4.2;
  ctx.beginPath(); ctx.moveTo(p.x + 1.5, p.y + h * 0.5); ctx.bezierCurveTo(p.x - sway + 1.5, p.y + h * 0.15, p.x + sway + 1.5, p.y - h * 0.2, p.x - sway * 0.4 + 1.5, p.y - h * 0.55); ctx.stroke();
  ctx.globalAlpha = p.alpha * 0.92; ctx.strokeStyle = overdose ? '#fde047' : '#fffbeb'; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.moveTo(p.x, p.y + h * 0.5); ctx.bezierCurveTo(p.x - sway, p.y + h * 0.15, p.x + sway, p.y - h * 0.2, p.x - sway * 0.4, p.y - h * 0.55); ctx.stroke();
}

export function drawParticles(ctx, sys, state = null) {
  if (!sys.ic && !sys.fc && !sys.bc && !sys.rc) return;
  const overdose = Boolean(state?.caffeineOverdose);
  ctx.save();
  for (let i = 0; i < sys.rc; i++) {
    const r = sys.rings[i], a = r.life / r.maxLife;
    ctx.globalAlpha = a * 0.85; ctx.strokeStyle = r.color; ctx.lineWidth = 3 * a + 1;
    ctx.beginPath(); ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2); ctx.stroke();
  }
  for (let i = 0; i < sys.ic; i++) {
    const p = sys.items[i];
    if (p.kind === 0) { drawSteamWisp(ctx, p, overdose); continue; }
    ctx.globalAlpha = p.alpha;
    if (p.kind === 1 && p.sprite) ctx.drawImage(p.sprite, p.x - p.size * 0.5, p.y - p.size * 0.5, p.size, p.size);
    else if (p.kind === 2) {
      ctx.fillStyle = '#fbbf24'; ctx.strokeStyle = '#92400e'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.ellipse(p.x, p.y, Math.max(2, Math.abs(Math.cos(p.spin)) * p.size), p.size, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (p.kind === 3) {
      const s = p.size; ctx.fillStyle = '#fef08a'; ctx.beginPath();
      ctx.moveTo(p.x, p.y - s); ctx.lineTo(p.x + s * 0.3, p.y - s * 0.3); ctx.lineTo(p.x + s, p.y); ctx.lineTo(p.x + s * 0.3, p.y + s * 0.3);
      ctx.lineTo(p.x, p.y + s); ctx.lineTo(p.x - s * 0.3, p.y + s * 0.3); ctx.lineTo(p.x - s, p.y); ctx.lineTo(p.x - s * 0.3, p.y - s * 0.3); ctx.closePath(); ctx.fill();
    } else { ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * 0.05, p.y - p.vy * 0.05); ctx.stroke(); }
  }
  if (sys.bc) {
    ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineCap = 'round';
    for (let i = 0; i < sys.bc; i++) {
      const b = sys.bubbles[i], a = b.t > 0.8 ? (1 - b.t) * 5 : 0.96;
      ctx.globalAlpha = a * 0.32; ctx.strokeStyle = b.color; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(b.x2, b.y2); ctx.lineTo(b.x1, b.y1); ctx.lineTo(b.x, b.y); ctx.stroke();
      ctx.globalAlpha = a; ctx.fillStyle = b.color; ctx.beginPath(); ctx.roundRect(b.x - 25, b.y - 11, 50, 22, 11); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.fillText(b.label, b.x, b.y + 0.5);
    }
  }
  if (sys.fc) {
    ctx.font = '800 15px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    for (let i = 0; i < sys.fc; i++) {
      const f = sys.floats[i], age = f.maxLife - f.life, sc = age < 0.24 ? easeOutBack(age / 0.24) : 1;
      ctx.save(); ctx.translate(f.x, f.y); ctx.scale(sc, sc); ctx.globalAlpha = f.alpha;
      ctx.strokeStyle = '#020617'; ctx.lineWidth = 4; ctx.strokeText(f.text, 0, 0); ctx.fillStyle = f.color; ctx.fillText(f.text, 0, 0); ctx.restore();
    }
  }
  ctx.restore();
}
