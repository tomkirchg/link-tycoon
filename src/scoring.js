import { TOPIC_SYNERGY, HOOK_STYLE_BONUS, JUDGES } from './data/synergies.js';

function sliderAccuracy(actual, ideal) {
  const keys = ['emotion', 'buzzwords', 'cringe', 'emojis'];
  let diff = 0;
  for (const k of keys) diff += Math.abs((actual[k] || 0) - (ideal[k] || 50));
  return Math.max(0, 1 - diff / 260);
}

function getViralTier(score) {
  if (score >= 90) return { id: 'legendary', label: '👑 POST LÉGENDAIRE', mult: 3.4 };
  if (score >= 76) return { id: 'mega', label: '🚀 MÉGA-BUZZ', mult: 2.1 };
  if (score >= 58) return { id: 'viral', label: '🔥 VIRAL', mult: 1.35 };
  if (score >= 40) return { id: 'ok', label: '😐 TIÈDE', mult: 0.85 };
  return { id: 'flop', label: '💀 FLOP GÊNANT', mult: 0.4 };
}

function buildReviews(score) {
  const base10 = score / 10;
  return JUDGES.map((j) => {
    const jitter = (Math.random() - 0.5) * 1.4;
    const s10 = Math.max(1, Math.min(10, Math.round((base10 + jitter) * 10) / 10));
    const quote = s10 >= 7.5 ? j.high : s10 >= 5 ? j.mid : j.low;
    return { name: j.name, score10: s10.toFixed(1), quote };
  });
}

export function evaluatePost(config, state) {
  const syn = TOPIC_SYNERGY[config.topicId] || TOPIC_SYNERGY.echec;
  let comboLabel = 'Correct';
  let comboCode = 'ok';
  let base = 52;

  if (syn.great.includes(config.styleId)) {
    base = 72;
    comboLabel = 'Combo Génial 🔥';
    comboCode = 'great';
  } else if (syn.bad.includes(config.styleId)) {
    base = 28;
    comboLabel = 'Flop de Style 😬';
    comboCode = 'bad';
  }

  const acc = sliderAccuracy(config.sliders, syn.ideal);
  const hookMatch = HOOK_STYLE_BONUS[config.hookId] === config.styleId;
  const trendMatch = state.activeTrend && state.activeTrend.topicId === config.topicId;
  const comboKey = `${config.topicId}__${config.styleId}`;
  const isRepeat = state.lastComboKey === comboKey;
  state.lastComboKey = comboKey;
  const equipQuality = state.qualityBonus || 0;
  const noise = (Math.random() - 0.5) * 8;

  const rawScore =
    base + acc * 24 + (hookMatch ? 8 : 0) + (trendMatch ? 9 : 0) + equipQuality - (isRepeat ? 18 : 0) + noise;
  const score = Math.max(8, Math.min(100, Math.round(rawScore)));
  const viral = getViralTier(score);

  const reachMult =
    Math.pow(state.reachMultiplier || 1, 0.7) * (1 + state.rankIndex * 0.6 + Math.sqrt(state.followers) * 0.018);
  const baseReach = 18 * reachMult * viral.mult * (trendMatch ? 1.4 : 1);
  const followersGain = Math.max(2, Math.round(baseReach * (0.85 + Math.random() * 0.3)));
  const moneyRate = Math.pow(state.moneyMultiplier || 1, 0.75) * (0.42 + state.rankIndex * 0.16);
  const moneyGain = Math.max(3, Math.round(followersGain * moneyRate));
  const likes = Math.max(5, Math.round(followersGain * (2.2 + score / 40)));

  recordDiscovery(state, config, comboCode, comboLabel, score, acc);

  return {
    score,
    comboCode,
    comboLabel: isRepeat ? `${comboLabel} (Déjà vu 🔄)` : comboLabel,
    hookMatch,
    trendMatch,
    viralLabel: viral.label,
    viralId: viral.id,
    sliderHint: acc >= 0.78 ? 'Dosage parfait 🎯' : acc >= 0.55 ? 'Dosage correct' : 'Dosage à ajuster',
    reviews: buildReviews(score),
    followersGain,
    moneyGain,
    likes,
  };
}

function recordDiscovery(state, config, comboCode, comboLabel, score, acc) {
  if (!state.discoveredCombos) state.discoveredCombos = {};
  const key = `${config.topicId}__${config.styleId}`;
  const prev = state.discoveredCombos[key];
  if (!prev || score > prev.bestScore) {
    state.discoveredCombos[key] = {
      key,
      topicId: config.topicId,
      styleId: config.styleId,
      comboCode,
      comboLabel,
      bestScore: score,
      bestSliders: { ...config.sliders },
      goodSliders: acc >= 0.72,
    };
  }
  if (!state.bestPostScore || score > state.bestPostScore) {
    state.bestPostScore = score;
  }
}
