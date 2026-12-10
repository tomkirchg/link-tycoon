import { getCurrentRank } from './state.js';
import { drawParticles } from './particles.js';
import { drawOfficeEnvironment, drawTeamMembers } from './officeDecor.js';
import { drawDraftHud } from './postDraft.js';
import { TEAM_MEMBERS } from './data/shopItems.js';

export function resizeCanvas(canvas) {
  const rect = canvas.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.max(1, Math.floor(rect.width * dpr));
  canvas.height = Math.max(1, Math.floor(rect.height * dpr));
  return { w: rect.width, h: rect.height, dpr };
}

function drawDeskAndCharacter(ctx, cx, cy, time, state, rank) {
  const typing = state.typingTimer > 0 || Boolean(state.activeDraft);
  const bob = Math.sin(time * (typing ? 16 : 3)) * (typing ? 3 : 2);
  const owned = state.ownedUpgrades || [];

  if (owned.includes('ringlight')) {
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.8)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx - 94, cy - 60, 18, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#475569';
    ctx.fillRect(cx - 96, cy - 42, 4, 52);
  }

  // Chair evolves: wooden -> office -> executive -> gold orbital throne
  const chairW = rank.id >= 6 ? 96 : rank.id >= 3 ? 84 : 72;
  ctx.fillStyle = rank.id >= 7 ? '#fbbf24' : rank.id >= 6 ? '#7f1d1d' : rank.id >= 4 ? '#312e81' : rank.id === 0 ? '#78716c' : '#1e293b';
  ctx.beginPath();
  ctx.roundRect(cx - chairW * 0.5, cy - 96, chairW, 102, rank.id >= 6 ? 20 : 12);
  ctx.fill();
  if (rank.id >= 7) {
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 3;
    ctx.stroke();
  }

  // Royal cape at Rank 7
  if (rank.id >= 7) {
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.roundRect(cx - 42, cy - 40 + bob * 0.4, 84, 56, 12);
    ctx.fill();
  }

  // Character outfit evolves across ranks
  ctx.fillStyle = rank.id >= 5 ? '#0f172a' : rank.id === 3 ? '#1e293b' : rank.accent;
  ctx.beginPath();
  ctx.roundRect(cx - 30, cy - 42 + bob * 0.5, 60, 56, 12);
  ctx.fill();
  if (rank.id === 1) {
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(cx - 5, cy - 30 + bob * 0.5, 10, 14);
  } else if (rank.id >= 3) {
    ctx.fillStyle = rank.id >= 6 ? '#fbbf24' : '#ef4444';
    ctx.fillRect(cx - 4, cy - 38 + bob * 0.5, 8, 28);
  }

  // Head, hair & accessories
  ctx.fillStyle = '#fde68a';
  ctx.beginPath();
  ctx.arc(cx, cy - 66 + bob, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.arc(cx, cy - 73 + bob, 21, Math.PI, 0);
  ctx.fill();
  if (rank.id >= 6) {
    ctx.fillStyle = '#020617';
    ctx.fillRect(cx - 15, cy - 71 + bob, 13, 8);
    ctx.fillRect(cx + 2, cy - 71 + bob, 13, 8);
  } else {
    ctx.fillRect(cx - 8, cy - 68 + bob, 4, 4);
    ctx.fillRect(cx + 4, cy - 68 + bob, 4, 4);
  }
  if (rank.id >= 7) {
    ctx.font = '26px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('👑', cx, cy - 92 + bob);
  }

  // Desk surface evolves: plywood -> white -> dark exec -> RGB startup -> glass -> gold marble
  const deskW = rank.id >= 5 ? 370 : rank.id === 0 ? 290 : 340;
  ctx.fillStyle = rank.id >= 6 ? '#f59e0b' : rank.id === 5 ? '#38bdf8' : rank.id >= 3 ? '#1e293b' : rank.id === 2 ? '#f8fafc' : '#b45309';
  ctx.fillRect(cx - deskW * 0.5, cy + 8, deskW, 18);
  if (rank.id === 4) {
    ctx.fillStyle = '#ec4899';
    ctx.fillRect(cx - deskW * 0.5, cy + 24, deskW, 4);
  }
  ctx.fillStyle = rank.id >= 6 ? '#b45309' : rank.id >= 3 ? '#0f172a' : '#78350f';
  ctx.fillRect(cx - deskW * 0.45, cy + 26, 16, 86);
  ctx.fillRect(cx + deskW * 0.45 - 16, cy + 26, 16, 86);

  // Monitor(s) evolve: small laptop -> dual -> ultrawide -> holographic
  const monW = rank.id >= 5 ? 168 : rank.id >= 3 ? 140 : rank.id === 0 ? 94 : 114;
  ctx.fillStyle = rank.id >= 7 ? '#fbbf24' : '#0f172a';
  ctx.fillRect(cx - monW / 2, cy - 58, monW, 62);
  ctx.fillStyle = typing ? '#38bdf8' : rank.accent;
  ctx.fillRect(cx - monW / 2 + 6, cy - 52, monW - 12, 50);
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  const shift = Math.floor((time * 4) % 3);
  for (let i = 0; i < 4; i++) {
    ctx.fillRect(cx - monW / 2 + 14, cy - 44 + i * 10, 32 + ((i + shift) % 3) * 22, 5);
  }
  ctx.fillStyle = '#334155';
  ctx.fillRect(cx - 8, cy + 2, 16, 8);

  // Coffee mug
  ctx.fillStyle = owned.includes('espresso') ? '#f59e0b' : '#fff';
  ctx.fillRect(cx + deskW * 0.28, cy - 14, 22, 22);
  ctx.strokeStyle = owned.includes('espresso') ? '#f59e0b' : '#fff';
  ctx.lineWidth = 3;
  ctx.strokeRect(cx + deskW * 0.28 + 21, cy - 9, 7, 11);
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
  drawTeamMembers(ctx, w, h, time, state.hiredTeam, TEAM_MEMBERS, Boolean(state.activeDraft));
  drawDeskAndCharacter(ctx, w * 0.5, h * 0.66, time, state, rank);
  drawParticles(ctx, particles);
  drawDraftHud(ctx, w, state);

  ctx.fillStyle = 'rgba(15, 23, 42, 0.8)';
  ctx.beginPath();
  ctx.roundRect(16, h - 46, 305, 32, 8);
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
