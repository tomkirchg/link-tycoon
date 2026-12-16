import { TEAM_MEMBERS } from './data/shopItems.js';
import { drawBotFarm, drawChoBallAndLegs, drawArchetypeUpper, drawArchetypeArmsAndProp } from './teamArchetypes.js';

const INK = '#1e1b2e';
const TEAM_BY_ID = new Map(TEAM_MEMBERS.map((m) => [m.id, m]));
// Floor-safe perspective slots (y = 0 is true floor contact; front-left clears badge x<280, y>h-48)
const SLOT_RATIOS = [
  { u: 0.72, v: 0.77, front: false }, { u: 0.31, v: 0.77, front: false },
  { u: 0.85, v: 0.86, front: true },  { u: 0.25, v: 0.87, front: true },
  { u: 0.74, v: 0.89, front: true },  { u: 0.37, v: 0.89, front: true },
  { u: 0.81, v: 0.75, front: false }, { u: 0.21, v: 0.75, front: false },
];
const _cache = { w: 0, h: 0, coords: SLOT_RATIOS.map(() => ({ x: 0, y: 0, front: false })) };
let _aoSprite = null;

function getTeamAo() {
  if (_aoSprite) return _aoSprite;
  const c = document.createElement('canvas'); c.width = c.height = 96;
  const g = c.getContext('2d'), grad = g.createRadialGradient(48, 48, 4, 48, 48, 46);
  grad.addColorStop(0, 'rgba(2, 6, 23, 0.56)');
  grad.addColorStop(0.55, 'rgba(2, 6, 23, 0.24)');
  grad.addColorStop(1, 'rgba(2, 6, 23, 0)');
  g.fillStyle = grad; g.fillRect(0, 0, 96, 96);
  return (_aoSprite = c);
}

export function getTeamSlotCoords(w, h, index) {
  if (_cache.w !== w || _cache.h !== h) {
    _cache.w = w; _cache.h = h;
    for (let i = 0; i < SLOT_RATIOS.length; i++) {
      _cache.coords[i].x = w * SLOT_RATIOS[i].u;
      _cache.coords[i].y = h * SLOT_RATIOS[i].v;
      _cache.coords[i].front = SLOT_RATIOS[i].front;
    }
  }
  return _cache.coords[index % _cache.coords.length];
}

function drawChairAndLegs(ctx) {
  ctx.fillStyle = '#334155'; ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.roundRect(-18, -62, 36, 36, 8); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#1e293b'; ctx.fillRect(-3, -26, 6, 22);
  ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(-14, -2); ctx.lineTo(0, -6); ctx.lineTo(14, -2); ctx.stroke();
}

const MINI_TOP = ['#a16207', '#94a3b8', '#b45309', '#475569', '#9a3412', '#334155', '#e2d2b5', '#1e293b'];
const MINI_LIP = ['#713f12', '#64748b', '#78350f', '#1e293b', '#7c2d12', '#0f172a', '#b45309', '#d97706'];

function drawMiniDesk(ctx, active, rankId = 0) {
  ctx.fillStyle = '#334155'; ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
  ctx.fillRect(-26, -24, 5, 24); ctx.strokeRect(-26, -24, 5, 24);
  ctx.fillRect(21, -24, 5, 24); ctx.strokeRect(21, -24, 5, 24);
  ctx.fillStyle = MINI_TOP[rankId] || '#64748b';
  ctx.beginPath(); ctx.moveTo(-27, -33); ctx.lineTo(27, -33); ctx.lineTo(31, -26); ctx.lineTo(-31, -26); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = MINI_LIP[rankId] || '#475569';
  ctx.fillRect(-31, -26, 62, 4.5); ctx.strokeRect(-31, -26, 62, 4.5);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.28)'; ctx.beginPath(); ctx.ellipse(0, -30, 14, 3, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#0f172a';
  ctx.beginPath(); ctx.roundRect(-12, -45, 24, 14, 2.5); ctx.fill(); ctx.stroke();
  ctx.fillStyle = active ? '#38bdf8' : '#334155';
  ctx.fillRect(-10, -43, 20, 10);
}

function drawPopBurst(ctx, recoil) {
  if (recoil <= 0.05) return;
  const r = 10 + (1 - recoil) * 16;
  ctx.save(); ctx.globalAlpha = recoil * 0.9;
  ctx.strokeStyle = '#fde047'; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.arc(0, -88, r, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
}

function drawMember(ctx, m, slot, scale, time, active, recoil, idx, rankId) {
  const phase = idx * 1.17;
  const popY = recoil > 0.01 ? Math.sin(recoil * Math.PI) : 0;
  const sx = 1 + popY * 0.12, sy = 1 - popY * 0.08;
  ctx.save();
  ctx.translate(slot.x, slot.y);
  ctx.scale(scale, scale);

  // True elliptical AO shadow on floor y = 0
  ctx.save(); ctx.scale(1, 0.27);
  ctx.drawImage(getTeamAo(), -38, -38, 76, 76);
  ctx.restore();

  if (m.id === 'botfarm') {
    ctx.scale(1 + popY * 0.05, 1 - popY * 0.04);
    drawBotFarm(ctx, time, active);
    drawPopBurst(ctx, recoil);
    ctx.restore();
    return;
  }

  const bob = Math.sin(time * (active ? 14 : 3.8) + phase) * (m.id === 'cho' ? 3.5 : active ? 2.2 : 1.1);
  if (m.id === 'cho') {
    ctx.scale(sx, sy);
    drawChoBallAndLegs(ctx, bob);
    ctx.translate(0, bob);
    drawArchetypeUpper(ctx, m, time, active, phase, rankId);
    drawArchetypeArmsAndProp(ctx, m, time, active);
    drawPopBurst(ctx, recoil);
    ctx.restore();
    return;
  }
  // Seated teammate: chair -> cel-shaded body -> 3/4 mini-desk grounded at y=0 -> arms/prop
  drawChairAndLegs(ctx);
  ctx.save();
  ctx.scale(sx, sy);
  ctx.translate(0, bob - popY * 5);
  drawArchetypeUpper(ctx, m, time, active, phase, rankId);
  ctx.restore();
  drawMiniDesk(ctx, active, rankId);
  ctx.save();
  ctx.scale(sx, sy);
  ctx.translate(0, bob - popY * 5);
  drawArchetypeArmsAndProp(ctx, m, time, active);
  ctx.restore();
  drawPopBurst(ctx, recoil);
  ctx.restore();
}

function drawLayer(ctx, view, state, elapsed, frontLayer) {
  const hired = state.hiredTeam;
  if (!hired || !hired.length) return;
  const active = Boolean(state.activeDraft && !state.activeDraft.waitingForStage);
  const timers = state.activeDraft?.memberTimers;
  const scale = frontLayer ? 0.98 : 0.78, rankId = state.rankIndex || 0;
  for (let i = 0; i < hired.length; i++) {
    const slot = getTeamSlotCoords(view.w, view.h, i);
    if (slot.front !== frontLayer) continue;
    const id = hired[i];
    const m = TEAM_BY_ID.get(id) || { id, color: '#38bdf8' };
    let recoil = 0;
    if (active && timers && m.contrib && timers[id] !== undefined) {
      const ratio = timers[id] / m.contrib.rate;
      if (ratio > 0.72) recoil = Math.min(1, (ratio - 0.72) / 0.28);
    }
    drawMember(ctx, m, slot, scale, elapsed, active, recoil, i, rankId);
  }
}

export function drawBackTeam(ctx, view, state, elapsed) { drawLayer(ctx, view, state, elapsed, false); }
export function drawFrontTeam(ctx, view, state, elapsed) { drawLayer(ctx, view, state, elapsed, true); }
