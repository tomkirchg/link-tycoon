import { RANKS } from './state.js';
import { getDoctrine } from './data/doctrines.js';
import { t } from './i18n.js';

const RIVAL_DEFS = [
  { id: 'leo_dropship', rankIndex: 0, icon: '🧢', targetScore: 58, bonusFollowers: 85, checkTwist: () => true },
  { id: 'chloe_latte', rankIndex: 1, icon: '🥐', targetScore: 65, bonusFollowers: 360, checkTwist: (p) => p?.config?.styleId !== 'listicle' },
  { id: 'maxime_kpi', rankIndex: 2, icon: '📊', targetScore: 70, bonusFollowers: 1500, checkTwist: (p) => (p?.config?.sliders?.cringe ?? 50) <= 55 },
  { id: 'berenice_zen', rankIndex: 3, icon: '🧘', targetScore: 75, bonusFollowers: 5600, checkTwist: (p) => (p?.config?.sliders?.emotion ?? 50) >= 55 },
  { id: 'kevin_scale', rankIndex: 4, icon: '🚀', targetScore: 78, bonusFollowers: 22000, checkTwist: (p) => p?.config?.styleId !== 'ai_gen' },
  { id: 'vicomte_dubai', rankIndex: 5, icon: '🏎️', targetScore: 82, bonusFollowers: 78000, checkTwist: (p) => (p?.config?.formatId || p?.eval?.formatId) === 'thread' },
  { id: 'jean_elon', rankIndex: 6, icon: '🛰️', targetScore: 86, bonusFollowers: 240000, checkTwist: (p) => (p?.eval?.bugsMissed ?? 0) === 0 },
];

export const RIVALS = RIVAL_DEFS.map((r) => Object.defineProperties({ ...r }, {
  name: { enumerable: true, get: () => t(`world.rivals.${r.id}.name`) },
  title: { enumerable: true, get: () => t(`world.rivals.${r.id}.title`) },
  twistLabel: { enumerable: true, get: () => t(`world.rivals.${r.id}.twistLabel`) },
  taunt: { enumerable: true, get: () => t(`world.rivals.${r.id}.taunt`) },
}));

export function localizeRival(rival) {
  if (!rival) return null;
  const def = RIVALS.find((r) => r.id === rival.id);
  if (!def) return rival;
  return {
    ...rival,
    icon: def.icon,
    name: def.name,
    title: def.title,
    twistLabel: def.twistLabel,
    taunt: def.taunt,
  };
}

export function getCurrentRival(state) {
  if (state.activeClash) {
    return { ...localizeRival(state.activeClash), defeated: false };
  }
  const defeatedIds = state.rivalDefeated || [];
  const rank = state.rankIndex || 0;
  const pending = RIVALS.find((r) => r.rankIndex <= rank && !defeatedIds.includes(r.id));
  if (pending) return { ...localizeRival(pending), defeated: false };
  const rival = RIVALS[rank] || null;
  return rival ? { ...localizeRival(rival), defeated: defeatedIds.includes(rival.id) } : null;
}

export function checkRivalClashTrigger(state) {
  if (state.activeClash) return null;
  const defeatedIds = state.rivalDefeated || [];
  const followers = state.followers || 0;
  const rival = RIVALS.find((r) => {
    if (defeatedIds.includes(r.id)) return false;
    const nextRank = RANKS[r.rankIndex + 1];
    if (!nextRank) return false;
    return followers >= Math.floor(nextRank.minFollowers * 0.75);
  });
  if (!rival) return null;
  state.activeClash = {
    id: rival.id, rankIndex: rival.rankIndex, icon: rival.icon,
    name: rival.name, title: rival.title, targetScore: rival.targetScore,
    twistLabel: rival.twistLabel, bonusFollowers: rival.bonusFollowers,
    taunt: rival.taunt, attempts: 0,
  };
  return localizeRival(state.activeClash);
}

export function resolveRivalClash(state, post) {
  const clash = state.activeClash;
  if (!clash) return null;
  const loc = localizeRival(clash);
  const rivalDef = RIVALS.find((r) => r.id === clash.id);
  const score = post?.score || post?.eval?.score || 0;
  const twistOk = rivalDef?.checkTwist ? rivalDef.checkTwist(post) : true;
  if (score >= clash.targetScore && twistOk) {
    if (!Array.isArray(state.rivalDefeated)) state.rivalDefeated = [];
    if (!state.rivalDefeated.includes(clash.id)) state.rivalDefeated.push(clash.id);
    const doc = getDoctrine(state.doctrine);
    const mult = doc?.clashRewardMult || 1;
    const stolen = Math.round(clash.bonusFollowers * mult);
    const cashBonus = Math.max(50, Math.round(stolen * 0.35));
    state.followers += stolen;
    state.money += cashBonus;
    state.credibility = Math.min(100, (state.credibility ?? 70) + 8);
    state.activeClash = null;
    return {
      won: true, rival: loc, followersStolen: stolen, cashBonus,
      text: t('world.rivalResults.won', { name: loc.name, score, target: clash.targetScore, stolen, cash: cashBonus }),
    };
  }
  clash.attempts = (clash.attempts || 0) + 1;
  state.credibility = Math.max(0, (state.credibility ?? 70) - 3);
  const twistStr = loc.twistLabel || t('ui.feed.clashScoreFallback', { score: clash.targetScore });
  const twistHint = score >= clash.targetScore && !twistOk
    ? t('world.rivalResults.twistFailed', { twist: twistStr })
    : (loc.twistLabel
      ? t('world.rivalResults.scoreNeeded', { score, target: clash.targetScore, twist: loc.twistLabel })
      : t('world.rivalResults.scoreNeededSimple', { score, target: clash.targetScore }));
  return {
    won: false, rival: loc, targetScore: clash.targetScore, twistFailed: score >= clash.targetScore && !twistOk,
    text: t('world.rivalResults.lost', { name: loc.name, hint: twistHint }),
  };
}
