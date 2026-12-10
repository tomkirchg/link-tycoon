import { TEAM_MEMBERS } from './data/shopItems.js';
import { DRAFT_STAGES } from './data/postOptions.js';
import { spawnDevBubble } from './particles.js';
import { playBubblePop } from './audio.js';

export function getTeamSlots(w, h) {
  return [
    { x: w * 0.16, y: h * 0.68 }, { x: w * 0.84, y: h * 0.68 },
    { x: w * 0.12, y: h * 0.82 }, { x: w * 0.88, y: h * 0.82 },
    { x: w * 0.27, y: h * 0.84 }, { x: w * 0.73, y: h * 0.84 },
  ];
}

export function getDraftProgress(d) {
  if (!d) return 0;
  const part = d.waitingForStage ? 0 : Math.min(1, d.stageElapsed / d.stageDuration);
  return Math.min(1, (d.stageIndex + part) / DRAFT_STAGES.length);
}

export function startDraft(config, state) {
  if (state.activeDraft || state.energy < 20) return false;
  state.energy -= 20;
  const stageDuration = (state.hiredTeam || []).includes('cho') ? 3.8 : 4.7;
  const memberTimers = {};
  (state.hiredTeam || []).forEach((id, idx) => { memberTimers[id] = 0.3 + (idx % 4) * 0.25; });
  state.activeDraft = {
    config: { ...config, sliders: { emotion: 50, buzzwords: 50, cringe: 50, emojis: 50, polish: 50, cta: 50 } },
    stageIndex: 0, stageElapsed: 0, stageDuration, waitingForStage: true,
    qualityPts: 0, hypePts: 0, teamContrib: 0,
    playerTimer: 0.35, memberTimers, stageClickBoosts: 0, pulseQ: 0, pulseH: 0,
  };
  return true;
}

export function applyStageSliders(state, stageValues) {
  const d = state.activeDraft;
  if (!d) return false;
  Object.assign(d.config.sliders, stageValues);
  d.waitingForStage = false;
  d.stageElapsed = 0;
  d.stageClickBoosts = 0;
  return true;
}

export function boostDraft(state, particles, view, x, y) {
  const d = state.activeDraft;
  if (!d || d.waitingForStage || d.stageClickBoosts >= 3) return false;
  d.stageClickBoosts += 1;
  d.stageElapsed = Math.min(d.stageDuration - 0.05, d.stageElapsed + 0.16);
  const isQ = (d.stageIndex + d.stageClickBoosts) % 2 === 1;
  if (isQ) { d.qualityPts += 1; d.pulseQ = 1; } else { d.hypePts += 1; d.pulseH = 1; }
  spawnDevBubble(particles, x, y, view.w * 0.5 + (isQ ? -64 : 64), 50, isQ ? '💡+1' : '🔥+1', isQ ? '#2563eb' : '#ea580c');
  playBubblePop(isQ ? 'quality' : 'hype');
  return true;
}

function addContribution(d, particles, sx, sy, view, type, power, fromTeam) {
  const critChance = d.stageIndex === 2 ? 0.22 : 0.13;
  const crit = Math.random() < critChance;
  const val = crit ? Math.ceil(power * 1.55) : power;
  const polishBias = d.stageIndex === 2 ? (d.config.sliders.polish ?? 50) / 100 : 0.5;
  const pickQ = type === 'quality' || (type === 'both' && Math.random() < polishBias);
  if (pickQ) { d.qualityPts += val; d.pulseQ = 1; } else { d.hypePts += val; d.pulseH = 1; }
  if (fromTeam) d.teamContrib += val;
  const tx = view.w * 0.5 + (pickQ ? -64 : 64);
  spawnDevBubble(particles, sx, sy, tx, 50, crit ? `✨+${val}` : pickQ ? `💡+${val}` : `🔥+${val}`, crit ? '#d97706' : pickQ ? '#2563eb' : '#ea580c');
  playBubblePop(crit ? 'crit' : pickQ ? 'quality' : 'hype');
}

export function tickDraft(state, particles, view, dt, onStageReady, onComplete) {
  const d = state.activeDraft;
  if (!d) return;
  d.pulseQ = Math.max(0, d.pulseQ - dt * 4);
  d.pulseH = Math.max(0, d.pulseH - dt * 4);
  if (d.waitingForStage) return;

  d.stageElapsed += dt;
  state.typingTimer = 0.25;
  d.playerTimer -= dt;
  if (d.playerTimer <= 0) {
    d.playerTimer = 0.92;
    const owned = state.ownedUpgrades || [];
    const bonus = (owned.includes('ringlight') ? 1 : 0) + (owned.includes('gpt99') ? 1 : 0) + (owned.includes('satellite') ? 2 : 0);
    const base = 2 + Math.floor(state.rankIndex / 3) + bonus;
    const type = d.stageIndex === 0 ? 'quality' : d.stageIndex === 1 ? 'hype' : 'both';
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
      d.memberTimers[id] = m.contrib.rate * (0.9 + Math.random() * 0.25);
      const slot = slots[i % slots.length];
      const effType = d.stageIndex === 2 ? 'both' : m.contrib.type;
      addContribution(d, particles, slot.x, slot.y - 46, view, effType, m.contrib.power, true);
    }
  }

  if (d.stageElapsed >= d.stageDuration) {
    if (d.stageIndex < DRAFT_STAGES.length - 1) {
      d.stageIndex += 1;
      d.stageElapsed = 0;
      d.waitingForStage = true;
      playBubblePop('crit');
      if (onStageReady) onStageReady(d);
    } else {
      const finished = { ...d };
      state.activeDraft = null;
      if (onComplete) onComplete(finished);
    }
  }
}
