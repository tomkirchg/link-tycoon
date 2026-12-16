import { getOwnedMask, drawFloorRinglight, drawDeskUpgrades } from './deskPropsRenderer.js';

const INK = '#1e1b2e', SKIN = '#fed7aa', SKIN_SH = '#eab676', _mug = { x: 0, y: 0 };
const OUTFITS = ['#3b82f6', '#f1f5f9', '#4f46e5', '#334155', '#18181b', '#1e3a8a', '#0f172a', '#1c1917'];
const OUTFIT_SH = ['#2563eb', '#cbd5e1', '#3730a3', '#1e293b', '#09090b', '#172554', '#020617', '#0c0a09'];
const CHAIRS = ['#78716c', '#334155', '#92400e', '#1e293b', '#312e81', '#1e293b', '#7f1d1d', '#b45309'];
const DESK_TOP = ['#c2783e', '#d6a46d', '#f1f5f9', '#334155', '#1e293b', '#475569', '#f8fafc', '#292524'];
const DESK_LIP = ['#8c4d1f', '#9a6b3c', '#cbd5e1', '#1e293b', '#0f172a', '#1e293b', '#d4af37', '#b45309'];
const DESK_LEG = ['#6b3814', '#64748b', '#94a3b8', '#0f172a', '#09090b', '#0f172a', '#b45309', '#92400e'];
const RIM_COLS = ['#93c5fd', '#e0f2fe', '#fef08a', '#818cf8', '#fdba74', '#38bdf8', '#fde047', '#38bdf8'];

export const getDeskWidth = (id) => (id >= 5 ? 370 : id === 0 ? 310 : 340);
export function getMugAnchor(view) { _mug.x = view.w * 0.5 + 96; _mug.y = view.h * 0.66 - 18; return _mug; }

function drawChair(ctx, cx, cy, id, tap = 0) {
  const cw = id >= 6 ? 94 : id >= 3 ? 82 : 70;
  ctx.fillStyle = '#1e293b'; ctx.strokeStyle = INK; ctx.lineWidth = 1.8; ctx.fillRect(cx - 5, cy + 18, 10, 74);
  ctx.beginPath(); ctx.moveTo(cx - 32, cy + 94); ctx.lineTo(cx, cy + 86); ctx.lineTo(cx + 32, cy + 94); ctx.stroke();
  ctx.fillStyle = '#131c2e'; ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.roundRect(cx - 21, cy + 16, 12, 72, 4); ctx.roundRect(cx + 9, cy + 16, 12, 72 - tap * 0.5, 4); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#090d16'; ctx.beginPath(); ctx.ellipse(cx - 17, cy + 90, 9.5, 4.2, -0.08, 0, Math.PI * 2); ctx.ellipse(cx + 17, cy + 90 - tap, 9.5, 4.2, 0.08 - tap * 0.05, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(2,6,23,0.42)'; ctx.fillRect(cx - 23, cy + 16, 46, 20);
  ctx.fillStyle = CHAIRS[id] || '#1e293b'; ctx.strokeStyle = id >= 7 ? '#fbbf24' : INK; ctx.lineWidth = 1.9;
  ctx.beginPath(); ctx.roundRect(cx - cw * 0.5, cy - 98, cw, 98, id >= 6 ? 20 : 12); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.beginPath(); ctx.roundRect(cx + cw * 0.14, cy - 94, cw * 0.34, 90, 10); ctx.fill();
  if (id >= 4) { ctx.strokeStyle = id === 4 ? '#ec4899' : id >= 6 ? '#fbbf24' : '#38bdf8'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.roundRect(cx - cw * 0.42, cy - 91, cw * 0.84, 34, 8); ctx.stroke(); }
}

function drawHeroBody(ctx, cx, cy, bob, time, state, id, hasRing) {
  const by = cy - 42 + bob * 0.5, rim = RIM_COLS[id] || '#e0f2fe';
  if (id >= 7) {
    ctx.fillStyle = '#b91c1c'; ctx.strokeStyle = INK; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.roundRect(cx - 45, by - 4, 90, 56, 15); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fef3c7'; ctx.fillRect(cx - 41, by - 2, 82, 8);
  }
  ctx.fillStyle = OUTFITS[id] || '#3b82f6'; ctx.strokeStyle = INK; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.roundRect(cx - 30, by, 60, 48, 13); ctx.fill();
  ctx.fillStyle = OUTFIT_SH[id] || '#1e293b'; ctx.beginPath(); ctx.roundRect(cx + 8, by + 1, 21, 46, [0, 12, 12, 0]); ctx.fill();
  ctx.beginPath(); ctx.roundRect(cx - 30, by, 60, 48, 13); ctx.stroke();
  if (id === 0) {
    ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 1.8; ctx.beginPath();
    ctx.moveTo(cx - 8, by + 5); ctx.lineTo(cx - 9, by + 24); ctx.moveTo(cx + 8, by + 5); ctx.lineTo(cx + 9, by + 24); ctx.stroke();
  } else if (id === 1) {
    ctx.fillStyle = '#0ea5e9'; ctx.fillRect(cx - 4, by + 3, 8, 22);
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(cx - 10, by); ctx.lineTo(cx, by + 8); ctx.lineTo(cx + 10, by); ctx.fill();
  } else if (id === 2) { ctx.fillStyle = '#312e81'; ctx.fillRect(cx - 10, by - 3, 20, 9); }
  else if (id === 4) {
    ctx.strokeStyle = '#ec4899'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx - 18, by + 4); ctx.lineTo(cx - 14, by + 38); ctx.moveTo(cx + 18, by + 4); ctx.lineTo(cx + 14, by + 38); ctx.stroke();
    ctx.strokeStyle = '#22d3ee'; ctx.beginPath(); ctx.moveTo(cx - 9, by + 2); ctx.lineTo(cx, by + 14); ctx.lineTo(cx + 9, by + 2); ctx.stroke();
  } else if (id >= 3) {
    ctx.fillStyle = '#f8fafc'; ctx.beginPath(); ctx.moveTo(cx - 11, by); ctx.lineTo(cx, by + 18); ctx.lineTo(cx + 11, by); ctx.closePath(); ctx.fill();
    ctx.fillStyle = id >= 6 ? '#fbbf24' : id === 5 ? '#38bdf8' : '#ef4444'; ctx.beginPath();
    ctx.moveTo(cx - 4, by + 2); ctx.lineTo(cx + 4, by + 2); ctx.lineTo(cx + 2.5, by + 28); ctx.lineTo(cx, by + 33); ctx.lineTo(cx - 2.5, by + 28); ctx.closePath(); ctx.fill();
    if (id >= 6) { ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx - 16, by + 2); ctx.lineTo(cx - 6, by + 24); ctx.moveTo(cx + 16, by + 2); ctx.lineTo(cx + 6, by + 24); ctx.stroke(); }
  }
  const hx = cx + (state.caffeineOverdose ? Math.sin(time * 48) * 1.8 : 0), hy = cy - 67 + bob;
  ctx.fillStyle = SKIN_SH; ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.fillRect(hx - 6, hy + 18, 12, 10); ctx.strokeRect(hx - 6, hy + 18, 12, 10);
  ctx.fillStyle = SKIN; ctx.beginPath(); ctx.arc(hx - 21, hy + 1, 4.2, 0, Math.PI * 2); ctx.arc(hx + 21, hy + 1, 4.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(hx, hy, 21.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = SKIN_SH; ctx.beginPath(); ctx.arc(hx, hy, 21, -0.3, Math.PI * 0.62); ctx.arc(hx - 5, hy - 3, 21, Math.PI * 0.52, -0.22, true); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = rim; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(hx, hy, 19.5, Math.PI * 1.05, Math.PI * 1.48); ctx.stroke();
  ctx.strokeStyle = INK; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.arc(hx, hy, 21.5, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = id === 4 ? '#312e81' : '#1e293b'; ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(hx, hy - 6, 21, Math.PI * 1.06, -0.06);
  if (id === 0) { ctx.lineTo(hx + 10, hy - 10); ctx.lineTo(hx + 2, hy - 15); ctx.lineTo(hx - 7, hy - 8); }
  else if (id === 2 || id === 4) ctx.quadraticCurveTo(hx + 8, hy - 20, hx - 14, hy - 11);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  const blink = (time % 3.6) > 3.46 && !state.caffeineOverdose, tired = (state.energy ?? 100) < 20;
  const hype = Boolean(state.viralWave) || (state.algoStreak || 0) >= 3;
  if (id >= 6 && !tired) {
    ctx.fillStyle = '#020617'; ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.roundRect(hx - 15, hy - 5, 13, 8, 2); ctx.roundRect(hx + 2, hy - 5, 13, 8, 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(hx - 2, hy - 2); ctx.lineTo(hx + 2, hy - 2); ctx.stroke();
  } else if (blink) {
    ctx.strokeStyle = INK; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(hx - 11, hy - 1); ctx.lineTo(hx - 4, hy - 1); ctx.moveTo(hx + 4, hy - 1); ctx.lineTo(hx + 11, hy - 1); ctx.stroke();
  } else {
    const er = state.caffeineOverdose ? 4 : 3.1;
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(hx - 7.5, hy - 1.5, er + 1.1, 0, Math.PI * 2); ctx.arc(hx + 7.5, hy - 1.5, er + 1.1, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = hype ? '#f59e0b' : INK; ctx.beginPath(); ctx.arc(hx - 7.5, hy - 1.5, er * 0.72, 0, Math.PI * 2); ctx.arc(hx + 7.5, hy - 1.5, er * 0.72, 0, Math.PI * 2); ctx.fill();
    if (hasRing || hype) { ctx.fillStyle = '#fff'; ctx.fillRect(hx - 9, hy - 3.5, 2, 2); ctx.fillRect(hx + 6, hy - 3.5, 2, 2); }
    if (tired) {
      ctx.fillStyle = SKIN; ctx.fillRect(hx - 13, hy - 6.5, 26, 4.2);
      ctx.fillStyle = '#38bdf8'; ctx.beginPath(); ctx.arc(hx + 16, hy - 5 + ((time * 15) % 10), 2.3, 0, Math.PI * 2); ctx.fill();
    } else if (state.activeDraft) {
      ctx.strokeStyle = INK; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(hx - 12, hy - 8); ctx.lineTo(hx - 4, hy - 5.5); ctx.moveTo(hx + 12, hy - 8); ctx.lineTo(hx + 4, hy - 5.5); ctx.stroke();
    }
  }
  ctx.strokeStyle = INK; ctx.lineWidth = 1.7; ctx.beginPath();
  if (hype) ctx.arc(hx, hy + 6, 6.5, 0.1, Math.PI - 0.1);
  else if (tired) { ctx.moveTo(hx - 5, hy + 10); ctx.lineTo(hx + 5, hy + 9); }
  else ctx.arc(hx, hy + 6, 4.8, 0.2, Math.PI - 0.2);
  ctx.stroke();
  if (id >= 7) {
    ctx.fillStyle = '#fbbf24'; ctx.strokeStyle = '#78350f'; ctx.lineWidth = 1.5; ctx.beginPath();
    ctx.moveTo(hx - 14, hy - 22); ctx.lineTo(hx - 11, hy - 35); ctx.lineTo(hx - 4, hy - 27); ctx.lineTo(hx, hy - 38);
    ctx.lineTo(hx + 4, hy - 27); ctx.lineTo(hx + 11, hy - 35); ctx.lineTo(hx + 14, hy - 22); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
}

function drawArms(ctx, cx, cy, bob, time, id, typing) {
  const by = cy - 34 + bob * 0.5, tL = typing ? Math.abs(Math.sin(time * 22)) * 4.5 : 0, tR = typing ? Math.abs(Math.cos(time * 22)) * 4.5 : 0;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (let s = -1; s <= 1; s += 2) {
    const sx = cx + s * 25, ex = cx + s * 33, hx = cx + s * 15, hy = cy - 1 - (s < 0 ? tL : tR);
    ctx.strokeStyle = INK; ctx.lineWidth = 11.5; ctx.beginPath(); ctx.moveTo(sx, by); ctx.lineTo(ex, cy - 8); ctx.lineTo(hx, hy); ctx.stroke();
    ctx.strokeStyle = OUTFITS[id] || '#3b82f6'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(sx, by); ctx.lineTo(ex, cy - 8); ctx.lineTo(hx, hy); ctx.stroke();
    ctx.fillStyle = SKIN; ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.ellipse(hx, hy, 5.5, 3.8, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
}

export function drawAvatarAndDesk(ctx, view, state, rank, time) {
  const cx = view.w * 0.5, cy = view.h * 0.66, id = rank.id, deskW = getDeskWidth(id), half = deskW * 0.5, bHalf = half * 0.90;
  const mask = getOwnedMask(state.ownedUpgrades), typing = state.typingTimer > 0 || Boolean(state.activeDraft);
  const bob = Math.sin(time * (typing ? 15 : 2.8)) * (typing ? 2.4 : 1.6);
  const tap = (typing || state.caffeineOverdose) ? Math.max(0, Math.sin(time * (state.caffeineOverdose ? 22 : 12))) * 2.6 : 0;
  ctx.save();
  drawChair(ctx, cx, cy, id, tap);
  drawFloorRinglight(ctx, cx, cy, half, time, mask);
  drawHeroBody(ctx, cx, cy, bob, time, state, id, Boolean(mask & 1));
  const lx = cx - half * 0.86, rx = cx + half * 0.86 - 14;
  ctx.fillStyle = DESK_LEG[id] || '#78350f'; ctx.strokeStyle = INK; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.moveTo(lx, cy + 16); ctx.lineTo(lx + 14, cy + 16); ctx.lineTo(lx + 11, cy + 105); ctx.lineTo(lx + 2, cy + 105); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(rx, cy + 16); ctx.lineTo(rx + 14, cy + 16); ctx.lineTo(rx + 12, cy + 105); ctx.lineTo(rx + 3, cy + 105); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = DESK_TOP[id] || '#c2783e'; ctx.beginPath(); ctx.moveTo(cx - bHalf, cy - 14); ctx.lineTo(cx + bHalf, cy - 14); ctx.lineTo(cx + half, cy + 8); ctx.lineTo(cx - half, cy + 8); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.14)'; ctx.beginPath(); ctx.moveTo(cx - bHalf * 0.55, cy - 13); ctx.lineTo(cx - bHalf * 0.15, cy - 13); ctx.lineTo(cx - half * 0.32, cy + 7); ctx.lineTo(cx - half * 0.7, cy + 7); ctx.closePath(); ctx.fill();
  ctx.fillStyle = DESK_LIP[id] || '#8c4d1f'; ctx.beginPath(); ctx.roundRect(cx - half, cy + 8, deskW, 10, [0, 0, 4, 4]); ctx.fill(); ctx.stroke();
  if (id === 4) { ctx.fillStyle = '#ec4899'; ctx.fillRect(cx - half + 6, cy + 15, deskW - 12, 2.5); }
  ctx.fillStyle = 'rgba(15,23,42,0.72)'; ctx.beginPath(); ctx.roundRect(cx - 44, cy - 7, 88, 13, 3); ctx.fill();
  ctx.fillStyle = '#1e293b'; ctx.strokeStyle = INK; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.roundRect(cx - 30, cy - 4, 60, 8, 2); ctx.fill(); ctx.stroke();
  const mx = cx - 98;
  ctx.fillStyle = 'rgba(15, 23, 42, 0.26)'; ctx.beginPath(); ctx.ellipse(mx + 30.5, cy + 1, 17, 4.8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#334155'; ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.ellipse(mx + 29, cy - 1, 14, 4, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillRect(mx + 26, cy - 12, 6, 11); ctx.strokeRect(mx + 26, cy - 12, 6, 11);
  ctx.fillStyle = id >= 7 ? '#d97706' : '#0f172a'; ctx.beginPath(); ctx.moveTo(mx, cy - 49); ctx.lineTo(mx + 58, cy - 42); ctx.lineTo(mx + 58, cy - 5); ctx.lineTo(mx, cy - 2); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = typing ? '#0284c7' : rank.accent; ctx.beginPath(); ctx.moveTo(mx + 4, cy - 44); ctx.lineTo(mx + 54, cy - 38); ctx.lineTo(mx + 54, cy - 9); ctx.lineTo(mx + 4, cy - 6); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.85)'; const lnTick = Math.floor(time * 5);
  for (let i = 0; i < 4; i++) ctx.fillRect(mx + 8, cy - 37 + i * 7.5, 16 + ((i + lnTick) % 3) * 9, 3);
  drawDeskUpgrades(ctx, cx, cy, deskW, time, mask);
  drawArms(ctx, cx, cy, bob, time, id, typing);
  const mugCol = (mask & 2) ? '#f59e0b' : '#f8fafc';
  ctx.fillStyle = 'rgba(15, 23, 42, 0.26)'; ctx.beginPath(); ctx.ellipse(cx + 97, cy + 3.5, 13, 3.6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = mugCol; ctx.strokeStyle = INK; ctx.lineWidth = 1.7; ctx.beginPath(); ctx.roundRect(cx + 87, cy - 18, 18, 21, 3); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = mugCol; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.arc(cx + 106, cy - 7, 4.5, -Math.PI * 0.5, Math.PI * 0.5); ctx.stroke();
  ctx.restore();
}
