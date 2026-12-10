import { TOPIC_SYNERGY, HOOK_STYLE_BONUS, JUDGES } from './data/synergies.js';

function sliderAccuracy(actual, ideal) {
  const keys = ['emotion', 'buzzwords', 'cringe', 'emojis'];
  let diff = 0;
  for (const k of keys) diff += Math.abs((actual[k] || 0) - (ideal[k] || 50));
  return Math.max(0, 1 - diff / 240);
}

function getViralTier(score) {
  if (score >= 90) return { id: 'legendary', label: '👑 POST LÉGENDAIRE', mult: 4.8 };
  if (score >= 76) return { id: 'mega', label: '🚀 MÉGA-BUZZ', mult: 2.7 };
  if (score >= 58) return { id: 'viral', label: '🔥 VIRAL', mult: 1.4 };
  if (score >= 40) return { id: 'ok', label: '😐 TIÈDE', mult: 0.52 };
  return { id: 'flop', label: '💀 FLOP GÊNANT', mult: 0.16 };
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

export function evaluatePost(config, state, draftMetrics = null) {
  const syn = TOPIC_SYNERGY[config.topicId] || TOPIC_SYNERGY.echec;
  let comboLabel = 'Correct';
  let comboCode = 'ok';
  let base = 42;

  if (syn.great.includes(config.styleId)) {
    base = 64;
    comboLabel = 'Combo Génial 🔥';
    comboCode = 'great';
  } else if (syn.bad.includes(config.styleId)) {
    base = 20;
    comboLabel = 'Flop de Style 😬';
    comboCode = 'bad';
  }

  const acc = sliderAccuracy(config.sliders, syn.ideal);
  const hookMatch = HOOK_STYLE_BONUS[config.hookId] === config.styleId;
  const trendMatch = Boolean(state.activeTrend && state.activeTrend.topicId === config.topicId);
  const comboKey = `${config.topicId}__${config.styleId}`;

  const recentCombos = state.recentCombos || [];
  const recentTopics = state.recentTopics || [];
  const comboRepeat = recentCombos.includes(comboKey);
  const topicRepeat = recentTopics[0] === config.topicId;
  state.recentCombos = [comboKey, ...recentCombos].slice(0, 3);
  state.recentTopics = [config.topicId, ...recentTopics].slice(0, 2);

  const qPts = draftMetrics?.qualityPts || 0;
  const hPts = draftMetrics?.hypePts || 0;
  const teamContrib = draftMetrics?.teamContrib || 0;
  const polishBonus = Math.round(((config.sliders.polish ?? 50) / 100) * 4);
  const ctaMult = 1 + ((config.sliders.cta ?? 50) / 100) * 0.2;
  const draftQualityBonus = Math.min(24, Math.round(Math.sqrt(qPts) * 2.1)) + polishBonus;
  const draftHypeMult = (1 + Math.min(0.8, Math.sqrt(hPts) * 0.075)) * ctaMult;

  const equipQuality = Math.min(16, Math.round((state.qualityBonus || 0) * 0.65));
  const noise = (Math.random() - 0.5) * 6;
  const rawScore =
    base + acc * 26 + (hookMatch ? 8 : 0) + (trendMatch ? 8 : 0) +
    equipQuality + draftQualityBonus - (comboRepeat ? 18 : 0) - (topicRepeat ? 6 : 0) + noise;
  const score = Math.max(8, Math.min(100, Math.round(rawScore)));
  const viral = getViralTier(score);

  state.algoStreak = score >= 65 ? Math.min(3, (state.algoStreak || 0) + 1) : score < 45 ? 0 : (state.algoStreak || 0);
  const streakMult = 1 + state.algoStreak * 0.12;

  const reachMult =
    Math.pow(state.reachMultiplier || 1, 0.7) * (1 + state.rankIndex * 0.62 + Math.sqrt(state.followers) * 0.018);
  const baseReach = 28 * reachMult * viral.mult * draftHypeMult * streakMult * (trendMatch ? 1.45 : 1);
  const followersGain = Math.max(2, Math.round(baseReach * (0.9 + Math.random() * 0.2)));
  const moneyRate = Math.pow(state.moneyMultiplier || 1, 0.75) * (0.48 + state.rankIndex * 0.16);
  const moneyGain = Math.max(3, Math.round(followersGain * moneyRate));
  const likes = Math.max(4, Math.round(followersGain * (2.2 + score / 40)));

  recordDiscovery(state, config, comboCode, comboLabel, score, acc);

  return {
    score, comboCode,
    comboLabel: comboRepeat ? `${comboLabel} (Fatigue Algo 🔄)` : comboLabel,
    hookMatch, trendMatch,
    viralLabel: viral.label, viralId: viral.id,
    sliderHint: acc >= 0.78 ? 'Dosage parfait 🎯' : acc >= 0.55 ? 'Dosage correct' : 'Dosage à ajuster',
    draftQualityBonus,
    draftHypePct: Math.round((draftHypeMult - 1) * 100),
    teamContrib,
    algoStreak: state.algoStreak,
    reviews: buildReviews(score),
    followersGain, moneyGain, likes,
  };
}

function recordDiscovery(state, config, comboCode, comboLabel, score, acc) {
  if (!state.discoveredCombos) state.discoveredCombos = {};
  const key = `${config.topicId}__${config.styleId}`;
  const prev = state.discoveredCombos[key];
  if (!prev || score > prev.bestScore) {
    state.discoveredCombos[key] = {
      key, topicId: config.topicId, styleId: config.styleId,
      comboCode, comboLabel, bestScore: score,
      bestSliders: { ...config.sliders }, goodSliders: acc >= 0.72,
    };
  }
  if (!state.bestPostScore || score > state.bestPostScore) state.bestPostScore = score;
}
