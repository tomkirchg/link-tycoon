const MAX_ITEMS = 80;
const MAX_FLOATS = 12;
const MAX_BUBBLES = 28;
const SPRITE_SIZE = 36;
const spriteCache = new Map();

function getEmojiSprite(symbol) {
  let c = spriteCache.get(symbol);
  if (c) return c;
  c = document.createElement('canvas');
  c.width = SPRITE_SIZE;
  c.height = SPRITE_SIZE;
  const g = c.getContext('2d');
  g.font = '24px sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(symbol, SPRITE_SIZE / 2, SPRITE_SIZE / 2 + 1);
  spriteCache.set(symbol, c);
  return c;
}

function swapRemove(arr, idx) {
  const last = arr.length - 1;
  if (idx !== last) arr[idx] = arr[last];
  arr.pop();
}

export function createParticleSystem() {
  return { items: [], floats: [], bubbles: [], shake: 0, flash: 0, steamTimer: 0 };
}

export function spawnBurst(sys, x, y, symbols = ['👍', '🔥', '💡'], count = 8) {
  const allowed = Math.min(count, 18);
  for (let i = 0; i < allowed; i++) {
    if (sys.items.length >= MAX_ITEMS) swapRemove(sys.items, 0);
    const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.8;
    const speed = 70 + Math.random() * 130;
    const life = 0.75 + Math.random() * 0.45;
    sys.items.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 25,
      alpha: 1, life, maxLife: life,
      size: 18 + Math.random() * 8,
      sprite: getEmojiSprite(symbols[i % symbols.length]),
    });
  }
}

export function spawnFloatText(sys, x, y, text, color = '#16a34a') {
  if (sys.floats.length >= MAX_FLOATS) sys.floats.shift();
  sys.floats.push({ x, y, vy: -46, text, color, alpha: 1, life: 1.05 });
}

export function spawnDevBubble(sys, x, y, tx, ty, label, color = '#2563eb') {
  if (sys.bubbles.length >= MAX_BUBBLES) sys.bubbles.shift();
  sys.bubbles.push({
    sx: x, sy: y, tx, ty, x, y,
    label, color, t: 0, dur: 0.72,
    arc: -36 - Math.random() * 24,
  });
}

export function triggerShake(sys, intensity = 6, flash = 0.2) {
  sys.shake = Math.max(sys.shake, intensity);
  sys.flash = Math.max(sys.flash, flash);
}

export function spawnSteam(sys, x, y) {
  if (sys.items.length >= MAX_ITEMS - 18) return;
  sys.items.push({
    x: x + (Math.random() - 0.5) * 7, y,
    vx: (Math.random() - 0.5) * 9, vy: -22 - Math.random() * 10,
    alpha: 0.4, life: 1.0, maxLife: 1.0, size: 5, sprite: null,
  });
}

export function updateParticles(sys, dt) {
  for (let i = sys.items.length - 1; i >= 0; i--) {
    const p = sys.items[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (p.sprite) p.vy += 190 * dt;
    p.life -= dt;
    if (p.life <= 0) { swapRemove(sys.items, i); continue; }
    p.alpha = p.life / p.maxLife;
  }
  for (let i = sys.floats.length - 1; i >= 0; i--) {
    const f = sys.floats[i];
    f.y += f.vy * dt;
    f.life -= dt;
    if (f.life <= 0) { swapRemove(sys.floats, i); continue; }
    f.alpha = Math.min(1, f.life);
  }
  for (let i = sys.bubbles.length - 1; i >= 0; i--) {
    const b = sys.bubbles[i];
    b.t += dt / b.dur;
    if (b.t >= 1) { swapRemove(sys.bubbles, i); continue; }
    const e = 1 - Math.pow(1 - b.t, 2);
    b.x = b.sx + (b.tx - b.sx) * e;
    b.y = b.sy + (b.ty - b.sy) * e + Math.sin(b.t * Math.PI) * b.arc;
  }
  sys.shake = Math.max(0, sys.shake - 24 * dt);
  sys.flash = Math.max(0, sys.flash - 1.6 * dt);
}

export function drawParticles(ctx, sys) {
  if (!sys.items.length && !sys.floats.length && !sys.bubbles.length) return;
  ctx.save();
  ctx.fillStyle = '#cbd5e1';
  for (let i = 0; i < sys.items.length; i++) {
    const p = sys.items[i];
    ctx.globalAlpha = p.alpha;
    if (p.sprite) {
      const half = p.size * 0.5;
      ctx.drawImage(p.sprite, (p.x - half) | 0, (p.y - half) | 0, p.size, p.size);
    } else {
      ctx.beginPath();
      ctx.arc(p.x | 0, p.y | 0, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (sys.bubbles.length) {
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let i = 0; i < sys.bubbles.length; i++) {
      const b = sys.bubbles[i];
      ctx.globalAlpha = b.t > 0.8 ? (1 - b.t) * 5 : 0.95;
      ctx.fillStyle = b.color;
      ctx.beginPath();
      ctx.roundRect((b.x - 24) | 0, (b.y - 11) | 0, 48, 22, 11);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.fillText(b.label, b.x | 0, (b.y + 1) | 0);
    }
  }
  if (sys.floats.length) {
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    for (let i = 0; i < sys.floats.length; i++) {
      const f = sys.floats[i];
      ctx.globalAlpha = f.alpha;
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x | 0, f.y | 0);
    }
  }
  ctx.restore();
}
