import { TOPIC_SYNERGY, HOOK_STYLE_BONUS } from './data/synergies.js';
import { getPostFormat } from './data/postOptions.js';
import { t } from './i18n.js';
import {
  getViralTier, buildReviews, buildSliderHints,
  evaluatePatchEffect, evaluateDoctrineEffect, recordDiscovery, recordPostStats,
} from './scoringFeedback.js';

const HOTTAKE_KEYS = ['emotion', 'buzzwords'];
const ALL_SLIDER_KEYS = ['emotion', 'buzzwords', 'cringe', 'emojis'];

function sliderAccuracy(actual, ideal, qualityBonus = 0, isHotTake = false) {
  const keys = isHotTake ? HOTTAKE_KEYS : ALL_SLIDER_KEYS;
  let diff = 0;
  for (const k of keys) diff += Math.abs((actual[k] ?? 50) - (ideal[k] ?? 50));
  const denom = (isHotTake ? 120 : 240) + Math.max(0, qualityBonus) * (isHotTake ? 2.5 : 5);
  return Math.max(0, 1 - diff / denom);
}

export function evaluatePost(config, state, draftMetrics = null) {
  const syn = TOPIC_SYNERGY[config.topicId] || TOPIC_SYNERGY.echec;
  const format = getPostFormat(config.formatId || draftMetrics?.formatId || 'standard');
  const isHotTake = format.id === 'hottake';
  let comboCode = 'ok', base = 42;

  if (syn.great.includes(config.styleId)) {
    base = 58; comboCode = 'great';
  } else if (syn.bad.includes(config.styleId)) {
    base = 18; comboCode = 'bad';
  }
  const comboLabel = t(`world.combo.${comboCode}`);

  const acc = sliderAccuracy(config.sliders || {}, syn.ideal, state.qualityBonus || 0, isHotTake);
  const sliderHints = buildSliderHints(config.sliders || {}, syn.ideal, isHotTake ? HOTTAKE_KEYS : null);
  const hookMatch = HOOK_STYLE_BONUS[config.hookId] === config.styleId;
  const trendMatch = Boolean(state.activeTrend && state.activeTrend.topicId === config.topicId);
  const comboKey = `${config.topicId}__${config.styleId}`;

  const recentCombos = state.recentCombos || [];
  const recentTopics = state.recentTopics || [];
  const comboRepeat = recentCombos.includes(comboKey);
  const topicRepeat = !isHotTake && !format.fatigueImmune && recentTopics[0] === config.topicId;
  state.recentCombos = [comboKey, ...recentCombos].slice(0, 3);
  state.recentTopics = [config.topicId, ...recentTopics].slice(0, 2);

  const fatiguePenalty = comboRepeat ? (isHotTake ? 6 : 22) : topicRepeat ? 10 : 0;
  const polish = config.sliders?.polish ?? 50;
  const cta = config.sliders?.cta ?? 50;
  const polishDelta = Math.round((polish - 50) * 0.12);
  const bugsMissed = draftMetrics?.bugsMissed || 0;
  const patchFx = evaluatePatchEffect(state.activePatch, config, format);
  const docFx = evaluateDoctrineEffect(state.doctrine, config);
  const rageBonus = (state.hiredTeam || []).includes('ragebaiter') && config.styleId === 'provoc' ? 6 : 0;
  const nextMod = state.nextPostMod || null;
  state.nextPostMod = null;

  const noise = (Math.random() - 0.5) * 4;
  const rawScore =
    base + acc * 28 + (hookMatch ? 7 : 0) + (trendMatch ? 5 : 0) +
    patchFx.scoreDelta + docFx.scoreDelta + polishDelta + rageBonus +
    (nextMod?.scoreDelta || 0) - fatiguePenalty - bugsMissed * 3 + noise;
  const score = Math.max(5, Math.min(100, Math.round(rawScore)));
  const viral = getViralTier(score);

  const threadFailed = Boolean(format.failThreshold && score < format.failThreshold);
  const maxStreak = docFx.maxStreak || 4;
  if (threadFailed) state.algoStreak = 0;
  else if (score >= 65) state.algoStreak = Math.min(maxStreak, (state.algoStreak || 0) + 1);
  else if (score < 45 && !format.preservesStreak) state.algoStreak = 0;
  const streakMult = 1 + (state.algoStreak || 0) * 0.12;

  const qPts = draftMetrics?.qualityPts || 0;
  const hPts = draftMetrics?.hypePts || 0;
  const teamContrib = draftMetrics?.teamContrib || 0;
  const qualityRewardMult = 1 + Math.sqrt(qPts) * 0.14;
  const hypeRewardMult = 1 + Math.sqrt(hPts) * 0.14;
  const ctaMult = 1 + (cta / 100) * 0.75;
  const ctaMoneyMult = 1 + (cta / 100) * 0.45;
  const overdoseMult = state.caffeineOverdose ? 1.3 : 1;
  state.caffeineOverdose = false;
  const rageHypeMult = (state.hiredTeam || []).includes('ragebaiter') ? 1.12 : 1;

  const wasShadowbanned = (state.credibility ?? 70) < 25;
  const shadowbanMult = wasShadowbanned ? docFx.shadowbanMult : 1;
  const cringe = config.sliders?.cringe ?? 50;
  let shadowbanCleared = false;
  let credDelta = (state.teamCredDelta || 0) + patchFx.credDelta + docFx.credDelta;
  if (polish >= 75) credDelta += 2;
  if (cta >= 75) credDelta -= 2;
  if (wasShadowbanned && cringe <= 35) {
    credDelta += 18;
    shadowbanCleared = true;
  } else {
    if (score >= 76) credDelta += Math.min(8, Math.round(3 * qualityRewardMult));
    else if (score < 40) credDelta -= 5;
    if (cringe >= 75) credDelta -= 3;
    else if (cringe <= 35) credDelta += 2;
  }
  if (threadFailed) credDelta -= format.failCredPenalty;
  state.credibility = Math.max(0, Math.min(100, Math.round((state.credibility ?? 70) + credDelta)));

  const reachMult = Math.pow(state.reachMultiplier || 1, 0.7) * (1 + state.rankIndex * 0.62 + Math.sqrt(state.followers) * 0.018);
  const baseReach =
    28 * reachMult * viral.mult * hypeRewardMult * streakMult *
    (trendMatch ? 1.45 : 1) * format.followersMult * shadowbanMult *
    patchFx.reachMult * docFx.reachMult * overdoseMult * rageHypeMult * (nextMod?.reachMult || 1);
  const roll = 0.9 + Math.random() * 0.2;
  const followersGain = Math.max(2, Math.round(baseReach * ctaMult * roll));
  const moneyRate = Math.pow(state.moneyMultiplier || 1, 0.75) * (0.48 + state.rankIndex * 0.16);
  const formatCashRatio = format.moneyMult / Math.max(0.1, format.followersMult);
  const moneyGain = Math.max(
    3,
    Math.round(baseReach * ctaMoneyMult * roll * moneyRate * qualityRewardMult * formatCashRatio * docFx.moneyMult * (nextMod?.moneyMult || 1))
  );
  const likes = Math.max(4, Math.round(followersGain * (2.2 + score / 40)));

  recordDiscovery(state, config, comboCode, comboLabel, score, acc, sliderHints, hookMatch);
  recordPostStats(state, draftMetrics, bugsMissed, shadowbanCleared);
  const shadowbanActive = wasShadowbanned && !shadowbanCleared;
  const hintKey = acc >= 0.78 ? 'perfect' : acc >= 0.55 ? 'good' : 'adjust';

  return {
    score, comboCode, comboRepeat,
    comboLabel: comboRepeat ? t('world.combo.fatigueSuffix', { label: comboLabel }) : comboLabel,
    hookMatch, trendMatch, viralLabel: viral.label, viralId: viral.id,
    sliderHint: t(`world.sliderSummary.${hintKey}`),
    sliderHints, formatId: format.id, formatLabel: `${format.icon} ${format.label}`,
    draftQualityBonus: Math.round((qualityRewardMult - 1) * 100),
    draftHypePct: Math.round((hypeRewardMult * ctaMult - 1) * 100),
    teamContrib, algoStreak: state.algoStreak, bugsMissed,
    flowCombo: draftMetrics?.flowCombo || 0, crunch: Boolean(draftMetrics?.crunch),
    credDelta, credibility: state.credibility,
    shadowbanActive, shadowbanned: shadowbanActive, shadowbanCleared,
    threadFailed, patchNote: patchFx.note, doctrineNote: docFx.note,
    reviews: buildReviews(score), followersGain, moneyGain, likes,
  };
}
