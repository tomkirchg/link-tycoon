export function drawRankProps(ctx, w, h, time, rankId, win) {
  ctx.save();
  const floorY = h * 0.65;
  if (rankId === 0) {
    ctx.strokeStyle = 'rgba(71,85,105,0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(w * 0.14, h * 0.12);
    ctx.lineTo(w * 0.16, h * 0.24);
    ctx.lineTo(w * 0.13, h * 0.35);
    ctx.stroke();
    ctx.fillStyle = '#334155';
    ctx.fillRect(14, floorY - 38, 92, 42);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(18, floorY - 46, 84, 14);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(w - 94, floorY - 18, 62, 10);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(w - 90, floorY - 28, 56, 10);
  } else if (rankId === 1) {
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(w * 0.18, 12, w * 0.24, 7);
    ctx.fillRect(w * 0.58, 12, w * 0.24, 7);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(0, floorY - 95, w * 0.14, 100);
    ctx.fillRect(w * 0.86, floorY - 95, w * 0.14, 100);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(w - 78, floorY - 58, 34, 62);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(w - 73, floorY - 92, 24, 34);
    const notes = ['#fde047', '#f9a8d4', '#86efac'];
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = notes[i % 3];
      ctx.fillRect(14 + (i % 3) * 18, floorY - 82 + Math.floor(i / 3) * 18, 13, 13);
    }
  } else if (rankId === 2) {
    ctx.fillStyle = '#d97706';
    for (let x = 16; x < 92; x += 12) ctx.fillRect(x, h * 0.1, 6, floorY - h * 0.1);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(w - 150, h * 0.15, 124, 82);
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 3;
    ctx.strokeRect(w - 150, h * 0.15, 124, 82);
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = i % 2 ? '#38bdf8' : '#facc15';
      ctx.fillRect(w - 140 + (i % 3) * 36, h * 0.19 + Math.floor(i / 3) * 28, 24, 16);
    }
    drawPlant(ctx, 56, floorY);
    drawPlant(ctx, w - 58, floorY);
  } else if (rankId === 3) {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(w - 164, h * 0.14, 138, 86);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(w - 158, h * 0.2, 126, 74);
    [22, 34, 46, 58, 64].forEach((bh, i) => {
      ctx.fillStyle = i === 4 ? '#22c55e' : '#6366f1';
      ctx.fillRect(w - 148 + i * 22, h * 0.2 + 68 - bh, 14, bh);
    });
    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 3;
    ctx.fillRect(24, h * 0.18, 48, 58);
    ctx.strokeRect(24, h * 0.18, 48, 58);
  } else if (rankId === 4) {
    ctx.fillStyle = 'rgba(153, 27, 27, 0.18)';
    for (let y = 18; y < floorY; y += 22) {
      for (let x = y % 44 === 0 ? 0 : 20; x < w; x += 44) ctx.fillRect(x, y, 36, 12);
    }
    const pulse = 0.75 + Math.sin(time * 4) * 0.25;
    ctx.strokeStyle = `rgba(236, 72, 153, ${pulse})`;
    ctx.lineWidth = 3;
    ctx.strokeRect(w - 146, h * 0.16, 120, 44);
    ctx.fillStyle = `rgba(244, 114, 182, ${pulse})`;
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SCALE UP ⚡', w - 86, h * 0.16 + 27);
    ctx.fillStyle = '#15803d';
    ctx.fillRect(24, floorY - 32, 86, 22);
    ctx.fillStyle = '#78350f';
    ctx.fillRect(28, floorY - 10, 8, 24);
    ctx.fillRect(98, floorY - 10, 8, 24);
  } else if (rankId === 5) {
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
    ctx.lineWidth = 2;
    for (let x = win.x + 80; x < win.x + win.w; x += 80) {
      ctx.beginPath(); ctx.moveTo(x, win.y); ctx.lineTo(x, win.y + win.h); ctx.stroke();
    }
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(18, floorY - 96, 62, 100);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(30, floorY - 78, 12, 18);
    ctx.fillRect(52, floorY - 78, 12, 18);
    ctx.fillRect(40, floorY - 46, 16, 20);
  } else if (rankId === 6) {
    ctx.fillStyle = '#ca8a04';
    ctx.fillRect(18, 0, 26, floorY);
    ctx.fillRect(w - 44, 0, 26, floorY);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(24, 0, 6, floorY);
    ctx.fillRect(w - 38, 0, 6, floorY);
    ctx.fillStyle = 'rgba(250, 204, 21, 0.25)';
    ctx.beginPath(); ctx.arc(w * 0.5, 20, 62, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#991b1b';
    ctx.beginPath();
    ctx.moveTo(w * 0.32, floorY); ctx.lineTo(w * 0.68, floorY);
    ctx.lineTo(w * 0.8, h); ctx.lineTo(w * 0.2, h);
    ctx.closePath(); ctx.fill();
  } else if (rankId >= 7) {
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.25)';
    ctx.lineWidth = 1.5;
    for (let i = 1; i <= 4; i++) {
      const y = floorY + i * ((h - floorY) / 4);
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.45)';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(w * 0.5, h * 0.42, 95 + Math.sin(time * 2.5) * 8, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.restore();
}

function drawPlant(ctx, x, floorY) {
  ctx.fillStyle = '#b45309';
  ctx.fillRect(x - 12, floorY - 22, 24, 24);
  ctx.fillStyle = '#16a34a';
  ctx.beginPath();
  ctx.arc(x - 8, floorY - 32, 12, 0, Math.PI * 2);
  ctx.arc(x + 8, floorY - 34, 13, 0, Math.PI * 2);
  ctx.arc(x, floorY - 44, 11, 0, Math.PI * 2);
  ctx.fill();
}
