import { drawRankProps } from './officeProps.js';
import { getTeamSlots } from './postDraft.js';

const PALETTES = [
  { wallTop: '#e2e8f0', wallBot: '#cbd5e1', floor: '#78716c', floorBot: '#44403c', sky: '#94a3b8', poster: 'HUSTLE 24/7' },
  { wallTop: '#e0f2fe', wallBot: '#f1f5f9', floor: '#64748b', floorBot: '#334155', sky: '#60a5fa', poster: 'SYNERGIE' },
  { wallTop: '#ecfeff', wallBot: '#f8fafc', floor: '#b45309', floorBot: '#78350f', sky: '#38bdf8', poster: 'KPI FIRST' },
  { wallTop: '#1e1b4b', wallBot: '#312e81', floor: '#334155', floorBot: '#0f172a', sky: '#4338ca', poster: 'DISRUPT!' },
  { wallTop: '#7f1d1d', wallBot: '#450a0a', floor: '#44403c', floorBot: '#1c1917', sky: '#fb7185', poster: 'SCALE UP' },
  { wallTop: '#0f172a', wallBot: '#1e293b', floor: '#0f172a', floorBot: '#020617', sky: '#1e3a8a', poster: 'CEO LIFE' },
  { wallTop: '#451a03', wallBot: '#1c1917', floor: '#292524', floorBot: '#0c0a09', sky: '#f97316', poster: 'MINDSET' },
  { wallTop: '#020617', wallBot: '#0f172a', floor: '#451a03', floorBot: '#020617', sky: '#020617', poster: 'ORBITAL' },
];

function drawWindowVista(ctx, win, time, rankId, sky) {
  ctx.fillStyle = sky;
  ctx.fillRect(win.x, win.y, win.w, win.h);
  if (rankId === 0) {
    ctx.strokeStyle = 'rgba(255,255,255,0.4)';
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
    for (let i = 0; i < 32; i++) {
      const sz = i % 4 === 0 ? 3 : 2;
      ctx.fillRect(win.x + ((i * 53 + time * 5) % win.w), win.y + ((i * 29) % (win.h - 28)), sz, sz);
    }
    ctx.save();
    ctx.beginPath(); ctx.rect(win.x, win.y, win.w, win.h); ctx.clip();
    ctx.fillStyle = '#1d4ed8';
    ctx.beginPath();
    ctx.arc(win.x + win.w * 0.5, win.y + win.h + 105, 165, Math.PI * 1.1, Math.PI * 1.9);
    ctx.fill();
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.7)';
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(win.x + ((time * 26) % (win.w + 30)) - 15, win.y + 34, 10, 4);
    ctx.restore();
    return;
  }
  if (rankId === 4 || rankId === 6) {
    ctx.fillStyle = rankId === 6 ? '#fde047' : '#fdba74';
    ctx.beginPath();
    ctx.arc(win.x + win.w * 0.72, win.y + win.h * 0.48, rankId === 6 ? 34 : 24, 0, Math.PI * 2);
    ctx.fill();
  }
  if (rankId <= 4) {
    ctx.fillStyle = rankId >= 3 ? 'rgba(255,255,255,0.28)' : 'rgba(255,255,255,0.85)';
    const cx = win.x + ((time * 14) % (win.w + 40)) - 20;
    ctx.beginPath();
    ctx.arc(cx, win.y + 32, 14, 0, Math.PI * 2);
    ctx.arc(cx + 15, win.y + 28, 18, 0, Math.PI * 2);
    ctx.fill();
  }
  const cols = rankId >= 5 ? 14 : 9;
  const colW = win.w / cols;
  for (let i = 0; i < cols; i++) {
    const bh = 26 + ((i * 29 + rankId * 11) % (rankId >= 5 ? 110 : 62));
    const bx = win.x + i * colW;
    const by = win.y + win.h - bh;
    ctx.fillStyle = rankId >= 5 ? '#020617' : rankId >= 3 ? '#1e293b' : '#475569';
    ctx.fillRect(bx, by, colW - 3, bh);
    if (rankId >= 3) {
      ctx.fillStyle = rankId === 6 ? '#fde047' : '#fbbf24';
      for (let wy = by + 8; wy < win.y + win.h - 8; wy += 12) {
        if ((i + wy) % 3 !== 0) ctx.fillRect(bx + 4, wy, Math.max(3, colW - 12), 4);
      }
    }
  }
}

export function drawOfficeEnvironment(ctx, w, h, time, rank) {
  const pal = PALETTES[rank.id] || PALETTES[0];
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, pal.wallTop);
  grad.addColorStop(0.65, pal.wallBot);
  grad.addColorStop(0.651, pal.floor);
  grad.addColorStop(1, pal.floorBot);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  const winRatio = rank.id >= 5 ? 0.72 : rank.id === 0 ? 0.24 : 0.44;
  const winW = Math.min(rank.id >= 5 ? 580 : 320, w * winRatio);
  const winH = Math.min(rank.id >= 5 ? 210 : 155, h * (rank.id >= 5 ? 0.4 : 0.3));
  const win = { x: w * 0.5 - winW * 0.5, y: h * 0.07, w: winW, h: winH };

  drawWindowVista(ctx, win, time, rank.id, pal.sky);
  ctx.strokeStyle = rank.id >= 6 ? '#f59e0b' : rank.id >= 3 ? '#0f172a' : '#334155';
  ctx.lineWidth = rank.id >= 5 ? 8 : 5;
  ctx.strokeRect(win.x, win.y, win.w, win.h);
  drawRankProps(ctx, w, h, time, rank.id, win);

  if (rank.id <= 3 && win.x > 118) {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(win.x - 104, win.y + 18, 84, 90);
    ctx.fillStyle = rank.accent;
    ctx.fillRect(win.x - 98, win.y + 24, 72, 78);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 10px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(pal.poster, win.x - 62, win.y + 66);
  }
}

export function drawTeamMembers(ctx, w, h, time, hiredIds, membersData, isDrafting) {
  if (!hiredIds || hiredIds.length === 0) return;
  const slots = getTeamSlots(w, h);
  const speed = isDrafting ? 16 : 6;
  const amp = isDrafting ? 3.5 : 2;
  hiredIds.forEach((id, idx) => {
    const slot = slots[idx % slots.length];
    const m = membersData.find((x) => x.id === id);
    if (!m || !slot) return;
    const bob = Math.sin(time * speed + idx * 1.4) * amp;
    ctx.fillStyle = m.color;
    ctx.beginPath(); ctx.roundRect(slot.x - 16, slot.y - 24 + bob * 0.4, 32, 30, 8); ctx.fill();
    ctx.fillStyle = '#fde68a';
    ctx.beginPath(); ctx.arc(slot.x, slot.y - 36 + bob, 13, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#64748b';
    ctx.fillRect(slot.x - 28, slot.y + 4, 56, 10);
    ctx.fillStyle = isDrafting ? '#38bdf8' : '#0f172a';
    ctx.fillRect(slot.x - 12, slot.y - 12, 24, 16);
    ctx.font = '12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(m.icon, slot.x, slot.y - 54 + bob);
  });
}
