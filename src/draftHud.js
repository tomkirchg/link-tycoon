import { DRAFT_STAGES } from './data/postOptions.js';
import { getDraftProgress } from './postDraft.js';
import { getRankTheme, UI_FONT_FAMILY } from './uiTheme.js';

function drawStatBadge(ctx, cx, cy, text, bg, scale, width) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.fillStyle = bg;
  ctx.beginPath(); ctx.roundRect(-width * 0.5, -12, width, 24, 12); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.beginPath(); ctx.roundRect(-width * 0.5 + 2, -10, width - 4, 8, 5); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = `700 11px ${UI_FONT_FAMILY}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 0, 0.5);
  ctx.restore();
}

export function drawDraftHud(ctx, w, state, time = 0) {
  const d = state.activeDraft;
  if (!d) return;
  const theme = getRankTheme(state.rankIndex);
  const stg = DRAFT_STAGES[d.stageIndex] || DRAFT_STAGES[0];
  const bw = Math.min(360, w - 24);
  const bx = (w - bw) * 0.5;
  const by = 12;
  const hasPrompt = !d.waitingForStage;
  const bh = hasPrompt ? 104 : 78;

  ctx.save();
  ctx.textBaseline = 'middle';

  // Frosted-glass pill container matched to active office theme
  ctx.fillStyle = theme.canvasPill;
  ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 14); ctx.fill();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.07)';
  ctx.beginPath(); ctx.roundRect(bx + 1, by + 1, bw - 2, bh * 0.42, [13, 13, 4, 4]); ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.lineWidth = 1.25;
  ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 14); ctx.stroke();

  // Header
  ctx.fillStyle = '#eef2f8';
  ctx.font = `750 12px ${UI_FONT_FAMILY}`;
  ctx.textAlign = 'left';
  ctx.fillText(`${stg.step} · ${stg.icon} ${stg.title}`, bx + 13, by + 18);
  ctx.textAlign = 'right';
  ctx.fillStyle = d.waitingForStage ? '#fbbf24' : theme.accent;
  ctx.fillText(d.waitingForStage ? '⏸️ Dosage' : `${Math.round(getDraftProgress(d) * 100)}%`, bx + bw - 13, by + 18);

  // 3-segment progress bar with diagonal shimmer on active stage
  const segW = (bw - 34) / 3;
  for (let i = 0; i < 3; i++) {
    const sx = bx + 13 + i * (segW + 4), sy = by + 29;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
    ctx.beginPath(); ctx.roundRect(sx, sy, segW, 9, 4.5); ctx.fill();
    const fill = i < d.stageIndex ? 1 : i === d.stageIndex && !d.waitingForStage ? Math.min(1, d.stageElapsed / d.stageDuration) : 0;
    if (fill > 0) {
      const fw = Math.max(8, segW * fill);
      ctx.fillStyle = i < d.stageIndex ? '#4ade80' : theme.accent;
      ctx.beginPath(); ctx.roundRect(sx, sy, fw, 9, 4.5); ctx.fill();
      if (i === d.stageIndex && !d.waitingForStage) {
        ctx.save();
        ctx.beginPath(); ctx.roundRect(sx, sy, fw, 9, 4.5); ctx.clip();
        const shimX = sx - 20 + ((time * 95) % (segW + 40));
        ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
        ctx.beginPath();
        ctx.moveTo(shimX, sy); ctx.lineTo(shimX + 12, sy);
        ctx.lineTo(shimX + 4, sy + 9); ctx.lineTo(shimX - 8, sy + 9);
        ctx.closePath(); ctx.fill();
        ctx.restore();
      }
    }
  }

  // Dynamically spaced Qualité, Hype, and Flow badges
  const flow = d.flowCombo || 0;
  const inner = bw - 26, yMid = by + 57;
  if (flow > 1) {
    const gap = 6, usable = inner - gap * 2;
    const wQ = usable * 0.37, wH = usable * 0.34, wF = usable * 0.29;
    const xQ = bx + 13 + wQ * 0.5;
    const xH = bx + 13 + wQ + gap + wH * 0.5;
    const xF = bx + 13 + wQ + gap + wH + gap + wF * 0.5;
    drawStatBadge(ctx, xQ, yMid, `💡 Qualité ${d.qualityPts}`, '#2563eb', 1 + d.pulseQ * 0.14, wQ);
    drawStatBadge(ctx, xH, yMid, `🔥 Hype ${d.hypePts}`, '#ea580c', 1 + d.pulseH * 0.14, wH);
    drawStatBadge(ctx, xF, yMid, `⚡ Flow ×${flow}`, '#d97706', 1 + Math.sin(time * 8) * 0.05, wF);
  } else {
    const gap = 10, wBadge = Math.min(124, (inner - gap) * 0.5);
    drawStatBadge(ctx, w * 0.5 - wBadge * 0.5 - gap * 0.5, yMid, `💡 Qualité ${d.qualityPts}`, '#2563eb', 1 + d.pulseQ * 0.14, wBadge);
    drawStatBadge(ctx, w * 0.5 + wBadge * 0.5 + gap * 0.5, yMid, `🔥 Hype ${d.hypePts}`, '#ea580c', 1 + d.pulseH * 0.14, wBadge);
  }

  // Crisp high-contrast hint sub-pill
  if (hasPrompt) {
    const pw = bw - 24, px = bx + 12, py = by + 76, ph = 20;
    ctx.fillStyle = 'rgba(250, 204, 21, 0.15)';
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.45)';
    ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.roundRect(px, py, pw, ph, 10); ctx.fill(); ctx.stroke();

    ctx.font = `700 11px ${UI_FONT_FAMILY}`;
    ctx.textAlign = 'center';
    ctx.globalAlpha = 0.92 + 0.08 * Math.sin(time * 4.5);
    const hint = '✨ Clique les 🐛 / ⚡ pour booster ton post !';
    ctx.fillStyle = 'rgba(2, 6, 23, 0.85)';
    ctx.fillText(hint, w * 0.5, py + ph * 0.5 + 1);
    ctx.fillStyle = '#fef08a';
    ctx.fillText(hint, w * 0.5, py + ph * 0.5);
  }
  ctx.restore();
}
