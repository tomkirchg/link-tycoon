import { getEmblemArt } from './artLoader.js';
import { t } from './i18n.js';

const CEREMONY_DUR = 2.4;
const CONFETTI_COLS = ['#fde047', '#38bdf8', '#f472b6', '#4ade80', '#fb923c', '#ffffff'];
const CONFETTI = Array.from({ length: 28 }, (_, i) => ({
  u: 0.12 + ((i * 0.197) % 0.76), y0: -0.06 - (i % 5) * 0.07,
  vx: ((i % 7) - 3) * 18, vy: 120 + (i % 5) * 34,
  spin: (i % 2 === 0 ? 1 : -1) * (3.5 + (i % 4) * 1.4), flip: 4.5 + (i % 5) * 1.3,
  ph: i * 1.13, w: 7 + (i % 3) * 2, h: 4 + (i % 2) * 2, col: CONFETTI_COLS[i % CONFETTI_COLS.length],
}));
const rankUpFx = { active: false, t: 0, title: '', office: '' };
let _bugHalo = null, _sparkHalo = null, _sunburst = null;

function makeOrbHalo(rgb) {
  const c = document.createElement('canvas'); c.width = c.height = 96;
  const g = c.getContext('2d'), grad = g.createRadialGradient(48, 48, 8, 48, 48, 46);
  grad.addColorStop(0, `rgba(${rgb},0.85)`); grad.addColorStop(0.55, `rgba(${rgb},0.42)`); grad.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = grad; g.fillRect(0, 0, 96, 96); return c;
}

function getSunburst() {
  if (_sunburst) return _sunburst;
  const s = 520, h = s * 0.5, c = document.createElement('canvas'); c.width = c.height = s;
  const g = c.getContext('2d'); g.translate(h, h);
  for (let i = 0; i < 12; i++) {
    g.rotate(Math.PI / 6);
    const rg = g.createLinearGradient(0, 0, 0, -h);
    rg.addColorStop(0, 'rgba(253,224,71,0.52)'); rg.addColorStop(1, 'rgba(253,224,71,0)');
    g.fillStyle = rg; g.beginPath(); g.moveTo(-7, 0); g.lineTo(-32, -h); g.lineTo(32, -h); g.lineTo(7, 0); g.closePath(); g.fill();
  }
  return (_sunburst = c);
}

export function triggerRankUpFx(rank) {
  if (!rank) return;
  rankUpFx.active = true; rankUpFx.t = 0;
  rankUpFx.title = rank.title || t('ui.canvas.rankUpFallback');
  rankUpFx.office = rank.office || '';
}

function drawDraftTargets(ctx, targets, time) {
  if (!targets || !targets.length) return;
  if (!_bugHalo) _bugHalo = makeOrbHalo('239,68,68');
  if (!_sparkHalo) _sparkHalo = makeOrbHalo('250,204,21');
  ctx.save(); ctx.font = '18px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (let i = 0; i < targets.length; i++) {
    const tItem = targets[i], isBug = (tItem.type || tItem.kind) === 'bug', r = tItem.r || tItem.radius || 22;
    const pulse = 1 + Math.sin(time * (isBug ? 10 : 7) + i) * 0.08, rp = (time * (isBug ? 1.8 : 1.3) + i * 0.3) % 1;
    ctx.save(); ctx.translate(tItem.x, tItem.y); ctx.scale(pulse, pulse);
    ctx.globalAlpha = 1 - rp; ctx.strokeStyle = isBug ? '#ef4444' : '#facc15'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(0, 0, r + rp * 16, 0, Math.PI * 2); ctx.stroke();
    ctx.globalAlpha = 0.92; const hr = r * 1.6;
    ctx.drawImage(isBug ? _bugHalo : _sparkHalo, -hr, -hr, hr * 2, hr * 2);
    ctx.globalAlpha = 1; ctx.fillStyle = isBug ? '#450a0a' : '#1e1b4b';
    ctx.strokeStyle = isBug ? '#f87171' : '#fde047'; ctx.lineWidth = 2.8;
    ctx.beginPath(); ctx.arc(0, 0, r * 0.84, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    if (tItem.life > 0 && tItem.maxLife > 0) {
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(0, 0, r * 0.98, -Math.PI * 0.5, -Math.PI * 0.5 + Math.PI * 2 * (tItem.life / tItem.maxLife)); ctx.stroke();
    }
    ctx.fillStyle = '#ffffff'; ctx.fillText(isBug ? '🐛' : '⚡', 0, 1);
    ctx.restore();
  }
  ctx.restore();
}

function drawRankUpCeremony(ctx, view, time) {
  const { w, h } = view, elT = rankUpFx.t, p = elT / CEREMONY_DUR;
  const fade = p < 0.14 ? p / 0.14 : p > 0.78 ? Math.max(0, (1 - p) / 0.22) : 1;
  const cx = w * 0.5, cy = h * 0.36;
  ctx.save();
  ctx.fillStyle = 'rgba(2,6,23,0.48)'; ctx.globalAlpha = fade; ctx.fillRect(0, 0, w, h);
  const sunSz = Math.max(w, h) * 0.96;
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(time * 0.45); ctx.globalCompositeOperation = 'screen';
  ctx.drawImage(getSunburst(), -sunSz * 0.5, -sunSz * 0.5, sunSz, sunSz); ctx.restore();
  const dT = Math.min(1, elT / 0.55);
  const el = dT === 1 ? 1 : 1 - Math.pow(2, -10 * dT) * Math.cos((dT * 10 - 0.75) * 2.1);
  const cR = 54 * Math.max(0.2, el), emb = getEmblemArt();
  ctx.save(); ctx.translate(cx, cy - 28 + (1 - el) * -40);
  ctx.beginPath(); ctx.arc(0, 0, cR + 4, 0, Math.PI * 2); ctx.fillStyle = '#fbbf24'; ctx.fill();
  ctx.beginPath(); ctx.arc(0, 0, cR, 0, Math.PI * 2); ctx.clip();
  if (emb) ctx.drawImage(emb, -cR, -cR, cR * 2, cR * 2);
  else { ctx.fillStyle = '#1e3a8a'; ctx.fillRect(-cR, -cR, cR * 2, cR * 2); }
  ctx.restore();
  const bw = Math.min(390, w - 36), by = cy + 44;
  ctx.fillStyle = 'rgba(15,23,42,0.94)'; ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.roundRect(cx - bw * 0.5, by, bw, 68, 14); ctx.fill(); ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fde047'; ctx.font = '800 11px sans-serif'; ctx.fillText(t('ui.canvas.rankUpBanner'), cx, by + 16);
  ctx.fillStyle = '#ffffff'; ctx.font = '800 18px sans-serif'; ctx.fillText(rankUpFx.title, cx, by + 37);
  ctx.fillStyle = '#93c5fd'; ctx.font = '600 11px sans-serif'; ctx.fillText(`🏢 ${rankUpFx.office}`, cx, by + 56);
  for (let i = 0; i < CONFETTI.length; i++) {
    const c = CONFETTI[i], x = w * c.u + c.vx * elT + Math.sin(elT * 3.2 + c.ph) * 22, y = h * c.y0 + c.vy * elT + 48 * elT * elT;
    if (y > h + 20) continue;
    ctx.save(); ctx.translate(x, y); ctx.rotate(elT * c.spin + c.ph); ctx.scale(Math.cos(elT * c.flip + c.ph), 1);
    ctx.fillStyle = c.col; ctx.fillRect(-c.w * 0.5, -c.h * 0.5, c.w, c.h); ctx.restore();
  }
  ctx.restore();
}

export function drawFxOverlay(ctx, view, state, rank, time, dt) {
  if (state.activeDraft?.targets) drawDraftTargets(ctx, state.activeDraft.targets, time);
  if (rankUpFx.active) {
    rankUpFx.t += dt;
    if (rankUpFx.t >= CEREMONY_DUR) rankUpFx.active = false;
    else drawRankUpCeremony(ctx, view, time);
  }
}
