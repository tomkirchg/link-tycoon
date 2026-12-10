import { TEAM_MEMBERS } from './data/shopItems.js';
import { spawnDevBubble } from './particles.js';
import { playBubblePop } from './audio.js';

const PHASES = ['📝 Brouillon & Storytelling', '🎨 Buzzwords & Hook', '🚀 Polish & Algorithme'];

export function getTeamSlots(w, h) {
  return [
    { x: w * 0.16, y: h * 0.68 }, { x: w * 0.84, y: h * 0.68 },
    { x: w * 0.12, y: h * 0.82 }, { x: w * 0.88, y: h * 0.82 },
    { x: w * 0.27, y: h * 0.84 }, { x: w * 0.73, y: h * 0.84 },
  ];
}

export function startDraft(config, state) {
  if (state.activeDraft || state.energy < 20) return false;
  state.energy -= 20;
  const duration = (state.hiredTeam || []).includes('cho') ? 4.4 : 5.5;
  const memberTimers = {};
  (state.hiredTeam || []).forEach((id, idx) => { memberTimers[id] = 0.25 + (idx % 4) * 0.22; });
  state.activeDraft = {
    config, elapsed: 0, duration, qualityPts: 0, hypePts: 0, teamContrib: 0,
    playerTimer: 0.3, memberTimers, clickBoosts: 0, pulseQ: 0, pulseH: 0,
  };
  return true;
}

export function boostDraft(state, particles, view, x, y) {
  const d = state.activeDraft;
  if (!d || d.clickBoosts >= 6) return false;
  d.clickBoosts += 1;
  d.elapsed = Math.min(d.duration - 0.05, d.elapsed + 0.18);
  const isQ = d.clickBoosts % 2 === 1;
  if (isQ) { d.qualityPts += 1; d.pulseQ = 1; } else { d.hypePts += 1; d.pulseH = 1; }
  spawnDevBubble(particles, x, y, view.w * 0.5 + (isQ ? -62 : 62), 46, isQ ? '💡+1' : '🔥+1', isQ ? '#2563eb' : '#ea580c');
  playBubblePop(isQ ? 'quality' : 'hype');
  return true;
}

function addContribution(d, particles, sx, sy, view, type, power, fromTeam) {
  const crit = Math.random() < 0.14;
  const val = crit ? Math.ceil(power * 1.6) : power;
  const pickQ = type === 'quality' || (type === 'both' && Math.random() < 0.5);
  if (pickQ) { d.qualityPts += val; d.pulseQ = 1; } else { d.hypePts += val; d.pulseH = 1; }
  if (fromTeam) d.teamContrib += val;
  const tx = view.w * 0.5 + (pickQ ? -62 : 62);
  const label = crit ? `✨+${val}` : pickQ ? `💡+${val}` : `🔥+${val}`;
  const color = crit ? '#d97706' : pickQ ? '#2563eb' : '#ea580c';
  spawnDevBubble(particles, sx, sy, tx, 46, label, color);
  playBubblePop(crit ? 'crit' : pickQ ? 'quality' : 'hype');
}

export function tickDraft(state, particles, view, dt, onComplete) {
  const d = state.activeDraft;
  if (!d) return;
  d.elapsed += dt;
  d.pulseQ = Math.max(0, d.pulseQ - dt * 4);
  d.pulseH = Math.max(0, d.pulseH - dt * 4);
  state.typingTimer = 0.25;

  d.playerTimer -= dt;
  if (d.playerTimer <= 0) {
    d.playerTimer = 0.85;
    const owned = state.ownedUpgrades || [];
    const bonus = (owned.includes('ringlight') ? 1 : 0) + (owned.includes('gpt99') ? 1 : 0) + (owned.includes('satellite') ? 2 : 0);
    const base = 2 + Math.floor(state.rankIndex / 3) + bonus;
    const type = d.elapsed < d.duration * 0.55 ? 'quality' : 'hype';
    addContribution(d, particles, view.w * 0.5, view.h * 0.54, view, type, base, false);
  }

  const slots = getTeamSlots(view.w, view.h);
  const hired = state.hiredTeam || [];
  for (let i = 0; i < hired.length; i++) {
    const id = hired[i];
    const m = TEAM_MEMBERS.find((x) => x.id === id);
    if (!m || !m.contrib) continue;
    if (d.memberTimers[id] === undefined) d.memberTimers[id] = 0.5;
    d.memberTimers[id] -= dt;
    if (d.memberTimers[id] <= 0) {
      d.memberTimers[id] = m.contrib.rate * (0.85 + Math.random() * 0.3);
      const slot = slots[i % slots.length];
      addContribution(d, particles, slot.x, slot.y - 46, view, m.contrib.type, m.contrib.power, true);
    }
  }

  if (d.elapsed >= d.duration) {
    const finished = { ...d };
    state.activeDraft = null;
    if (onComplete) onComplete(finished);
  }
}

export function drawDraftHud(ctx, w, state) {
  const d = state.activeDraft;
  if (!d) return;
  const pct = Math.min(1, d.elapsed / d.duration);
  const bw = Math.min(310, w - 32);
  const bx = (w - bw) * 0.5;
  const by = 14;

  ctx.save();
  ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
  ctx.beginPath();
  ctx.roundRect(bx, by, bw, 74, 12);
  ctx.fill();
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(PHASES[Math.min(2, Math.floor(pct * 3))], bx + 12, by + 20);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#93c5fd';
  ctx.fillText(`${Math.round(pct * 100)}%`, bx + bw - 12, by + 20);

  ctx.fillStyle = '#334155';
  ctx.beginPath();
  ctx.roundRect(bx + 12, by + 27, bw - 24, 8, 4);
  ctx.fill();
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.roundRect(bx + 12, by + 27, Math.max(6, (bw - 24) * pct), 8, 4);
  ctx.fill();

  drawStatBadge(ctx, w * 0.5 - 64, by + 54, `💡 Qualité ${d.qualityPts}`, '#2563eb', 1 + d.pulseQ * 0.14);
  drawStatBadge(ctx, w * 0.5 + 64, by + 54, `🔥 Hype ${d.hypePts}`, '#ea580c', 1 + d.pulseH * 0.14);
  ctx.restore();
}

function drawStatBadge(ctx, cx, cy, text, bg, scale) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.roundRect(-56, -12, 112, 24, 12);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 11px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 0, 1);
  ctx.restore();
}
