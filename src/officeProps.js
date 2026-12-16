const PALETTES = [
  { wallTop: '#cbd5e1', wallBot: '#94a3b8', floor: '#78716c', floorBot: '#44403c', sky: '#64748b' },
  { wallTop: '#e0f2fe', wallBot: '#f1f5f9', floor: '#64748b', floorBot: '#334155', sky: '#60a5fa' },
  { wallTop: '#fef3c7', wallBot: '#f8fafc', floor: '#b45309', floorBot: '#78350f', sky: '#38bdf8' },
  { wallTop: '#1e1b4b', wallBot: '#312e81', floor: '#334155', floorBot: '#0f172a', sky: '#4338ca' },
  { wallTop: '#7f1d1d', wallBot: '#450a0a', floor: '#57534e', floorBot: '#1c1917', sky: '#fb7185' },
  { wallTop: '#0f172a', wallBot: '#1e293b', floor: '#0f172a', floorBot: '#020617', sky: '#1e3a8a' },
  { wallTop: '#451a03', wallBot: '#1c1917', floor: '#292524', floorBot: '#0c0a09', sky: '#f97316' },
  { wallTop: '#020617', wallBot: '#0f172a', floor: '#451a03', floorBot: '#020617', sky: '#020617' },
];

export function drawProceduralOffice(ctx, w, h, time, rank) {
  const rankId = rank?.id || 0;
  const pal = PALETTES[rankId] || PALETTES[0];
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, pal.wallTop);
  grad.addColorStop(0.65, pal.wallBot);
  grad.addColorStop(0.651, pal.floor);
  grad.addColorStop(1, pal.floorBot);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  const winRatio = rankId >= 5 ? 0.72 : rankId === 0 ? 0.24 : 0.44;
  const winW = Math.min(rankId >= 5 ? 580 : 320, w * winRatio);
  const winH = Math.min(rankId >= 5 ? 210 : 155, h * (rankId >= 5 ? 0.4 : 0.3));
  const win = { x: w * 0.5 - winW * 0.5, y: h * 0.07, w: winW, h: winH };

  if (rankId === 4) drawBrickWall(ctx, w, h * 0.65, win);
  drawWindowVista(ctx, win, time, rankId, pal.sky);
  ctx.strokeStyle = rankId >= 6 ? '#f59e0b' : rankId >= 3 ? '#0f172a' : '#334155';
  ctx.lineWidth = rankId >= 5 ? 8 : 5;
  ctx.strokeRect(win.x, win.y, win.w, win.h);
  drawRankProps(ctx, w, h, time, rankId, win);
}

function drawBrickWall(ctx, w, floorY, win) {
  ctx.fillStyle = 'rgba(153, 27, 27, 0.22)';
  for (let y = 18; y < floorY; y += 22) {
    for (let x = y % 44 === 0 ? 0 : 20; x < w; x += 44) {
      if (x + 36 > win.x && x < win.x + win.w && y + 12 > win.y && y < win.y + win.h) continue;
      ctx.fillRect(x, y, 36, 12);
    }
  }
}

function drawWindowVista(ctx, win, time, rankId, sky) {
  ctx.fillStyle = sky;
  ctx.fillRect(win.x, win.y, win.w, win.h);
  if (rankId === 0) {
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 14; i++) {
      const rx = win.x + ((i * 29 + time * 18) % win.w);
      const ry = win.y + ((i * 37 + time * 85) % win.h);
      ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 4, ry + 10); ctx.stroke();
    }
    return;
  }
  if (rankId >= 7) {
    ctx.fillStyle = '#fff';
    for (let i = 0; i < 28; i++) {
      ctx.fillRect(win.x + ((i * 53 + time * 5) % win.w), win.y + ((i * 29) % (win.h - 24)), 2, 2);
    }
    ctx.save();
    ctx.beginPath(); ctx.rect(win.x, win.y, win.w, win.h); ctx.clip();
    ctx.fillStyle = '#1d4ed8';
    ctx.beginPath();
    ctx.arc(win.x + win.w * 0.5, win.y + win.h + 105, 165, Math.PI * 1.1, Math.PI * 1.9);
    ctx.fill();
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.75)';
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.restore();
    return;
  }
  const cols = rankId >= 5 ? 14 : 9;
  const colW = win.w / cols;
  for (let i = 0; i < cols; i++) {
    const bh = 26 + ((i * 29 + rankId * 11) % (rankId >= 5 ? 110 : 62));
    ctx.fillStyle = rankId >= 5 ? '#020617' : rankId >= 3 ? '#1e293b' : '#475569';
    ctx.fillRect(win.x + i * colW, win.y + win.h - bh, colW - 3, bh);
  }
}

export function drawRankProps(ctx, w, h, time, rankId, win) {
  ctx.save();
  const floorY = h * 0.65;
  if (rankId === 0) {
    ctx.fillStyle = '#334155'; ctx.fillRect(14, floorY - 38, 92, 42);
    ctx.fillStyle = '#f8fafc'; ctx.fillRect(18, floorY - 46, 84, 14);
    ctx.fillStyle = '#fbbf24'; ctx.fillRect(w - 94, floorY - 18, 62, 10);
  } else if (rankId === 1) {
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(w * 0.18, 12, w * 0.24, 7);
    ctx.fillRect(w * 0.58, 12, w * 0.24, 7);
    ctx.fillStyle = '#e2e8f0'; ctx.fillRect(w - 78, floorY - 58, 34, 62);
    ctx.fillStyle = '#38bdf8'; ctx.fillRect(w - 73, floorY - 92, 24, 34);
  } else if (rankId === 2) {
    ctx.fillStyle = '#d97706';
    for (let x = 16; x < 84; x += 14) ctx.fillRect(x, h * 0.1, 6, floorY - h * 0.1);
    drawPlant(ctx, 56, floorY);
    drawPlant(ctx, w - 58, floorY);
  } else if (rankId === 3) {
    ctx.fillStyle = '#0f172a'; ctx.fillRect(w - 160, h * 0.14, 134, 84);
    [22, 34, 46, 58, 64].forEach((bh, i) => {
      ctx.fillStyle = i === 4 ? '#22c55e' : '#38bdf8';
      ctx.fillRect(w - 146 + i * 22, h * 0.2 + 64 - bh, 14, bh);
    });
  } else if (rankId === 4) {
    const pulse = 0.75 + Math.sin(time * 4) * 0.25;
    ctx.strokeStyle = `rgba(236, 72, 153, ${pulse})`;
    ctx.lineWidth = 3;
    ctx.strokeRect(w - 146, h * 0.16, 120, 44);
    ctx.fillStyle = `rgba(244, 114, 182, ${pulse})`;
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SCALE UP ⚡', w - 86, h * 0.16 + 27);
  } else if (rankId === 5 && win) {
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
    ctx.lineWidth = 2;
    for (let x = win.x + 80; x < win.x + win.w; x += 80) {
      ctx.beginPath(); ctx.moveTo(x, win.y); ctx.lineTo(x, win.y + win.h); ctx.stroke();
    }
  } else if (rankId === 6) {
    ctx.fillStyle = '#ca8a04'; ctx.fillRect(18, 0, 26, floorY); ctx.fillRect(w - 44, 0, 26, floorY);
    ctx.fillStyle = '#991b1b';
    ctx.beginPath(); ctx.moveTo(w * 0.32, floorY); ctx.lineTo(w * 0.68, floorY);
    ctx.lineTo(w * 0.8, h); ctx.lineTo(w * 0.2, h); ctx.closePath(); ctx.fill();
  } else if (rankId >= 7) {
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(w * 0.5, h * 0.42, 95 + Math.sin(time * 2.5) * 8, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.restore();
}

function drawPlant(ctx, x, floorY) {
  ctx.fillStyle = '#b45309'; ctx.fillRect(x - 12, floorY - 22, 24, 24);
  ctx.fillStyle = '#16a34a';
  ctx.beginPath();
  ctx.arc(x - 8, floorY - 32, 12, 0, Math.PI * 2);
  ctx.arc(x + 8, floorY - 34, 13, 0, Math.PI * 2);
  ctx.fill();
}
