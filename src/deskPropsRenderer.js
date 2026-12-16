const INK = '#1e1b2e';
const KB_COLS = ['#38bdf8', '#a855f7', '#ec4899', '#22d3ee', '#4ade80', '#facc15'];
const BIT = { ringlight: 1, espresso: 2, pdf: 4, gpt99: 8, podcast: 16, saas: 32, saas_kit: 32, masterclass: 64, satellite: 128, mech_kb: 256 };
let _lastRef = null, _lastLen = -1, _lastMask = 0;

export function getOwnedMask(owned) {
  if (!owned || !owned.length) return 0;
  if (owned === _lastRef && owned.length === _lastLen) return _lastMask;
  let m = 0;
  for (let i = 0; i < owned.length; i++) m |= BIT[owned[i]] || 0;
  _lastRef = owned; _lastLen = owned.length; _lastMask = m;
  return m;
}

export function drawFloorRinglight(ctx, cx, cy, half, time, mask) {
  if (!(mask & 1)) return;
  const rx = cx - half - 22, ry = cy - 66;
  ctx.strokeStyle = INK; ctx.lineWidth = 2;
  ctx.fillStyle = 'rgba(2,6,23,0.28)';
  ctx.beginPath(); ctx.ellipse(rx, cy + 104, 22, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#334155'; ctx.lineWidth = 3.2; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(rx, cy + 72); ctx.lineTo(rx - 14, cy + 104);
  ctx.moveTo(rx, cy + 72); ctx.lineTo(rx + 14, cy + 104);
  ctx.moveTo(rx, cy + 72); ctx.lineTo(rx, cy + 106);
  ctx.moveTo(rx, cy + 72); ctx.lineTo(rx, ry + 18); ctx.stroke();
  ctx.fillStyle = '#0f172a'; ctx.fillRect(rx - 3, cy + 12, 6, 10);
  ctx.strokeStyle = INK; ctx.lineWidth = 7.5;
  ctx.beginPath(); ctx.arc(rx, ry, 17, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#fef9c3'; ctx.lineWidth = 4.5;
  ctx.beginPath(); ctx.arc(rx, ry, 17, 0, Math.PI * 2); ctx.stroke();
  ctx.globalAlpha = 0.25 + 0.1 * Math.sin(time * 3);
  ctx.strokeStyle = '#fde047'; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.arc(rx, ry, 17, 0, Math.PI * 2); ctx.stroke();
  ctx.globalAlpha = 1;
}

function drawEmitterPuck(ctx, x, y, col) {
  ctx.fillStyle = '#1e293b'; ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.ellipse(x, y, 11, 4, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = col;
  ctx.beginPath(); ctx.ellipse(x, y - 0.8, 7, 2.2, 0, 0, Math.PI * 2); ctx.fill();
}

function drawMicroAo(ctx, x, y, rx, ry) {
  ctx.fillStyle = 'rgba(15, 23, 42, 0.26)';
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
}

export function drawDeskUpgrades(ctx, cx, cy, deskW, time, mask) {
  const half = deskW * 0.5;
  // Masterclass: angled desk easel safely inside left edge
  if (mask & 64) {
    const ex = cx - half + 16, ey = cy - 4;
    drawMicroAo(ctx, ex + 1, ey + 2.5, 14, 3.6);
    ctx.strokeStyle = '#78350f'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(ex - 9, ey + 2); ctx.lineTo(ex - 4, ey - 18); ctx.moveTo(ex + 9, ey + 2); ctx.lineTo(ex + 4, ey - 18); ctx.stroke();
    ctx.fillStyle = '#f59e0b'; ctx.strokeStyle = INK; ctx.lineWidth = 1.7;
    ctx.beginPath(); ctx.roundRect(ex - 15, ey - 25, 30, 22, 4); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fef08a'; ctx.fillRect(ex - 12, ey - 22, 24, 4);
    ctx.fillStyle = '#fff'; ctx.beginPath();
    ctx.moveTo(ex - 4, ey - 17); ctx.lineTo(ex + 6, ey - 12); ctx.lineTo(ex - 4, ey - 7); ctx.closePath(); ctx.fill();
  }
  // Satellite: glowing desk emitter projecting orbital globe clear of monitor & masterclass
  if (mask & 128) {
    const sx = Math.min(cx - 109, cx - half + 54), sy = cy - 10, gy = cy - 72 + Math.sin(time * 2.2) * 3;
    drawEmitterPuck(ctx, sx, sy, '#38bdf8');
    ctx.globalAlpha = 0.16; ctx.fillStyle = '#38bdf8';
    ctx.beginPath(); ctx.moveTo(sx - 6, sy); ctx.lineTo(sx - 15, gy + 12); ctx.lineTo(sx + 15, gy + 12); ctx.lineTo(sx + 6, sy); ctx.closePath(); ctx.fill();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(sx, gy, 11, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(sx, gy, 11, 4, 0.25, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#fbbf24'; ctx.strokeStyle = INK; ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.arc(sx + Math.cos(time * 3) * 15, gy + Math.sin(time * 3) * 5.5, 3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
  // Podcast: boom arm clamped behind left desk, arcing cleanly ABOVE monitor screen
  if (mask & 16) {
    const bx = cx - 104, by = cy - 11;
    ctx.fillStyle = '#1e293b'; ctx.fillRect(bx - 4, by - 4, 8, 7);
    ctx.strokeStyle = '#334155'; ctx.lineWidth = 3; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(bx, by - 3); ctx.lineTo(cx - 76, cy - 66); ctx.lineTo(cx - 34, cy - 50); ctx.stroke();
    ctx.strokeStyle = '#64748b'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(bx + 2, by - 4); ctx.lineTo(cx - 75, cy - 63); ctx.stroke();
    ctx.fillStyle = '#0f172a'; ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.roundRect(cx - 38, cy - 56, 11, 16, 5); ctx.fill(); ctx.stroke();
    ctx.fillStyle = Math.sin(time * 5.5) > -0.15 ? '#ef4444' : '#7f1d1d';
    ctx.beginPath(); ctx.arc(cx - 32.5, cy - 52, 2.2, 0, Math.PI * 2); ctx.fill();
  }
  // Keyboard RGB strip + PDF playbook
  if (mask & 260) {
    const col = KB_COLS[Math.floor(time * 4) % KB_COLS.length];
    ctx.fillStyle = col; ctx.fillRect(cx - 26, cy - 1, 52, 2.5);
  }
  if (mask & 4) {
    drawMicroAo(ctx, cx + 53, cy + 4.8, 15, 3.2);
    ctx.fillStyle = '#fef3c7'; ctx.strokeStyle = INK; ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cx + 38, cy - 5); ctx.lineTo(cx + 62, cy - 5); ctx.lineTo(cx + 66, cy + 5); ctx.lineTo(cx + 40, cy + 5);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#d97706'; ctx.fillRect(cx + 42, cy - 2, 16, 2.5);
  }
  // GPT-99: glowing desk emitter + floating holographic AI orb right of hero
  if (mask & 8) {
    const gx = cx + 62, sy = cy - 10, oy = cy - 56 + Math.sin(time * 3.4) * 4;
    drawEmitterPuck(ctx, gx, sy, '#22d3ee');
    ctx.globalAlpha = 0.16; ctx.fillStyle = '#22d3ee';
    ctx.beginPath(); ctx.moveTo(gx - 6, sy); ctx.lineTo(gx - 14, oy + 10); ctx.lineTo(gx + 14, oy + 10); ctx.lineTo(gx + 6, sy); ctx.closePath(); ctx.fill();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.ellipse(gx, oy, 16, 5.5, time * 1.3, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#0ea5e9'; ctx.strokeStyle = INK; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(gx, oy, 8.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#e0f2fe'; ctx.beginPath(); ctx.arc(gx - 2.5, oy - 2.5, 2.8, 0, Math.PI * 2); ctx.fill();
  }
  // Espresso: far-right tabletop cleanly beside mug
  if (mask & 2) {
    const ex = cx + half - 26, ey = cy - 34;
    drawMicroAo(ctx, ex + 1, cy + 2.5, 18, 4.2);
    ctx.fillStyle = '#e2e8f0'; ctx.strokeStyle = INK; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.roundRect(ex - 15, ey, 30, 36, 4); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#94a3b8'; ctx.fillRect(ex + 5, ey + 2, 8, 32);
    ctx.fillStyle = '#1e293b'; ctx.fillRect(ex - 11, ey + 17, 22, 16);
    ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.arc(ex - 9, ey + 7, 2.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f8fafc'; ctx.strokeStyle = INK; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.arc(ex + 2, ey + 9, 4.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#78350f'; ctx.fillRect(ex - 3, ey + 22, 6, 9);
  }
  // SaaS: sleek upper-right floating glass telemetry wing
  if (mask & 32) {
    const sx = cx + half - 22, ty = cy - 76 + Math.sin(time * 2.5 + 1) * 3;
    ctx.globalAlpha = 0.24; ctx.strokeStyle = '#22d3ee'; ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.moveTo(sx, ty + 30); ctx.lineTo(sx - 6, cy - 10); ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.fillStyle = 'rgba(15,23,42,0.88)'; ctx.strokeStyle = '#22d3ee'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.roundRect(sx - 23, ty, 46, 30, 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(sx - 20, ty + 2, 40, 6);
    const tick = Math.floor(time * 3);
    for (let i = 0; i < 4; i++) {
      const bh = 6 + ((i * 5 + tick) % 14);
      ctx.fillStyle = i === 3 ? '#4ade80' : '#38bdf8';
      ctx.fillRect(sx - 17 + i * 9.5, ty + 26 - bh, 6.5, bh);
    }
  }
}
