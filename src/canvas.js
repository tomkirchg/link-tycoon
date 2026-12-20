import { getCurrentRank } from './state.js';
import { getEmblemArt } from './artLoader.js';
import { drawOfficeEnvironment } from './officeDecor.js';
import { drawAtmosphericLighting, drawDeskContactShadows, drawDeskDynamicGlow, drawCinematicVignette } from './lighting.js';
import { drawAvatarAndDesk, getDeskWidth, getMugAnchor } from './avatarRenderer.js';
import { drawBackTeam, drawFrontTeam } from './teamRenderer.js';
import { drawParticles } from './particles.js';
import { drawDraftHud } from './draftHud.js';
import { drawFxOverlay, triggerRankUpFx } from './fxOverlay.js';
import { getRankTheme, UI_FONT_FAMILY } from './uiTheme.js';
import { getLang } from './i18n.js';

export { getMugAnchor, triggerRankUpFx };

const _badge = { rankId: -1, teamCount: -1, lang: '', text: '', width: 200 };

export function resizeCanvas(canvas) {
  const rect = canvas.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.max(1, Math.floor(rect.width * dpr));
  canvas.height = Math.max(1, Math.floor(rect.height * dpr));
  return { w: rect.width, h: rect.height, dpr };
}

function drawOfficeBadge(ctx, h, rank, teamCount) {
  const theme = getRankTheme(rank.id);
  const lang = getLang();
  ctx.save();
  ctx.font = `700 11.5px ${UI_FONT_FAMILY}`;
  if (_badge.rankId !== rank.id || _badge.teamCount !== teamCount || _badge.lang !== lang) {
    _badge.rankId = rank.id;
    _badge.teamCount = teamCount;
    _badge.lang = lang;
    _badge.text = `${rank.office} · 🧑‍💼 ${teamCount}`;
    _badge.width = Math.min(268, Math.max(176, Math.ceil(ctx.measureText(_badge.text).width) + 46));
  }
  const bx = 14, by = h - 42, bw = _badge.width, bh = 28;
  ctx.fillStyle = theme.canvasPill;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.lineWidth = 1.15;
  ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 10); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
  ctx.beginPath(); ctx.roundRect(bx + 1, by + 1, bw - 2, bh * 0.45, [9, 9, 3, 3]); ctx.fill();

  // Rank accent left strip
  ctx.fillStyle = theme.accent;
  ctx.beginPath(); ctx.roundRect(bx + 1.5, by + 4, 3.5, bh - 8, 2); ctx.fill();

  // Tiny circular clipped emblem crest
  const emb = getEmblemArt(), ex = bx + 19, ey = by + bh * 0.5, er = 8.5;
  ctx.save();
  ctx.beginPath(); ctx.arc(ex, ey, er, 0, Math.PI * 2); ctx.clip();
  if (emb) ctx.drawImage(emb, ex - er, ey - er, er * 2, er * 2);
  else { ctx.fillStyle = theme.ctaStart; ctx.fillRect(ex - er, ey - er, er * 2, er * 2); }
  ctx.restore();
  ctx.strokeStyle = theme.accent; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.arc(ex, ey, er, 0, Math.PI * 2); ctx.stroke();

  ctx.fillStyle = '#eef2f8';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(_badge.text, bx + 34, ey + 0.5, bw - 42);
  ctx.restore();
}

export function renderScene(ctx, view, state, particles, time, dt = 0.016) {
  const { w, h, dpr } = view;
  const safeDt = Math.min(0.05, Math.max(0, dt));

  ctx.save();
  ctx.scale(dpr, dpr);

  if (particles.shake > 0.1) {
    ctx.translate(
      (Math.random() - 0.5) * particles.shake * 2,
      (Math.random() - 0.5) * particles.shake * 2,
    );
  }

  const rank = getCurrentRank(state);
  const cx = w * 0.5;
  const cy = h * 0.66;
  const deskW = getDeskWidth(rank.id);

  // 1. Bespoke office illustration + crossfade + clipped live overlays
  drawOfficeEnvironment(ctx, w, h, time, rank, safeDt);

  // 2. Cached window god rays & drifting dust motes
  drawAtmosphericLighting(ctx, view, state, rank, time);

  // 3. Back-row floor-grounded team members (0.78x scale)
  drawBackTeam(ctx, view, state, time);

  // 4. True elliptical AO contact shadows under desk & chair
  drawDeskContactShadows(ctx, cx, cy, deskW);

  // 5. 3/4 perspective desk, cel-shaded hero & collision-free 8 upgrades
  drawAvatarAndDesk(ctx, view, state, rank, time);

  // 6. Subtle screen-mode monitor bounce & studio ringlight halo
  drawDeskDynamicGlow(ctx, cx, cy, state, rank, time);

  // 7. Front-row floor-grounded team members (0.98x scale)
  drawFrontTeam(ctx, view, state, time);

  // 8. Ring-buffer particles, cel-shaded steam wisps, GDT bubbles & pop-in floats
  drawParticles(ctx, particles, state);

  // 9. Responsive frosted-glass draft HUD & high-contrast hint sub-pill
  drawDraftHud(ctx, w, state, time);

  // 10. High-contrast Bug/Spark orbs & theatrical Rank-Up Ceremony
  drawFxOverlay(ctx, view, state, rank, time, safeDt);

  // 11. Cached cinematic reactive vignette
  drawCinematicVignette(ctx, view, state, time);

  // 12. Compact cached office badge with rank accent strip & emblem crest
  drawOfficeBadge(ctx, h, rank, (state.hiredTeam || []).length);

  // 13. Fullscreen impact flash
  if (particles.flash > 0.01) {
    ctx.fillStyle = '#ffffff';
    ctx.globalAlpha = particles.flash;
    ctx.fillRect(0, 0, w, h);
  }

  ctx.restore();
}
