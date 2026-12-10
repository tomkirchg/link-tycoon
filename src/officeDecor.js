const PALETTES = [
  { wallTop: '#dbeafe', wallBot: '#f1f5f9', floor: '#94a3b8', sky: '#7dd3fc', poster: 'HUSTLE 24/7' },
  { wallTop: '#e0f2fe', wallBot: '#f8fafc', floor: '#cbd5e1', sky: '#60a5fa', poster: 'SYNERGIE' },
  { wallTop: '#e0e7ff', wallBot: '#f1f5f9', floor: '#94a3b8', sky: '#38bdf8', poster: 'KPI FIRST' },
  { wallTop: '#ede9fe', wallBot: '#f5f3ff', floor: '#64748b', sky: '#818cf8', poster: 'DISRUPT!' },
  { wallTop: '#fce7f3', wallBot: '#fdf2f8', floor: '#475569', sky: '#fb7185', poster: 'SCALE UP' },
  { wallTop: '#1e293b', wallBot: '#334155', floor: '#1e293b', sky: '#f59e0b', poster: 'CEO LIFE' },
  { wallTop: '#0f172a', wallBot: '#1e1b4b', floor: '#1c1917', sky: '#f97316', poster: 'MINDSET' },
  { wallTop: '#020617', wallBot: '#0f172a', floor: '#78350f', sky: '#020617', poster: 'ROI DU MONDE' },
];

export function drawOfficeEnvironment(ctx, w, h, time, rank) {
  const pal = PALETTES[rank.id] || PALETTES[0];
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, pal.wallTop);
  grad.addColorStop(0.65, pal.wallBot);
  grad.addColorStop(0.651, pal.floor);
  grad.addColorStop(1, '#0f172a');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  const winW = Math.min(rank.id >= 5 ? 420 : 280, w * (rank.id >= 5 ? 0.56 : 0.38));
  const winH = Math.min(165, h * 0.32);
  const winX = w * 0.5 - winW * 0.5;
  const winY = h * 0.08;

  ctx.fillStyle = pal.sky;
  ctx.fillRect(winX, winY, winW, winH);

  if (rank.id === 7) {
    // Space stars & Earth horizon for Roi du Monde
    ctx.fillStyle = '#fff';
    for (let i = 0; i < 24; i++) {
      const sx = winX + ((i * 53 + time * 4) % winW);
      const sy = winY + ((i * 29) % (winH - 40));
      ctx.fillRect(sx, sy, 2, 2);
    }
    ctx.fillStyle = '#2563eb';
    ctx.beginPath();
    ctx.arc(winX + winW * 0.5, winY + winH + 95, 145, Math.PI * 1.15, Math.PI * 1.85);
    ctx.fill();
  } else {
    // Clouds
    ctx.fillStyle = rank.id >= 5 ? 'rgba(254,215,170,0.45)' : 'rgba(255,255,255,0.85)';
    const cx = winX + ((time * 14) % (winW + 40)) - 20;
    ctx.beginPath();
    ctx.arc(cx, winY + 34, 15, 0, Math.PI * 2);
    ctx.arc(cx + 16, winY + 30, 19, 0, Math.PI * 2);
    ctx.fill();
    // City skyline starting from Rank 1
    if (rank.id >= 1) {
      ctx.fillStyle = rank.id >= 5 ? '#0f172a' : '#475569';
      for (let i = 0; i < 9; i++) {
        const bh = 28 + ((i * 23) % 58);
        ctx.fillRect(winX + i * (winW / 9), winY + winH - bh, winW / 9 - 4, bh);
      }
    }
  }

  // Window frame
  ctx.strokeStyle = rank.id >= 6 ? '#f59e0b' : '#334155';
  ctx.lineWidth = 6;
  ctx.strokeRect(winX, winY, winW, winH);

  // Motivational poster or golden frame
  if (winX > 110) {
    ctx.fillStyle = rank.id >= 6 ? '#f59e0b' : '#0f172a';
    ctx.fillRect(winX - 106, winY + 18, 86, 96);
    ctx.fillStyle = rank.accent;
    ctx.fillRect(winX - 100, winY + 24, 74, 84);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 10px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(pal.poster, winX - 63, winY + 70);
  }
}

export function drawTeamMembers(ctx, w, h, time, hiredIds, membersData) {
  if (!hiredIds || hiredIds.length === 0) return;
  const slots = [
    { x: w * 0.16, y: h * 0.68 },
    { x: w * 0.84, y: h * 0.68 },
    { x: w * 0.12, y: h * 0.82 },
    { x: w * 0.88, y: h * 0.82 },
    { x: w * 0.27, y: h * 0.84 },
    { x: w * 0.73, y: h * 0.84 },
  ];
  hiredIds.forEach((id, idx) => {
    const slot = slots[idx % slots.length];
    const m = membersData.find((x) => x.id === id);
    if (!m || !slot) return;
    const bob = Math.sin(time * 8 + idx * 1.4) * 2.5;
    ctx.fillStyle = m.color;
    ctx.beginPath();
    ctx.roundRect(slot.x - 16, slot.y - 24 + bob * 0.4, 32, 30, 8);
    ctx.fill();
    ctx.fillStyle = '#fde68a';
    ctx.beginPath();
    ctx.arc(slot.x, slot.y - 36 + bob, 13, 0, Math.PI * 2);
    ctx.fill();
    // Mini desk & laptop
    ctx.fillStyle = '#64748b';
    ctx.fillRect(slot.x - 28, slot.y + 4, 56, 10);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(slot.x - 12, slot.y - 12, 24, 16);
    ctx.font = '12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(m.icon, slot.x, slot.y - 54 + bob);
  });
}
