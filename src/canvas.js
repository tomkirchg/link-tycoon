import { getCurrentRank } from './state.js';
import { drawParticles } from './particles.js';
import { drawOfficeEnvironment, drawTeamMembers } from './officeDecor.js';
import { TEAM_MEMBERS } from './data/shopItems.js';

export function resizeCanvas(canvas) {
  const rect = canvas.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.max(1, Math.floor(rect.width * dpr));
  canvas.height = Math.max(1, Math.floor(rect.height * dpr));
  return { w: rect.width, h: rect.height, dpr };
}

function drawDeskAndCharacter(ctx, cx, cy, time, state, rank) {
  const typing = state.typingTimer > 0;
  const bob = Math.sin(time * (typing ? 16 : 3)) * (typing ? 3 : 2);
  const owned = state.ownedUpgrades || [];

  // Ring light halo if owned
  if (owned.includes('ringlight')) {
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.75)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx - 88, cy - 60, 18, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#475569';
    ctx.fillRect(cx - 90, cy - 42, 4, 52);
  }

  // Chair back (gold throne at Rank 7!)
  ctx.fillStyle = rank.id >= 7 ? '#f59e0b' : rank.id >= 4 ? '#312e81' : '#1e293b';
  ctx.beginPath();
  ctx.roundRect(cx - 40, cy - 92, 80, 98, 14);
  ctx.fill();

  // Character torso & head
  ctx.fillStyle = rank.id >= 5 ? '#0f172a' : rank.accent;
  ctx.beginPath();
  ctx.roundRect(cx - 30, cy - 42 + bob * 0.5, 60, 56, 12);
  ctx.fill();
  ctx.fillStyle = '#fde68a';
  ctx.beginPath();
  ctx.arc(cx, cy - 66 + bob, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.arc(cx, cy - 73 + bob, 21, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(cx - 8, cy - 68 + bob, 4, 4);
  ctx.fillRect(cx + 4, cy - 68 + bob, 4, 4);

  // Golden crown for Roi du Monde!
  if (rank.id >= 7) {
    ctx.font = '26px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('👑', cx, cy - 92 + bob);
  }

  // Desk (upgrades from wood -> glass/dark -> marble/gold)
  ctx.fillStyle = rank.id >= 6 ? '#f59e0b' : rank.id >= 3 ? '#1e293b' : '#b45309';
  ctx.fillRect(cx - 170, cy + 8, 340, 18);
  ctx.fillStyle = rank.id >= 6 ? '#b45309' : rank.id >= 3 ? '#0f172a' : '#92400e';
  ctx.fillRect(cx - 155, cy + 26, 16, 86);
  ctx.fillRect(cx + 139, cy + 26, 16, 86);

  // Monitor (ultrawide at Rank 3+)
  const monW = rank.id >= 3 ? 136 : 112;
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(cx - monW / 2, cy - 58, monW, 62);
  ctx.fillStyle = typing ? '#38bdf8' : rank.accent;
  ctx.fillRect(cx - monW / 2 + 6, cy - 52, monW - 12, 50);
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  const shift = Math.floor((time * 4) % 3);
  for (let i = 0; i < 4; i++) {
    ctx.fillRect(cx - monW / 2 + 14, cy - 44 + i * 10, 35 + ((i + shift) % 3) * 20, 5);
  }
  ctx.fillStyle = '#334155';
  ctx.fillRect(cx - 8, cy + 2, 16, 8);

  // Coffee mug
  ctx.fillStyle = owned.includes('espresso') ? '#f59e0b' : '#fff';
  ctx.fillRect(cx + 88, cy - 14, 22, 22);
  ctx.strokeStyle = owned.includes('espresso') ? '#f59e0b' : '#fff';
  ctx.lineWidth = 3;
  ctx.strokeRect(cx + 109, cy - 9, 7, 11);
}

export function renderScene(ctx, view, state, particles, time) {
  const { w, h, dpr } = view;
  ctx.save();
  ctx.scale(dpr, dpr);

  if (particles.shake > 0.1) {
    ctx.translate((Math.random() - 0.5) * particles.shake * 2, (Math.random() - 0.5) * particles.shake * 2);
  }

  const rank = getCurrentRank(state);
  drawOfficeEnvironment(ctx, w, h, time, rank);
  drawTeamMembers(ctx, w, h, time, state.hiredTeam, TEAM_MEMBERS);
  drawDeskAndCharacter(ctx, w * 0.5, h * 0.66, time, state, rank);
  drawParticles(ctx, particles);

  ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
  ctx.beginPath();
  ctx.roundRect(16, h - 46, 285, 32, 8);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`🏢 ${rank.office} · Équipe : ${(state.hiredTeam || []).length}`, 26, h - 26);

  if (particles.flash > 0.01) {
    ctx.fillStyle = `rgba(255, 255, 255, ${particles.flash})`;
    ctx.fillRect(0, 0, w, h);
  }
  ctx.restore();
}
