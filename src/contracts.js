import { STYLES, TOPICS } from './data/postOptions.js';

const CONTRACT_TEMPLATES = [
  { id: 'saas_cloud', icon: '☁️', sponsor: 'CloudSynergie SaaS', reqType: 'style', styles: ['corpo', 'listicle'] },
  { id: 'hustle_fuel', icon: '⚡', sponsor: 'HustleFuel Energy', reqType: 'style', styles: ['provoc', 'story'] },
  { id: 'rh_zen', icon: '🌿', sponsor: 'Agence RH Bienveillance+', reqType: 'style', styles: ['humble', 'story'] },
  { id: 'ai_copilot', icon: '🤖', sponsor: 'PromptMaster Pro', reqType: 'style', styles: ['ai_gen', 'listicle'] },
  { id: 'kpi_watch', icon: '⌚', sponsor: 'KPI-Watch Suisse', reqType: 'clean', maxCringe: 45 },
  { id: 'b2b_summit', icon: '🎤', sponsor: 'Sommet B2B Paris', reqType: 'topic' },
];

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
    icon: tpl.icon,
    sponsor: tpl.sponsor,
    minScore,
    rewardCash,
    rewardCred,
    weeksLeft: 3,
    reqStyle: null,
    reqTopic: null,
    maxCringe: null,
    requirementText: `Score ≥ ${minScore}/100`,
  };

  if (tpl.reqType === 'style') {
    const sid = tpl.styles[Math.floor(Math.random() * tpl.styles.length)];
    const st = STYLES.find((x) => x.id === sid) || STYLES[0];
    contract.reqStyle = st.id;
    contract.requirementText = `Style ${st.icon} ${st.label} · Score ≥ ${minScore}`;
  } else if (tpl.reqType === 'topic') {
    const unlocked = TOPICS.filter((t) => t.minRank <= r);
    const tp = unlocked[Math.floor(Math.random() * unlocked.length)] || TOPICS[0];
    contract.reqTopic = tp.id;
    contract.requirementText = `Sujet ${tp.icon} ${tp.label} · Score ≥ ${minScore}`;
  } else if (tpl.reqType === 'clean') {
    contract.maxCringe = tpl.maxCringe;
    contract.requirementText = `Égo ≤ ${tpl.maxCringe}% · Score ≥ ${minScore}`;
  }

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

  return {
    completed: true,
    contract: c,
    cash: c.rewardCash,
    cred: c.rewardCred,
    text: `🤝 Contrat ${c.sponsor} validé ! +${c.rewardCash} € · +${c.rewardCred} Crédibilité`,
  };
}

export function declineContract(state) {
  if (!state.activeContract) return false;
  state.activeContract = null;
  return true;
}
