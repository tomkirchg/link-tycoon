import { JUDGES } from './data/synergies.js';
import { SLIDERS } from './data/postOptions.js';
import { getDoctrine } from './data/doctrines.js';

export function getViralTier(score) {
  if (score >= 90) return { id: 'legendary', label: '👑 POST LÉGENDAIRE', mult: 4.8 };
  if (score >= 76) return { id: 'mega', label: '🚀 MÉGA-BUZZ', mult: 2.7 };
  if (score >= 58) return { id: 'viral', label: '🔥 VIRAL', mult: 1.4 };
  if (score >= 40) return { id: 'ok', label: '😐 TIÈDE', mult: 0.52 };
  return { id: 'flop', label: '💀 FLOP GÊNANT', mult: 0.16 };
}

export function buildReviews(score) {
  const base10 = score / 10;
  return JUDGES.map((j) => {
    const jitter = (Math.random() - 0.5) * 1.4;
    const s10 = Math.max(1, Math.min(10, Math.round((base10 + jitter) * 10) / 10));
    const quote = s10 >= 7.5 ? j.high : s10 >= 5 ? j.mid : j.low;
    return { name: j.name, score10: s10.toFixed(1), quote };
  });
}

export function buildSliderHints(actual, ideal, activeKeys = null) {
  const list = activeKeys ? SLIDERS.filter((s) => activeKeys.includes(s.id)) : SLIDERS;
  return list.map((s) => {
    const diff = (actual[s.id] ?? 50) - (ideal[s.id] ?? 50);
    const status = Math.abs(diff) <= 14 ? 'ideal' : diff < 0 ? 'low' : 'high';
    return { id: s.id, label: s.label, icon: s.icon, status, diff };
  });
}

export function evaluatePatchEffect(patch, config, format) {
  const out = { scoreDelta: 0, reachMult: 1, credDelta: 0, note: '' };
  if (!patch) return out;
  const st = config.styleId;
  const sl = config.sliders || {};
  const fid = format.id;

  if (patch.id === 'video_boom') {
    if (st === 'story' || st === 'humble') { out.scoreDelta = 7; out.note = 'Patch +7'; }
    else if (st === 'listicle') { out.scoreDelta = -7; out.note = 'Patch -7'; }
  } else if (patch.id === 'ai_crackdown') {
    if (st === 'ai_gen') { out.scoreDelta = -12; out.note = 'Chasse IA -12'; }
    else if (st === 'story' || (sl.emotion ?? 50) >= 60) { out.scoreDelta = 8; out.note = 'Humain +8'; }
  } else if (patch.id === 'clash_boost') {
    if (st === 'provoc') { out.scoreDelta = 8; out.reachMult = 1.25; out.note = 'Prime Clash +8'; }
    else if (st === 'corpo') { out.scoreDelta = -7; out.note = 'Corpo -7'; }
  } else if (patch.id === 'b2b_serious') {
    if (st === 'corpo' || st === 'listicle') { out.scoreDelta = 7; out.note = 'B2B +7'; }
    else if ((sl.cringe ?? 50) >= 70) { out.scoreDelta = -10; out.note = 'Égo -10'; }
  } else if (patch.id === 'emoji_flood') {
    if ((sl.emojis ?? 50) >= 65) { out.scoreDelta = 7; out.note = 'Emojis +7'; }
    else if ((sl.emojis ?? 50) <= 30) { out.scoreDelta = -6; out.note = 'Sec -6'; }
  } else if (patch.id === 'authenticity') {
    if ((sl.cringe ?? 50) <= 40) { out.scoreDelta = 8; out.credDelta = 4; out.note = 'Authentique +8'; }
    else if (st === 'humble') { out.scoreDelta = -7; out.note = 'Humble -7'; }
  } else if (patch.id === 'longform_love') {
    if (fid === 'thread') { out.scoreDelta = 9; out.reachMult = 1.2; out.note = 'Thread +9'; }
    else if (fid === 'hottake') { out.scoreDelta = -6; out.note = 'Hot Take -6'; }
  } else if (patch.id === 'hype_frenzy') {
    if (fid === 'hottake') { out.scoreDelta = 9; out.reachMult = 1.25; out.note = 'Hot Take +9'; }
    else if ((sl.buzzwords ?? 50) >= 70) { out.scoreDelta = -8; out.note = 'Jargon -8'; }
  }
  return out;
}

export function evaluateDoctrineEffect(doctrineId, config) {
  const doc = getDoctrine(doctrineId);
  const out = { scoreDelta: 0, reachMult: 1, moneyMult: 1, credDelta: 0, shadowbanMult: 0.48, maxStreak: 4, note: '' };
  if (!doc) return out;
  const st = config.styleId;
  const cringe = config.sliders?.cringe ?? 50;
  out.reachMult = doc.reachMult;
  out.moneyMult = doc.moneyMult;
  out.credDelta = doc.credPerPost;
  out.shadowbanMult = doc.shadowbanMult;
  out.maxStreak = doc.maxStreak;

  if (doc.id === 'purist') {
    if (cringe <= 45) out.scoreDelta += doc.lowEgoBonus;
    if (st === 'ai_gen') out.scoreDelta += doc.aiPenalty;
    out.note = st === 'ai_gen' ? '🌿 Puriste -10 (IA)' : cringe <= 45 ? '🌿 Puriste +6 · ×1.25 €' : '🌿 Puriste ×1.25 €';
  } else if (doc.id === 'aislop') {
    if (st === 'ai_gen' || st === 'listicle') out.scoreDelta += doc.slopBonus;
    out.note = st === 'ai_gen' || st === 'listicle' ? '🤖 Slop IA +8 · ×1.35 portée' : '🤖 Slop IA ×1.35 portée';
  } else if (doc.id === 'clash') {
    if (st === 'provoc') out.scoreDelta += doc.provocBonus;
    out.note = st === 'provoc' ? '⚔️ Clash +7 (Provoc)' : '⚔️ Seigneur du Clash';
  }
  return out;
}

function mergeHints(oldHints, newHints) {
  const byId = new Map();
  for (const h of oldHints || []) if (h?.id) byId.set(h.id, h);
  for (const h of newHints || []) if (h?.id) byId.set(h.id, h);
  return SLIDERS.map((s) => byId.get(s.id)).filter(Boolean);
}

export function recordDiscovery(state, config, comboCode, comboLabel, score, acc, sliderHints, hookMatch = false) {
  if (!state.discoveredCombos) state.discoveredCombos = {};
  const key = `${config.topicId}__${config.styleId}`;
  const prev = state.discoveredCombos[key];
  const mergedHints = mergeHints(prev?.sliderHints, sliderHints);
  if (!prev || score > prev.bestScore) {
    const sliders = config.formatId === 'hottake' && prev?.bestSliders
      ? { ...prev.bestSliders, emotion: config.sliders?.emotion ?? 50, buzzwords: config.sliders?.buzzwords ?? 50 }
      : { ...config.sliders };
    state.discoveredCombos[key] = {
      key, topicId: config.topicId, styleId: config.styleId,
      comboCode, comboLabel, bestScore: score,
      bestSliders: sliders, goodSliders: acc >= 0.72, sliderHints: mergedHints,
    };
  } else if (prev) {
    prev.sliderHints = mergedHints;
  }
  if (hookMatch && config.hookId && config.styleId) {
    if (!Array.isArray(state.discoveredHooks)) state.discoveredHooks = [];
    const hKey = `${config.hookId}__${config.styleId}`;
    if (!state.discoveredHooks.includes(hKey)) state.discoveredHooks.push(hKey);
  }
  if (!state.bestPostScore || score > state.bestPostScore) state.bestPostScore = score;
}

export function recordPostStats(state, draftMetrics, bugsMissed, shadowbanCleared) {
  if (shadowbanCleared) state.shadowbanClearedCount = (state.shadowbanClearedCount || 0) + 1;
  if (draftMetrics?.crunch) state.crunchPostsCount = (state.crunchPostsCount || 0) + 1;
  const flow = draftMetrics?.flowCombo || 0;
  if (flow > (state.maxFlowCombo || 0)) state.maxFlowCombo = flow;
  if (bugsMissed === 0) state.zeroBugPosts = (state.zeroBugPosts || 0) + 1;
}
