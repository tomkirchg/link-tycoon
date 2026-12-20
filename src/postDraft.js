import { TEAM_MEMBERS } from './data/shopItems.js';
import { DRAFT_STAGES, getPostFormat } from './data/postOptions.js';
import { getDoctrine } from './data/doctrines.js';
import { getTeamSlotCoords } from './teamRenderer.js';
import { spawnDevBubble } from './particles.js';
import { playBubblePop } from './audio.js';
import { tickDraftTargets, hitDraftTarget, expireStageBugs } from './draftTargets.js';
import { t } from './i18n.js';

const TEAM_BY_ID = new Map(TEAM_MEMBERS.map((m) => [m.id, m]));

export function getDraftProgress(d) {
  if (!d) return 0;
  const total = d.totalStages || DRAFT_STAGES.length;
  const part = d.waitingForStage ? 0 : Math.min(1, d.stageElapsed / Math.max(0.1, d.stageDuration));
  return Math.min(1, (d.stageIndex + part) / total);
}

export function startDraft(config, state) {
  const format = getPostFormat(config.formatId || 'standard');
  if (state.activeDraft || state.energy < format.energyCost || (state.rankIndex || 0) < format.minRank) return false;
  state.energy -= format.energyCost;
  const doc = getDoctrine(state.doctrine);
  const choMult = (state.hiredTeam || []).includes('cho') ? 0.8 : 1;
  const baseDur = format.id === 'hottake' ? 3.2 : 4.7;
  const stageDuration = Math.max(1.8, Number((baseDur * choMult * (doc?.draftSpeedMult || 1)).toFixed(2)));
  const memberTimers = {};
  (state.hiredTeam || []).forEach((id, idx) => { memberTimers[id] = 0.3 + (idx % 4) * 0.25; });
  state.activeDraft = {
    formatId: format.id, totalStages: format.stages,
    config: { ...config, formatId: format.id, sliders: { emotion: 50, buzzwords: 50, cringe: 50, emojis: 50, polish: 50, cta: 50 } },
    stageIndex: 0, stageElapsed: 0, stageDuration, waitingForStage: true,
    qualityPts: 0, hypePts: 0, teamContrib: 0,
    bugsMissed: 0, bugsSquashed: 0, flowCombo: 0, crunch: false,
    targets: [], targetTimer: 0.75,
    playerTimer: 0.35, memberTimers, stageClickBoosts: 0, pulseQ: 0, pulseH: 0,
  };
  return true;
}

export function toggleDraftCrunch(state) {
  const d = state.activeDraft;
  if (!d) return { ok: false, reason: t('ui.toasts.crunchNoDraft') };
  if (d.stageIndex < (d.totalStages || 3) - 1) return { ok: false, reason: t('ui.toasts.crunchFinalOnly') };
  if (d.crunch) return { ok: false, reason: t('ui.toasts.crunchAlready') };
  if (state.energy < 12) return { ok: false, reason: t('ui.toasts.crunchNoEnergy') };
  state.energy -= 12;
  d.crunch = true;
  return { ok: true };
}

export function applyStageSliders(state, stageValues, crunch = false) {
  const d = state.activeDraft;
  if (!d) return false;
  Object.assign(d.config.sliders, stageValues);
  if (crunch && !d.crunch) toggleDraftCrunch(state);
  d.waitingForStage = false;
  d.stageElapsed = 0; d.stageClickBoosts = 0; d.targets = []; d.targetTimer = 0.7;
  return true;
}

export function boostDraft(state, particles, view, x, y) {
  const d = state.activeDraft;
  if (!d || d.waitingForStage) return false;
  if (hitDraftTarget(state, particles, x, y, view)) return true;
  if (d.stageClickBoosts >= 3) return false;
  d.stageClickBoosts += 1;
  d.stageElapsed = Math.min(d.stageDuration - 0.05, d.stageElapsed + 0.16);
  const isQ = (d.stageIndex + d.stageClickBoosts) % 2 === 1;
  if (isQ) { d.qualityPts += 1; d.pulseQ = 1; } else { d.hypePts += 1; d.pulseH = 1; }
  spawnDevBubble(particles, x, y, view.w * 0.5 + (isQ ? -64 : 64), 50, isQ ? '💡+1' : '🔥+1', isQ ? '#2563eb' : '#ea580c');
  const pan = ((x / Math.max(1, view.w)) - 0.5) * 1.1;
  playBubblePop(isQ ? 'quality' : 'hype', pan);
  return true;
}

function addContribution(d, particles, sx, sy, view, type, power, fromTeam) {
  const crit = Math.random() < (d.crunch ? 0.36 : d.stageIndex === 2 ? 0.22 : 0.13);
  const val = crit ? Math.ceil(power * 1.55) : power;
  const polishBias = d.stageIndex === 2 ? (d.config.sliders.polish ?? 50) / 100 : 0.5;
  const pickQ = type === 'quality' || (type === 'both' && Math.random() < polishBias);
  if (pickQ) { d.qualityPts += val; d.pulseQ = 1; } else { d.hypePts += val; d.pulseH = 1; }
  if (fromTeam) d.teamContrib += val;
  spawnDevBubble(particles, sx, sy, view.w * 0.5 + (pickQ ? -64 : 64), 50, crit ? `✨+${val}` : pickQ ? `💡+${val}` : `🔥+${val}`, crit ? '#d97706' : pickQ ? '#2563eb' : '#ea580c');
  const pan = ((sx / Math.max(1, view.w)) - 0.5) * 1.1;
  playBubblePop(crit ? 'crit' : pickQ ? 'quality' : 'hype', pan);
}

export function tickDraft(state, particles, view, dt, onStageReady, onComplete) {
  const d = state.activeDraft;
  if (!d) return;
  d.pulseQ = Math.max(0, d.pulseQ - dt * 4);
  d.pulseH = Math.max(0, d.pulseH - dt * 4);
  if (d.waitingForStage) return;

  d.stageElapsed += dt;
  state.typingTimer = 0.25;
  tickDraftTargets(state, view, dt, particles);

  const speedFactor = d.crunch ? 0.5 : 1;
  d.playerTimer -= dt;
  if (d.playerTimer <= 0) {
    d.playerTimer = 0.92 * speedFactor;
    const owned = state.ownedUpgrades || [];
    const bonus = (owned.includes('ringlight') ? 1 : 0) + (owned.includes('gpt99') ? 1 : 0) + (owned.includes('satellite') ? 2 : 0);
    const type = d.stageIndex === 0 ? 'quality' : d.stageIndex === 1 ? 'hype' : 'both';
    addContribution(d, particles, view.w * 0.5, view.h * 0.54, view, type, 2 + Math.floor(state.rankIndex / 3) + bonus, false);
  }

  const hired = state.hiredTeam || [];
  for (let i = 0; i < hired.length; i++) {
    const id = hired[i];
    const m = TEAM_BY_ID.get(id);
    if (!m?.contrib) continue;
    d.memberTimers[id] = (d.memberTimers[id] ?? 0.5) - dt;
    if (d.memberTimers[id] <= 0) {
      d.memberTimers[id] = m.contrib.rate * speedFactor * (0.9 + Math.random() * 0.25);
      const slot = getTeamSlotCoords(view.w, view.h, i);
      const power = state.teamOnStrike ? Math.max(1, Math.floor(m.contrib.power * 0.5)) : m.contrib.power;
      addContribution(d, particles, slot.x, slot.y - 46, view, d.stageIndex === 2 ? 'both' : m.contrib.type, power, true);
    }
  }

  if (d.stageElapsed >= d.stageDuration) {
    expireStageBugs(state, d, view, particles);
    if (d.stageIndex < (d.totalStages || DRAFT_STAGES.length) - 1) {
      d.stageIndex += 1;
      d.stageElapsed = 0;
      d.waitingForStage = true;
      playBubblePop('crit', 0);
      if (onStageReady) onStageReady(d);
    } else {
      const finished = { ...d };
      state.activeDraft = null;
      if (onComplete) onComplete(finished);
    }
  }
}
