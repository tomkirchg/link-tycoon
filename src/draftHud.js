import { DRAFT_STAGES } from './data/postOptions.js';
import { getDraftProgress } from './postDraft.js';

export function drawDraftHud(ctx, w, state) {
  const d = state.activeDraft;
  if (!d) return;
  const stg = DRAFT_STAGES[d.stageIndex] || DRAFT_STAGES[0];
  const bw = Math.min(330, w - 32);
  const bx = (w - bw) * 0.5;
  const by = 12;

  ctx.save();
  ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
  ctx.beginPath();
  ctx.roundRect(bx, by, bw, 78, 12);
  ctx.fill();
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`${stg.step} · ${stg.icon} ${stg.title}`, bx + 12, by + 20);
  ctx.textAlign = 'right';
  ctx.fillStyle = d.waitingForStage ? '#fbbf24' : '#93c5fd';
  ctx.fillText(d.waitingForStage ? '⏸️ Dosage' : `${Math.round(getDraftProgress(d) * 100)}%`, bx + bw - 12, by + 20);

  const segW = (bw - 32) / 3;
  for (let i = 0; i < 3; i++) {
    const sx = bx + 12 + i * (segW + 4);
    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.roundRect(sx, by + 28, segW, 8, 4);
    ctx.fill();
    const fill = i < d.stageIndex ? 1 : i === d.stageIndex && !d.waitingForStage ? Math.min(1, d.stageElapsed / d.stageDuration) : 0;
    if (fill > 0) {
      ctx.fillStyle = i < d.stageIndex ? '#22c55e' : '#38bdf8';
      ctx.beginPath();
      ctx.roundRect(sx, by + 28, Math.max(6, segW * fill), 8, 4);
      ctx.fill();
    }
  }
  drawStatBadge(ctx, w * 0.5 - 64, by + 57, `💡 Qualité ${d.qualityPts}`, '#2563eb', 1 + d.pulseQ * 0.14);
  drawStatBadge(ctx, w * 0.5 + 64, by + 57, `🔥 Hype ${d.hypePts}`, '#ea580c', 1 + d.pulseH * 0.14);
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
