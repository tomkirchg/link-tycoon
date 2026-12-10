export function createParticleSystem() {
  return {
    items: [],
    floats: [],
    shake: 0,
    flash: 0,
    steamTimer: 0,
  };
}

export function spawnBurst(sys, x, y, symbols = ['👍', '🔥', '💡'], count = 10) {
  for (let i = 0; i < count; i++) {
    const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.8;
    const speed = 70 + Math.random() * 140;
    sys.items.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 30,
      alpha: 1,
      life: 0.9 + Math.random() * 0.6,
      maxLife: 1.5,
      size: 16 + Math.random() * 8,
      symbol: symbols[i % symbols.length],
    });
  }
}

export function spawnFloatText(sys, x, y, text, color = '#16a34a') {
  sys.floats.push({ x, y, vy: -48, text, color, alpha: 1, life: 1.1 });
}

export function triggerShake(sys, intensity = 6, flash = 0.25) {
  sys.shake = Math.max(sys.shake, intensity);
  sys.flash = Math.max(sys.flash, flash);
}

export function spawnSteam(sys, x, y) {
  sys.items.push({
    x: x + (Math.random() - 0.5) * 8,
    y,
    vx: (Math.random() - 0.5) * 10,
    vy: -22 - Math.random() * 12,
    alpha: 0.45,
    life: 1.2,
    maxLife: 1.2,
    size: 6,
    symbol: null,
  });
}

export function updateParticles(sys, dt) {
  for (let i = sys.items.length - 1; i >= 0; i--) {
    const p = sys.items[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (p.symbol) p.vy += 180 * dt;
    p.life -= dt;
    p.alpha = Math.max(0, p.life / p.maxLife);
    if (p.life <= 0) sys.items.splice(i, 1);
  }
  for (let i = sys.floats.length - 1; i >= 0; i--) {
    const f = sys.floats[i];
    f.y += f.vy * dt;
    f.life -= dt;
    f.alpha = Math.max(0, f.life);
    if (f.life <= 0) sys.floats.splice(i, 1);
  }
  sys.shake = Math.max(0, sys.shake - 22 * dt);
  sys.flash = Math.max(0, sys.flash - 1.5 * dt);
}

export function drawParticles(ctx, sys) {
  ctx.save();
  for (const p of sys.items) {
    ctx.globalAlpha = p.alpha;
    if (p.symbol) {
      ctx.font = `${p.size}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText(p.symbol, p.x, p.y);
    } else {
      ctx.fillStyle = '#cbd5e1';
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  for (const f of sys.floats) {
    ctx.globalAlpha = Math.min(1, f.alpha);
    ctx.font = 'bold 16px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, f.y);
  }
  ctx.restore();
}
