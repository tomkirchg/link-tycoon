import { TOPICS } from './postOptions.js';
import { t } from '../i18n.js';

export function getTrendLabel(trend) {
  if (!trend) return '';
  const tp = TOPICS.find((x) => x.id === trend.topicId);
  return tp ? `${tp.icon} ${tp.label}` : (trend.label || '');
}

export function pickWeeklyTrend(rankIndex, prevTopicId = null) {
  const unlocked = TOPICS.filter((tItem) => tItem.minRank <= rankIndex);
  const pool = unlocked.length > 1 ? unlocked.filter((tItem) => tItem.id !== prevTopicId) : unlocked;
  const chosen = pool[Math.floor(Math.random() * pool.length)] || TOPICS[0];
  return { topicId: chosen.id, label: `${chosen.icon} ${chosen.label}`, weeksLeft: 2 };
}

const PATCH_IDS = [
  'video_boom', 'ai_crackdown', 'clash_boost', 'b2b_serious',
  'emoji_flood', 'authenticity', 'longform_love', 'hype_frenzy',
];

export const ALGO_PATCHES = PATCH_IDS.map((id) => Object.defineProperties({ id }, {
  name: { enumerable: true, get: () => t(`events.patches.${id}.name`) },
  buffText: { enumerable: true, get: () => t(`events.patches.${id}.buffText`) },
  nerfText: { enumerable: true, get: () => t(`events.patches.${id}.nerfText`) },
}));

export function getAlgoPatch(patch) {
  if (!patch) return null;
  const def = ALGO_PATCHES.find((p) => p.id === patch.id);
  return def ? { id: def.id, name: def.name, buffText: def.buffText, nerfText: def.nerfText, weeksLeft: patch.weeksLeft || 1 } : patch;
}

export function pickAlgoPatch(currentId = null) {
  const pool = ALGO_PATCHES.filter((p) => p.id !== currentId);
  const chosen = pool[Math.floor(Math.random() * pool.length)] || ALGO_PATCHES[0];
  return { id: chosen.id, name: chosen.name, buffText: chosen.buffText, nerfText: chosen.nerfText, weeksLeft: 2 };
}

const capFollowers = (s, pct, minVal) => Math.min(Math.round(140 + Math.pow((s.rankIndex || 0) + 1, 3) * 320), Math.max(minVal, Math.round((s.followers || 0) * pct)));
const capCash = (s, base) => Math.round(base * (1 + Math.pow(s.rankIndex || 0, 2.3) * 1.8));
const getEventCost = (s, pct) => Math.max(20, Math.round(Math.max(0, s.money || 0) * pct));
const canAffordEffect = (s, eff) => !(eff.cost && (s.money || 0) < getEventCost(s, eff.cost)) && !(eff.energy < 0 && (s.energy || 0) < Math.abs(eff.energy));

function runEffect(s, eff) {
  const parts = [];
  if (eff.fPct) { const g = capFollowers(s, eff.fPct, eff.fMin || 15); s.followers += g; parts.push(t('events.effectParts.followersGain', { val: g })); }
  if (eff.fLoss) { const l = Math.min(s.followers, Math.round((s.followers || 0) * eff.fLoss)); s.followers = Math.max(0, s.followers - l); if (l > 0) parts.push(t('events.effectParts.followersLoss', { val: l })); }
  if (eff.cash) { const c = capCash(s, eff.cash); s.money += c; parts.push(t('events.effectParts.cashGain', { val: c })); }
  if (eff.cost) { const cost = getEventCost(s, eff.cost); s.money -= cost; parts.push(t('events.effectParts.cashLoss', { val: cost })); }
  if (eff.energy) s.energy = Math.max(0, Math.min(s.maxEnergy, s.energy + eff.energy));
  if (eff.fullEnergy) s.energy = s.maxEnergy;
  if (eff.cred) { s.credibility = Math.max(0, Math.min(100, (s.credibility ?? 70) + eff.cred)); parts.push(t('events.effectParts.credDelta', { sign: eff.cred > 0 ? '+' : '', val: eff.cred })); }
  if (eff.nextMod) s.nextPostMod = { ...eff.nextMod, label: eff.nextMod.modKey ? t(eff.nextMod.modKey) : eff.nextMod.label };
  if (eff.followUp) { if (!Array.isArray(s.pendingFollowUps)) s.pendingFollowUps = []; s.pendingFollowUps.push({ weeksLeft: 2, key: eff.followUp }); }
  const msg = eff.msgKey ? t(eff.msgKey) : (eff.msg || '');
  return `${msg}${parts.length ? ` (${parts.join(', ')})` : ''}`;
}

const FOLLOW_UPS = {
  socks_scandal: (s) => runEffect(s, { fLoss: 0.04, cred: -8, msgKey: 'events.followUps.socks_scandal.msg' }),
  fake_friend_call: (s) => runEffect(s, { cred: -7, nextMod: { reachMult: 1.35, modKey: 'events.followUps.fake_friend_call.modLabel' }, msgKey: 'events.followUps.fake_friend_call.msg' }),
  ghost_expose: (s) => runEffect(s, { cred: -9, fPct: 0.05, fMin: 25, msgKey: 'events.followUps.ghost_expose.msg' }),
  tax_audit: (s) => runEffect(s, { cost: 0.12, cred: 5, msgKey: 'events.followUps.tax_audit.msg' }),
  tedx_viral: (s) => runEffect(s, { fPct: 0.09, fMin: 45, cred: 6, msgKey: 'events.followUps.tedx_viral.msg' }),
};

export function resolveFollowUp(state) {
  if (!Array.isArray(state.pendingFollowUps)) state.pendingFollowUps = [];
  if (state.pendingFollowUp) { state.pendingFollowUps.push(state.pendingFollowUp); state.pendingFollowUp = null; }
  if (!state.pendingFollowUps.length) return null;
  const remaining = [], messages = [];
  for (const fu of state.pendingFollowUps) {
    fu.weeksLeft -= 1;
    if (fu.weeksLeft > 0) remaining.push(fu);
    else if (FOLLOW_UPS[fu.key]) messages.push(FOLLOW_UPS[fu.key](state));
  }
  state.pendingFollowUps = remaining;
  return messages.length ? messages.join(' · ') : null;
}

const RAW_EVENTS = [
  ['bad_buzz', { energy: -15, fPct: 0.08, fMin: 25, cred: -4 }, { energy: 15, fLoss: 0.03, cred: 4 }],
  ['podcast_inv', { energy: -20, fPct: 0.1, fMin: 35, cred: 4 }, { cash: 130, cred: -2 }],
  ['sponsor_socks', { cash: 240, cred: -7, followUp: 'socks_scandal' }, { fPct: 0.06, fMin: 20, cred: 8 }],
  ['billionaire_like', { fPct: 0.11, fMin: 40, cred: -5, followUp: 'fake_friend_call' }, { cash: 150 }],
  ['burnout_alert', { cost: 0.12, fullEnergy: true, cred: 5 }, { cred: -5, nextMod: { scoreDelta: 6, reachMult: 1.25, modKey: 'events.events.burnout_alert.choices.1.modLabel' } }],
  ['tedx_parking', { energy: -20, cred: 6, followUp: 'tedx_viral' }, { cash: 180, cred: -3 }],
  ['ai_leak', { cost: 0.1, cred: 2 }, { fPct: 0.07, fMin: 30, cred: -5, followUp: 'ghost_expose' }],
  ['algo_insider', { energy: -10, nextMod: { scoreDelta: 10, modKey: 'events.events.algo_insider.choices.0.modLabel' } }, { fPct: 0.08, fMin: 30, cred: 5 }],
  ['hr_award', { cost: 0.1, cred: 9 }, { fPct: 0.07, fMin: 25, cred: 6 }],
  ['coffee_truck', { energy: 25, cred: 3 }, { energy: -10, cred: -4, nextMod: { reachMult: 1.3, modKey: 'events.events.coffee_truck.choices.1.modLabel' } }],
  ['dubai_tax', { cash: 280, cred: -6, followUp: 'tax_audit' }, { cred: 8, fPct: 0.04, fMin: 15 }],
  ['intern_tiktok', { fPct: 0.09, fMin: 30, cred: 6 }, { energy: 10, cred: -5 }],
  ['vc_dinner', { energy: -15, cash: 190, cred: 5 }, { nextMod: { scoreDelta: 8, moneyMult: 1.25, modKey: 'events.events.vc_dinner.choices.1.modLabel' } }],
  ['troll_army', { fPct: 0.08, fMin: 35, cred: -5 }, { cred: 6, energy: 15 }],
  ['book_deal', { cash: 210, energy: -15, cred: 5 }, { nextMod: { moneyMult: 1.4, modKey: 'events.events.book_deal.choices.1.modLabel' } }],
  ['media_interview', { fPct: 0.1, fMin: 40, cred: -6 }, { cred: 9, fPct: 0.05, fMin: 20 }],
];

function makeChoice(id, idx, eff) {
  return Object.defineProperties({
    canAfford: (s) => canAffordEffect(s, eff),
    apply: (s) => runEffect(s, { ...eff, msgKey: `events.events.${id}.choices.${idx}.msg` }),
  }, {
    label: { enumerable: true, get: () => t(`events.events.${id}.choices.${idx}.label`) },
  });
}

export const RANDOM_EVENTS = RAW_EVENTS.map(([id, e1, e2]) => Object.defineProperties({
  id,
  choices: [makeChoice(id, 0, e1), makeChoice(id, 1, e2)],
}, {
  title: { enumerable: true, get: () => t(`events.events.${id}.title`) },
  text: { enumerable: true, get: () => t(`events.events.${id}.text`) },
}));
