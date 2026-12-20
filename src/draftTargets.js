import { spawnBurst, spawnDevBubble, spawnFloatText } from './particles.js';
import { playBugSquash, playSparkHit } from './audio.js';
import { t } from './i18n.js';

const MAX_TARGETS = 4;

function pickSpawnPos(view, existing) {
  const minX = Math.max(60, view.w * 0.18);
  const maxX = Math.max(minX + 40, view.w * 0.82);
  const minY = Math.max(115, view.h * 0.25);
  const maxY = Math.max(minY + 40, view.h * 0.72);
  for (let tries = 0; tries < 6; tries++) {
    const x = minX + Math.random() * (maxX - minX);
    const y = minY + Math.random() * (maxY - minY);
    if (existing.every((tItem) => Math.hypot(tItem.x - x, tItem.y - y) > 64)) return { x, y };
  }
  return { x: minX + Math.random() * (maxX - minX), y: minY + Math.random() * (maxY - minY) };
}

function spawnTarget(state, d, view) {
  if (!Array.isArray(d.targets)) d.targets = [];
  if (d.targets.length >= MAX_TARGETS) return;
  const highBugRisk = Boolean(d.crunch || state.caffeineOverdose);
  const bugChance = highBugRisk ? 0.68 : 0.48;
  const isBug = Math.random() < bugChance;
  const pos = pickSpawnPos(view, d.targets);
  const life = isBug ? 2.5 : 1.8;
  d.targets.push({
    id: `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    kind: isBug ? 'bug' : 'spark',
    x: pos.x, y: pos.y, r: isBug ? 23 : 22,
    life, maxLife: life,
    icon: isBug ? '🐛' : '⚡',
    label: isBug ? t('ui.canvas.targetBug') : t('ui.canvas.targetSpark'),
    color: isBug ? '#ef4444' : '#f59e0b',
  });
}

function resolveExpiredBug(d, target, view, particles, hasFactChecker) {
  if (hasFactChecker && Math.random() < 0.55) {
    d.qualityPts += 2;
    d.pulseQ = 1;
    d.bugsSquashed = (d.bugsSquashed || 0) + 1;
    if (particles) spawnDevBubble(particles, target.x, target.y, view.w * 0.5 - 64, 50, '🧐+2', '#14b8a6');
  } else {
    d.bugsMissed = (d.bugsMissed || 0) + 1;
    d.flowCombo = 0;
    if (particles) spawnFloatText(particles, target.x, target.y, t('ui.canvas.bugMissedFloat'), '#ef4444');
  }
}

export function expireStageBugs(state, d, view, particles) {
  if (!d || !Array.isArray(d.targets)) return;
  const hasFactChecker = (state.hiredTeam || []).includes('factchecker');
  for (const t of d.targets) {
    if (t.kind === 'bug' && (t.maxLife - t.life) >= 0.65) {
      resolveExpiredBug(d, t, view, particles, hasFactChecker);
    }
  }
  d.targets = [];
}

export function tickDraftTargets(state, view, dt, particles) {
  const d = state.activeDraft;
  if (!d || d.waitingForStage) return;
  if (!Array.isArray(d.targets)) d.targets = [];

  const speedMult = (d.crunch ? 1.8 : 1) * (state.caffeineOverdose ? 1.35 : 1);
  d.targetTimer = (d.targetTimer ?? 0.8) - dt * speedMult;
  if (d.targetTimer <= 0 && (d.stageDuration - d.stageElapsed) > 1.15) {
    d.targetTimer = 1.2 + Math.random() * 0.55;
    spawnTarget(state, d, view);
  }

  const hasFactChecker = (state.hiredTeam || []).includes('factchecker');
  for (let i = d.targets.length - 1; i >= 0; i--) {
    const t = d.targets[i];
    t.life -= dt;
    if (t.life > 0) continue;
    d.targets.splice(i, 1);
    if (t.kind === 'bug') resolveExpiredBug(d, t, view, particles, hasFactChecker);
  }
}

export function hitDraftTarget(state, particles, x, y, view = null) {
  const d = state.activeDraft;
  if (!d || d.waitingForStage || !Array.isArray(d.targets) || !d.targets.length) return false;
  const vw = Math.max(1, view?.w || 800);
  const cx = view ? view.w * 0.5 : 400;

  for (let i = d.targets.length - 1; i >= 0; i--) {
    const target = d.targets[i];
    if (Math.hypot(x - target.x, y - target.y) > target.r + 12) continue;
    d.targets.splice(i, 1);
    const pan = ((target.x / vw) - 0.5) * 1.1;

    if (target.kind === 'bug') {
      d.qualityPts += 3;
      d.pulseQ = 1;
      d.bugsSquashed = (d.bugsSquashed || 0) + 1;
      if (particles) {
        spawnBurst(particles, target.x, target.y, ['✨', '✅'], 5);
        spawnDevBubble(particles, target.x, target.y, cx - 64, 50, '🐛+3', '#16a34a');
      }
      playBugSquash(pan);
    } else {
      d.flowCombo = Math.min(3, (d.flowCombo || 0) + 1);
      const gain = 4 * d.flowCombo;
      d.hypePts += gain;
      d.pulseH = 1;
      d.stageElapsed = Math.min(d.stageDuration - 0.05, d.stageElapsed + 0.35);
      if (particles) {
        spawnBurst(particles, target.x, target.y, ['⚡', '🔥'], 6);
        spawnDevBubble(particles, target.x, target.y, cx + 64, 50, `⚡+${gain}`, '#f59e0b');
        if (d.flowCombo >= 2) {
          spawnFloatText(particles, target.x, target.y - 16, t('ui.canvas.flowFloat', { count: d.flowCombo }), '#d97706');
        }
      }
      playSparkHit(d.flowCombo, pan);
    }
    return true;
  }
  return false;
}
