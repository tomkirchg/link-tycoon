import { STYLES, TOPICS } from './data/postOptions.js';
import { t } from './i18n.js';

const CONTRACT_TEMPLATES = [
  { id: 'saas_cloud', icon: '☁️', reqType: 'style', styles: ['corpo', 'listicle'] },
  { id: 'hustle_fuel', icon: '⚡', reqType: 'style', styles: ['provoc', 'story'] },
  { id: 'rh_zen', icon: '🌿', reqType: 'style', styles: ['humble', 'story'] },
  { id: 'ai_copilot', icon: '🤖', reqType: 'style', styles: ['ai_gen', 'listicle'] },
  { id: 'kpi_watch', icon: '⌚', reqType: 'clean', maxCringe: 45 },
  { id: 'b2b_summit', icon: '🎤', reqType: 'topic' },
];

export function getContractSponsor(c) {
  if (!c) return '';
  const tplId = c.templateId || (typeof c.id === 'string' ? c.id.replace(/_\d+$/, '') : '');
  const key = `world.contracts.sponsors.${tplId}`;
  const loc = tplId ? t(key) : '';
  return loc && loc !== key ? loc : (c.sponsor || c.title || '');
}

export function getContractRequirement(c) {
  if (!c) return '';
  const minScore = c.minScore ?? 60;
  if (c.reqStyle) {
    const st = STYLES.find((x) => x.id === c.reqStyle) || STYLES[0];
    return t('world.contracts.reqStyle', { icon: st.icon, label: st.label, minScore });
  }
  if (c.reqTopic) {
    const tp = TOPICS.find((x) => x.id === c.reqTopic) || TOPICS[0];
    return t('world.contracts.reqTopic', { icon: tp.icon, label: tp.label, minScore });
  }
  if (c.maxCringe !== null && c.maxCringe !== undefined) {
    return t('world.contracts.reqClean', { maxCringe: c.maxCringe, minScore });
  }
  return t('world.contracts.reqDefault', { minScore });
}

export function maybeSpawnContract(state, force = false) {
  if (state.activeContract) return null;
  if ((state.credibility ?? 70) < 55) return null;
  if (!force && (state.week < 2 || Math.random() > 0.45)) return null;

  const r = state.rankIndex || 0;
  const tpl = CONTRACT_TEMPLATES[Math.floor(Math.random() * CONTRACT_TEMPLATES.length)];
  const minScore = Math.min(86, 58 + r * 4);
  const rewardCash = Math.round((180 + Math.pow(r + 1, 2.65) * 420) * (0.9 + Math.random() * 0.2));
  const rewardCred = 6 + Math.min(6, r);
  const contract = {
    id: `${tpl.id}_${state.week}`,
    templateId: tpl.id,
    icon: tpl.icon,
    sponsor: t(`world.contracts.sponsors.${tpl.id}`),
    minScore,
    rewardCash,
    rewardCred,
    weeksLeft: 3,
    reqStyle: null,
    reqTopic: null,
    maxCringe: null,
    requirementText: '',
  };

  if (tpl.reqType === 'style') {
    const sid = tpl.styles[Math.floor(Math.random() * tpl.styles.length)];
    contract.reqStyle = (STYLES.find((x) => x.id === sid) || STYLES[0]).id;
  } else if (tpl.reqType === 'topic') {
    const unlocked = TOPICS.filter((tp) => tp.minRank <= r);
    contract.reqTopic = (unlocked[Math.floor(Math.random() * unlocked.length)] || TOPICS[0]).id;
  } else if (tpl.reqType === 'clean') {
    contract.maxCringe = tpl.maxCringe;
  }
  contract.requirementText = getContractRequirement(contract);

  state.activeContract = contract;
  return contract;
}

export function checkContractCompletion(state, post) {
  const c = state.activeContract;
  if (!c || !post) return null;
  const score = post.score ?? post.eval?.score ?? 0;
  if (score < c.minScore) return null;

  const cfg = post.config || {};
  if (c.reqStyle && cfg.styleId !== c.reqStyle) return null;
  if (c.reqTopic && cfg.topicId !== c.reqTopic) return null;
  if (c.maxCringe !== null && (cfg.sliders?.cringe ?? 50) > c.maxCringe) return null;

  state.money += c.rewardCash;
  state.credibility = Math.min(100, (state.credibility ?? 70) + c.rewardCred);
  state.contractsCompleted = (state.contractsCompleted || 0) + 1;
  state.activeContract = null;
  const sponsor = getContractSponsor(c);

  return {
    completed: true,
    contract: c,
    cash: c.rewardCash,
    cred: c.rewardCred,
    text: t('world.contracts.completed', { sponsor, cash: c.rewardCash, cred: c.rewardCred }),
  };
}

export function declineContract(state) {
  if (!state.activeContract) return false;
  state.activeContract = null;
  return true;
}
