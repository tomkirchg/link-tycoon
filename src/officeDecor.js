import { getOfficeArt, getCoverTransform, drawCoverImage } from './artLoader.js';
import { drawProceduralOffice } from './officeProps.js';

let currentRankId = -1, prevRankId = -1, transitionT = 1;
const _box = { dx: 0, dy: 0, dw: 0, dh: 0 }, _glows = new Map();
const mapX = (u) => _box.dx + u * _box.dw, mapY = (v) => _box.dy + v * _box.dh;

function getSoftGlow(key, rgb) {
  let c = _glows.get(key);
  if (c) return c;
  c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d'), grad = g.createRadialGradient(64, 64, 2, 64, 64, 62);
  grad.addColorStop(0, `rgba(${rgb},0.9)`); grad.addColorStop(0.5, `rgba(${rgb},0.35)`); grad.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = grad; g.fillRect(0, 0, 128, 128); _glows.set(key, c); return c;
}

function drawGlowOval(ctx, key, rgb, x, y, rx, ry, alpha) {
  ctx.save(); ctx.translate(x, y); ctx.scale(1, ry / rx);
  ctx.globalAlpha = alpha; ctx.drawImage(getSoftGlow(key, rgb), -rx, -rx, rx * 2, rx * 2); ctx.restore();
}

function drawSparkle(ctx, x, y, r, alpha, color) {
  if (alpha <= 0.03) return;
  ctx.globalAlpha = alpha; ctx.fillStyle = color; ctx.beginPath();
  ctx.moveTo(x, y - r); ctx.lineTo(x + r * 0.25, y - r * 0.25); ctx.lineTo(x + r, y); ctx.lineTo(x + r * 0.25, y + r * 0.25);
  ctx.lineTo(x, y + r); ctx.lineTo(x - r * 0.25, y + r * 0.25); ctx.lineTo(x - r, y); ctx.lineTo(x - r * 0.25, y - r * 0.25);
  ctx.closePath(); ctx.fill();
}

function drawRankOverlay(ctx, time, rankId) {
  ctx.save();
  if (rankId === 0) {
    ctx.save(); ctx.beginPath();
    ctx.moveTo(mapX(0.68), mapY(0.13)); ctx.lineTo(mapX(0.84), mapY(0.08));
    ctx.lineTo(mapX(0.91), mapY(0.45)); ctx.lineTo(mapX(0.73), mapY(0.43)); ctx.closePath(); ctx.clip();
    ctx.strokeStyle = 'rgba(203,213,225,0.55)'; ctx.lineWidth = 1.4;
    for (let i = 0; i < 20; i++) {
      const rx = mapX(0.68 + ((i * 0.037 + time * 0.05) % 0.24)), ry = mapY(0.06 + ((i * 0.083 + time * 0.42) % 0.44));
      ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 5, ry + 15); ctx.stroke();
    }
    ctx.restore();
    ctx.globalCompositeOperation = 'screen';
    drawGlowOval(ctx, 'lamp0', '251,146,60', mapX(0.79), mapY(0.57), _box.dw * 0.11, _box.dh * 0.13, 0.34 + 0.09 * Math.sin(time * 2.6));
  } else if (rankId === 1) {
    ctx.globalCompositeOperation = 'screen';
    const flick = Math.sin(time * 23) > 0.96 ? 0.34 : 0.16 + Math.sin(time * 3.8) * 0.04;
    drawGlowOval(ctx, 'fl', '224,242,254', mapX(0.29), mapY(0.12), _box.dw * 0.14, _box.dh * 0.05, flick);
    drawGlowOval(ctx, 'fl', '224,242,254', mapX(0.68), mapY(0.10), _box.dw * 0.15, _box.dh * 0.05, flick * 0.92);
    drawGlowOval(ctx, 'fl', '224,242,254', mapX(0.42), mapY(0.24), _box.dw * 0.11, _box.dh * 0.035, flick * 0.65);
  } else if (rankId === 2) {
    ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = '#fef08a';
    for (let i = 0; i < 16; i++) {
      const u = 0.24 + ((i * 0.071 + Math.sin(time * 0.4 + i) * 0.03 + time * 0.008) % 0.58), v = 0.18 + ((i * 0.053 - time * 0.015 + 10) % 0.48);
      ctx.globalAlpha = 0.2 + 0.18 * Math.sin(time * 1.8 + i * 2.1); ctx.beginPath(); ctx.arc(mapX(u), mapY(v), 1.8 + (i % 3), 0, Math.PI * 2); ctx.fill();
    }
  } else if (rankId === 3) {
    ctx.globalCompositeOperation = 'screen';
    ctx.fillStyle = '#38bdf8'; ctx.globalAlpha = 0.10 + 0.05 * Math.sin(time * 2.8);
    ctx.fillRect(mapX(0.195), mapY(0.29), _box.dw * 0.172, _box.dh * 0.205);
    ctx.fillStyle = '#7dd3fc'; ctx.globalAlpha = 0.30;
    ctx.fillRect(mapX(0.198), mapY(0.295 + ((time * 0.10) % 0.192)), _box.dw * 0.166, 2.4);
    drawGlowOval(ctx, 'lamp3', '253,186,116', mapX(0.212), mapY(0.59), _box.dw * 0.075, _box.dh * 0.10, 0.32 + 0.07 * Math.sin(time * 2.4));
  } else if (rankId === 4) {
    ctx.globalCompositeOperation = 'screen';
    drawGlowOval(ctx, 'neon4', '236,72,153', mapX(0.355), mapY(0.35), _box.dw * 0.12, _box.dh * 0.17, 0.34 + 0.14 * Math.sin(time * 4.5));
  } else if (rankId === 5) {
    ctx.globalCompositeOperation = 'screen';
    ctx.save(); ctx.beginPath();
    ctx.rect(mapX(0.41), mapY(0.29), _box.dw * 0.08, _box.dh * 0.35);
    ctx.rect(mapX(0.53), mapY(0.26), _box.dw * 0.245, _box.dh * 0.40);
    ctx.rect(mapX(0.815), mapY(0.24), _box.dw * 0.145, _box.dh * 0.38); ctx.clip();
    for (let i = 0; i < 14; i++) {
      ctx.globalAlpha = 0.22 + 0.52 * Math.max(0, Math.sin(time * (1.8 + (i % 4) * 0.6) + i * 1.7));
      ctx.fillStyle = i % 3 === 0 ? '#38bdf8' : '#facc15';
      ctx.beginPath(); ctx.arc(mapX(0.42 + ((i * 0.043) % 0.52)), mapY(0.34 + ((i * 0.037) % 0.26)), 2.1 + (i % 2), 0, Math.PI * 2); ctx.fill();
    }
    const su = 0.40 + ((time * 0.09) % 0.65); ctx.globalAlpha = 0.09; ctx.fillStyle = '#bae6fd';
    ctx.beginPath(); ctx.moveTo(mapX(su), mapY(0.24)); ctx.lineTo(mapX(su + 0.055), mapY(0.24));
    ctx.lineTo(mapX(su - 0.04), mapY(0.66)); ctx.lineTo(mapX(su - 0.095), mapY(0.66)); ctx.closePath(); ctx.fill();
    ctx.restore();
    for (let i = 0; i < 4; i++) {
      const a = Math.max(0, Math.sin(time * 2.4 + i * 1.7));
      drawSparkle(ctx, mapX(0.03 + (i % 2) * 0.045), mapY(0.39 + i * 0.09), 4 + a * 5, a * 0.78, '#fef08a');
    }
  } else if (rankId === 6) {
    ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < 10; i++) {
      const a = Math.max(0, Math.sin(time * (2.6 + (i % 3)) + i * 1.9));
      drawSparkle(ctx, mapX(0.43 + (i % 5) * 0.035 + Math.sin(i * 3) * 0.01), mapY(0.11 + Math.floor(i / 5) * 0.11 + (i % 3) * 0.03), 5 + a * 6, a * 0.85, '#fef08a');
    }
  } else if (rankId >= 7) {
    ctx.globalCompositeOperation = 'screen';
    ctx.save(); ctx.beginPath();
    ctx.moveTo(mapX(0.36), mapY(0.54)); ctx.lineTo(mapX(0.37), mapY(0.34));
    ctx.lineTo(mapX(0.48), mapY(0.27)); ctx.lineTo(mapX(0.71), mapY(0.24));
    ctx.lineTo(mapX(0.83), mapY(0.34)); ctx.lineTo(mapX(0.85), mapY(0.38));
    ctx.quadraticCurveTo(mapX(0.60), mapY(0.42), mapX(0.41), mapY(0.56)); ctx.closePath(); ctx.clip();
    ctx.fillStyle = '#e0f2fe';
    for (let i = 0; i < 20; i++) {
      ctx.globalAlpha = 0.25 + 0.65 * Math.abs(Math.sin(time * 1.5 + i * 2.3));
      const sz = i % 4 === 0 ? 2.5 : 1.5;
      ctx.fillRect(mapX(0.37 + ((i * 0.047 + time * 0.004) % 0.46)), mapY(0.26 + ((i * 0.023) % 0.22)), sz, sz);
    }
    ctx.restore();
    drawGlowOval(ctx, 'earth', '56,189,248', mapX(0.62), mapY(0.49), _box.dw * 0.24, _box.dh * 0.16, 0.24 + 0.09 * Math.sin(time * 2.0));
  }
  ctx.restore();
}

export function drawOfficeEnvironment(ctx, w, h, time, rank, dt = 0.016) {
  const rId = rank?.id ?? 0;
  if (currentRankId === -1) currentRankId = rId;
  else if (rId !== currentRankId) { prevRankId = currentRankId; currentRankId = rId; transitionT = 0; }
  if (transitionT < 1) transitionT = Math.min(1, transitionT + Math.min(0.05, dt) * 1.25);
  const curImg = getOfficeArt(rId), prevImg = transitionT < 1 && prevRankId >= 0 ? getOfficeArt(prevRankId) : null;
  if (curImg) {
    if (prevImg && transitionT < 1) {
      drawCoverImage(ctx, prevImg, w, h, 1);
      drawCoverImage(ctx, curImg, w, h, transitionT * transitionT * (3 - 2 * transitionT));
    } else drawCoverImage(ctx, curImg, w, h, 1);
    getCoverTransform(curImg, w, h, _box);
    drawRankOverlay(ctx, time, rId);
  } else drawProceduralOffice(ctx, w, h, time, rank);
}
