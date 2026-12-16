const INK = '#1e1b2e', SKIN = '#fed7aa', SKIN_SH = '#eab676';
const HAIR = { intern: '#451a03', factchecker: '#334155', ghostwriter: '#581c87', ragebaiter: '#b91c1c', carousel: '#1e293b', cho: '#92400e', synergy_dir: '#475569' };
const RIM_COLS = ['#93c5fd', '#e0f2fe', '#fef08a', '#818cf8', '#f472b6', '#38bdf8', '#fde047', '#38bdf8'];

export function drawBotFarm(ctx, time, active) {
  ctx.fillStyle = '#0f172a'; ctx.strokeStyle = INK; ctx.lineWidth = 1.8;
  ctx.fillRect(-24, -4, 14, 5); ctx.fillRect(10, -4, 14, 5);
  ctx.fillStyle = '#1e293b'; ctx.beginPath(); ctx.roundRect(-22, -62, 44, 59, 5); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#0f172a'; ctx.fillRect(-17, -56, 34, 24);
  const spd = active ? 14 : 5;
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 4; c++) {
      const on = Math.sin(time * spd + r * 2.1 + c * 1.4) > -0.1;
      ctx.fillStyle = on ? (c === 3 ? '#38bdf8' : '#22c55e') : '#14532d';
      ctx.fillRect(-13 + c * 7.5, -52 + r * 6.5, 5, 3.8);
    }
  }
  const ang = time * (active ? 12 : 4);
  for (let f = -1; f <= 1; f += 2) {
    const fx = f * 9, fy = -18;
    ctx.fillStyle = '#020617'; ctx.strokeStyle = '#475569'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(fx, fy, 7.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 1.6;
    for (let b = 0; b < 3; b++) { const a = ang + b * 2.094; ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx + Math.cos(a) * 6, fy + Math.sin(a) * 6); ctx.stroke(); }
    ctx.fillStyle = '#94a3b8'; ctx.beginPath(); ctx.arc(fx, fy, 2, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = '#64748b'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, -62); ctx.lineTo(0, -74); ctx.stroke();
  ctx.fillStyle = Math.sin(time * 8) > 0 ? '#4ade80' : '#166534'; ctx.beginPath(); ctx.arc(0, -75, 3, 0, Math.PI * 2); ctx.fill();
  if (active) {
    ctx.fillStyle = '#38bdf8';
    for (let i = 0; i < 4; i++) {
      const p = (time * 1.4 + i * 0.25) % 1;
      ctx.globalAlpha = 1 - p; ctx.fillRect(-14 + i * 9 + Math.sin(time * 6 + i) * 3, -64 - p * 26, 2.6, 2.6);
    }
    ctx.globalAlpha = 1;
  }
}

export function drawChoBallAndLegs(ctx, bob) {
  const sq = 1 + bob * 0.015;
  ctx.save(); ctx.translate(0, -16); ctx.scale(1 / sq, sq);
  ctx.fillStyle = '#fb923c'; ctx.strokeStyle = INK; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.arc(0, 0, 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ea580c'; ctx.beginPath(); ctx.arc(0, 0, 15, 0.2, Math.PI * 0.85); ctx.fill();
  ctx.fillStyle = '#fed7aa'; ctx.beginPath(); ctx.ellipse(-5, -5, 4.5, 2.5, -0.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.beginPath();
  ctx.moveTo(-11, -24 + bob); ctx.lineTo(-19, -13); ctx.lineTo(-16, -3);
  ctx.moveTo(11, -24 + bob); ctx.lineTo(19, -13); ctx.lineTo(16, -3); ctx.stroke();
  ctx.strokeStyle = '#334155'; ctx.lineWidth = 4.2; ctx.stroke();
  ctx.fillStyle = '#f8fafc'; ctx.strokeStyle = INK; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.ellipse(-17, -2, 5.5, 3, 0, 0, Math.PI * 2); ctx.ellipse(17, -2, 5.5, 3, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
}

export function drawArchetypeUpper(ctx, m, time, active, phase, rankId = 0) {
  const id = m.id, col = m.color || '#38bdf8', rim = RIM_COLS[rankId] || '#e0f2fe';
  ctx.fillStyle = col; ctx.strokeStyle = INK; ctx.lineWidth = 1.7;
  ctx.beginPath(); ctx.roundRect(-15, -56, 30, 28, 8); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.beginPath(); ctx.roundRect(4, -55, 10, 26, [0, 7, 7, 0]); ctx.fill();
  ctx.strokeStyle = rim; ctx.lineWidth = 1.5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-13.4, -43); ctx.quadraticCurveTo(-13.4, -54.4, -3, -54.4); ctx.stroke();
  ctx.strokeStyle = INK; ctx.lineWidth = 1.7; ctx.beginPath(); ctx.roundRect(-15, -56, 30, 28, 8); ctx.stroke();
  if (id === 'synergy_dir') { ctx.fillStyle = '#f8fafc'; ctx.fillRect(-5, -55, 10, 12); ctx.fillStyle = '#fbbf24'; ctx.fillRect(-2, -55, 4, 19); }
  else if (id === 'intern') { ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(-4, -54); ctx.lineTo(-4, -42); ctx.moveTo(4, -54); ctx.lineTo(4, -42); ctx.stroke(); }
  else if (id === 'ghostwriter') { ctx.fillStyle = '#c084fc'; ctx.fillRect(-9, -58, 18, 6); }
  ctx.fillStyle = SKIN_SH; ctx.fillRect(-4, -61, 8, 6);
  ctx.fillStyle = SKIN; ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.arc(-13, -69, 3, 0, Math.PI * 2); ctx.arc(13, -69, 3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, -69, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = SKIN_SH; ctx.beginPath(); ctx.arc(0, -69, 12.6, -0.3, Math.PI * 0.65); ctx.arc(-3, -71, 12.6, Math.PI * 0.55, -0.25, true); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 1.7; ctx.beginPath(); ctx.arc(0, -69, 13, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = HAIR[id] || '#1e293b'; ctx.strokeStyle = INK; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.arc(0, -72, 12.6, Math.PI * 1.04, -0.04);
  if (id === 'ragebaiter') { ctx.lineTo(10, -86); ctx.lineTo(4, -80); ctx.lineTo(0, -88); ctx.lineTo(-5, -80); ctx.lineTo(-10, -85); }
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = rim; ctx.lineWidth = 1.5; ctx.beginPath();
  ctx.arc(0, -69, 11.4, Math.PI * 0.96, Math.PI * 1.48); ctx.stroke();
  if (id === 'carousel') { ctx.fillStyle = '#ec4899'; ctx.beginPath(); ctx.ellipse(-2, -81, 14, 5, -0.22, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
  else if (id === 'cho') { ctx.fillStyle = '#fb923c'; ctx.fillRect(-12, -77, 24, 3.5); }
  if (((time + phase) % 4.1) > 3.95) {
    ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-6, -69); ctx.lineTo(-2, -69); ctx.moveTo(2, -69); ctx.lineTo(6, -69); ctx.stroke();
  } else { ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(-4.5, -69, 1.8, 0, Math.PI * 2); ctx.arc(4.5, -69, 1.8, 0, Math.PI * 2); ctx.fill(); }
  if (id === 'factchecker') { ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 1.3; ctx.strokeRect(-9, -72, 7, 5); ctx.strokeRect(2, -72, 7, 5); }
  ctx.strokeStyle = INK; ctx.lineWidth = 1.4; ctx.beginPath();
  ctx.arc(0, id === 'ragebaiter' ? -64 : -64.5, id === 'ragebaiter' ? 4 : 3.2, id === 'ragebaiter' ? 0.05 : 0.2, Math.PI - (id === 'ragebaiter' ? 0.05 : 0.2));
  ctx.stroke();
}

export function drawArchetypeArmsAndProp(ctx, m, time, active) {
  const id = m.id, col = m.color || '#38bdf8', tap = active ? Math.sin(time * 20) * 3 : 0;
  const rx = id === 'synergy_dir' || id === 'ragebaiter' || id === 'factchecker' ? 18 : 8;
  const ry = id === 'ragebaiter' ? -54 : id === 'factchecker' ? -48 : -32 - tap;
  ctx.lineCap = 'round';
  ctx.strokeStyle = INK; ctx.lineWidth = 7.5; ctx.beginPath();
  ctx.moveTo(-14, -49); ctx.lineTo(-18, -36); ctx.lineTo(-8, -32 + tap);
  ctx.moveTo(14, -49); ctx.lineTo(18, -38); ctx.lineTo(rx, ry); ctx.stroke();
  ctx.strokeStyle = col; ctx.lineWidth = 4.8; ctx.stroke();
  ctx.fillStyle = SKIN; ctx.strokeStyle = INK; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.arc(-8, -32 + tap, 3.2, 0, Math.PI * 2); ctx.arc(rx, ry, 3.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  if (id === 'intern') { ctx.fillStyle = '#f8fafc'; ctx.strokeStyle = INK; ctx.lineWidth = 1.4; ctx.fillRect(14, -42, 9, 11); ctx.strokeRect(14, -42, 9, 11); }
  else if (id === 'ghostwriter') { ctx.strokeStyle = '#e9d5ff'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(10, -34); ctx.lineTo(24, -56 + Math.sin(time * 9) * 3); ctx.stroke(); }
  else if (id === 'carousel') { ctx.fillStyle = '#fde047'; ctx.strokeStyle = INK; ctx.lineWidth = 1.4; ctx.fillRect(11, -44, 14, 10); ctx.strokeRect(11, -44, 14, 10); }
  else if (id === 'factchecker') {
    ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(21, -55, 6.5, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#94a3b8'; ctx.beginPath(); ctx.moveTo(17, -50); ctx.lineTo(14, -45); ctx.stroke();
  } else if (id === 'ragebaiter') {
    ctx.fillStyle = '#ef4444'; ctx.strokeStyle = INK; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(14, -55); ctx.lineTo(31, -63); ctx.lineTo(31, -47); ctx.closePath(); ctx.fill(); ctx.stroke();
    if (active) { ctx.strokeStyle = '#fca5a5'; ctx.beginPath(); ctx.arc(33, -55, 5 + (time * 16) % 6, -0.7, 0.7); ctx.stroke(); }
  } else if (id === 'synergy_dir') {
    const gy = -72 + Math.sin(time * 3.5) * 3;
    ctx.fillStyle = 'rgba(251,191,36,0.22)'; ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 1.4; ctx.fillRect(15, gy, 24, 18); ctx.strokeRect(15, gy, 24, 18);
    ctx.fillStyle = '#4ade80'; ctx.fillRect(19, gy + 9, 4, 7); ctx.fillRect(25, gy + 5, 4, 11); ctx.fillRect(31, gy + 2, 4, 14);
  }
}
