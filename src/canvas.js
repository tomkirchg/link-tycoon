import { getCurrentRank } from './state.js';
import { drawParticles } from './particles.js';

export function resizeCanvas(canvas) {
  const rect = canvas.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.max(1, Math.floor(rect.width * dpr));
  canvas.height = Math.max(1, Math.floor(rect.height * dpr));
  return { w: rect.width, h: rect.height, dpr };
}

function drawRoom(ctx, w, h, time, rank) {
  const wallGrad = ctx.createLinearGradient(0, 0, 0, h);
  wallGrad.addColorStop(0, '#dbeafe');
  wallGrad.addColorStop(0.65, '#f1f5f9');
  wallGrad.addColorStop(0.651, '#cbd5e1');
  wallGrad.addColorStop(1, '#94a3b8');
  ctx.fillStyle = wallGrad;
  ctx.fillRect(0, 0, w, h);

  const winW = Math.min(260, w * 0.36);
  const winH = Math.min(150, h * 0.3);
  const winX = w * 0.5 - winW * 0.5;
  const winY = h * 0.1;
  ctx.fillStyle = '#7dd3fc';
  ctx.fillRect(winX, winY, winW, winH);

  // Drifting clouds
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  const cx = winX + ((time * 14) % (winW + 40)) - 20;
  ctx.beginPath();
  ctx.arc(cx, winY + 38, 16, 0, Math.PI * 2);
  ctx.arc(cx + 16, winY + 34, 20, 0, Math.PI * 2);
  ctx.fill();

  // Window frame & poster
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 6;
  ctx.strokeRect(winX, winY, winW, winH);
  ctx.beginPath();
  ctx.moveTo(winX + winW / 2, winY);
  ctx.lineTo(winX + winW / 2, winY + winH);
  ctx.stroke();

  // Motivational satire poster
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(winX - 110, winY + 20, 82, 100);
  ctx.fillStyle = rank.accent;
  ctx.fillRect(winX - 104, winY + 26, 70, 88);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 11px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('HUSTLE', winX - 69, winY + 62);
  ctx.fillText('24/7', winX - 69, winY + 80);
}

function drawDeskAndCharacter(ctx, cx, cy, time, typing) {
  const bob = Math.sin(time * (typing ? 16 : 3)) * (typing ? 3 : 2);

  // Chair back
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.roundRect(cx - 38, cy - 88, 76, 95, 14);
  ctx.fill();

  // Character torso & head
  ctx.fillStyle = '#2563eb';
  ctx.beginPath();
  ctx.roundRect(cx - 30, cy - 42 + bob * 0.5, 60, 56, 12);
  ctx.fill();
  ctx.fillStyle = '#fde68a';
  ctx.beginPath();
  ctx.arc(cx, cy - 66 + bob, 22, 0, Math.PI * 2);
  ctx.fill();
  // Hair & eyes
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.arc(cx, cy - 73 + bob, 21, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(cx - 8, cy - 68 + bob, 4, 4);
  ctx.fillRect(cx + 4, cy - 68 + bob, 4, 4);

  // Desk surface
  ctx.fillStyle = '#b45309';
  ctx.fillRect(cx - 170, cy + 8, 340, 18);
  ctx.fillStyle = '#92400e';
  ctx.fillRect(cx - 155, cy + 26, 16, 86);
  ctx.fillRect(cx + 139, cy + 26, 16, 86);

  // Monitor + animated screen
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(cx - 56, cy - 58, 112, 62);
  ctx.fillStyle = typing ? '#38bdf8' : '#1d4ed8';
  ctx.fillRect(cx - 50, cy - 52, 100, 50);
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  const lineShift = Math.floor((time * 4) % 3);
  for (let i = 0; i < 4; i++) {
    const lw = 35 + ((i + lineShift) % 3) * 18;
    ctx.fillRect(cx - 42, cy - 44 + i * 10, lw, 5);
  }
  ctx.fillStyle = '#334155';
  ctx.fillRect(cx - 8, cy + 2, 16, 8);

  // Coffee mug
  ctx.fillStyle = '#fff';
  ctx.fillRect(cx + 88, cy - 14, 22, 22);
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 3;
  ctx.strokeRect(cx + 109, cy - 9, 7, 11);
}

export function renderScene(ctx, view, state, particles, time) {
  const { w, h, dpr } = view;
  ctx.save();
  ctx.scale(dpr, dpr);

  if (particles.shake > 0.1) {
    const sx = (Math.random() - 0.5) * particles.shake * 2;
    const sy = (Math.random() - 0.5) * particles.shake * 2;
    ctx.translate(sx, sy);
  }

  const rank = getCurrentRank(state);
  drawRoom(ctx, w, h, time, rank);

  const cx = w * 0.5;
  const cy = h * 0.66;
  drawDeskAndCharacter(ctx, cx, cy, time, state.typingTimer > 0);
  drawParticles(ctx, particles);

  // Office badge bottom-left
  ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
  ctx.beginPath();
  ctx.roundRect(16, h - 46, 250, 32, 8);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`🏢 ${rank.office} · Clique pour brainstormer`, 26, h - 26);

  if (particles.flash > 0.01) {
    ctx.fillStyle = `rgba(255, 255, 255, ${particles.flash})`;
    ctx.fillRect(0, 0, w, h);
  }
  ctx.restore();
}
