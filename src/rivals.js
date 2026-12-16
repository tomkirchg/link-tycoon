import { RANKS } from './state.js';
import { getDoctrine } from './data/doctrines.js';

export const RIVALS = [
  {
    id: 'leo_dropship', rankIndex: 0, icon: '🧢', name: 'Léo DropShip',
    title: 'Prince des Gourde-Funnels', targetScore: 58, bonusFollowers: 85,
    twistLabel: 'Score ≥ 58', checkTwist: () => true,
    taunt: '« Tu postes depuis le CROUS ? Moi je scale déjà des gourdes sur TikTok. »',
  },
  {
    id: 'chloe_latte', rankIndex: 1, icon: '🥐', name: 'Chloé Café-Lait',
    title: 'Reine des Carrousels Canva', targetScore: 65, bonusFollowers: 360,
    twistLabel: 'Score ≥ 65 · Hors Listicle',
    checkTwist: (p) => p?.config?.styleId !== 'listicle',
    taunt: '« Mes slides pastel écrasent tes posts de stagiaire. Prouve-moi le contraire ! »',
  },
  {
    id: 'maxime_kpi', rankIndex: 2, icon: '📊', name: 'Maxime KPI',
    title: 'Évangéliste Tableau Croisé', targetScore: 70, bonusFollowers: 1500,
    twistLabel: 'Score ≥ 70 · Égo ≤ 55%',
    checkTwist: (p) => (p?.config?.sliders?.cringe ?? 50) <= 55,
    taunt: '« Ton taux d’engagement est inférieur à mon ROI matinal de 5h12. »',
  },
  {
    id: 'berenice_zen', rankIndex: 3, icon: '🧘', name: 'Bérénice Mindfulness',
    title: 'Coach Alignement B2B', targetScore: 75, bonusFollowers: 5600,
    twistLabel: 'Score ≥ 75 · Émotion ≥ 55%',
    checkTwist: (p) => (p?.config?.sliders?.emotion ?? 50) >= 55,
    taunt: '« Respire, aligne tes chakras corporate… et regarde-moi te doubler. »',
  },
  {
    id: 'kevin_scale', rankIndex: 4, icon: '🚀', name: 'Kévin Scale-Up',
    title: 'Serial Founder 12M€ Seed', targetScore: 78, bonusFollowers: 22000,
    twistLabel: 'Score ≥ 78 · Hors IA',
    checkTwist: (p) => p?.config?.styleId !== 'ai_gen',
    taunt: '« J’ai levé 12M€ avec 3 slides IA. Montre-moi un vrai post viral ! »',
  },
  {
    id: 'vicomte_dubai', rankIndex: 5, icon: '🏎️', name: 'Vicomte Dubaï',
    title: 'Mentor Masterclass Dorée', targetScore: 82, bonusFollowers: 78000,
    twistLabel: 'Score ≥ 82 · Méga-Thread',
    checkTwist: (p) => (p?.config?.formatId || p?.eval?.formatId) === 'thread',
    taunt: '« Tu parles mindset en classe éco, moi je close en Lamborghini. »',
  },
  {
    id: 'jean_elon', rankIndex: 6, icon: '🛰️', name: 'Jean-Elon Synergie',
    title: 'Empereur de l’Algorithme', targetScore: 86, bonusFollowers: 240000,
    twistLabel: 'Score ≥ 86 · 0 Bug',
    checkTwist: (p) => (p?.eval?.bugsMissed ?? 0) === 0,
    taunt: '« L’algorithme, c’est moi. Bat mon score ou quitte l’orbite ! »',
  },
];

export function getCurrentRival(state) {
  if (state.activeClash) {
    const def = RIVALS.find((r) => r.id === state.activeClash.id);
    return { ...(def || {}), ...state.activeClash, defeated: false };
  }
  const defeatedIds = state.rivalDefeated || [];
  const rank = state.rankIndex || 0;
  const pending = RIVALS.find((r) => r.rankIndex <= rank && !defeatedIds.includes(r.id));
  if (pending) return { ...pending, defeated: false };
  const rival = RIVALS[rank] || null;
  return rival ? { ...rival, defeated: defeatedIds.includes(rival.id) } : null;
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
  return state.activeClash;
}

export function resolveRivalClash(state, post) {
  const clash = state.activeClash;
  if (!clash) return null;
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
      won: true, rival: clash, followersStolen: stolen, cashBonus,
      text: `⚔️ ${clash.name} écrasé (${score}/${clash.targetScore}) ! +${stolen} abonnés volés & +${cashBonus} € !`,
    };
  }
  clash.attempts = (clash.attempts || 0) + 1;
  state.credibility = Math.max(0, (state.credibility ?? 70) - 3);
  const twistHint = score >= clash.targetScore && !twistOk
    ? `Contrainte ratée (${clash.twistLabel || `Score ≥ ${clash.targetScore}`})`
    : `${score}/${clash.targetScore} requis · ${clash.twistLabel || ''}`.trim();
  return {
    won: false, rival: clash, targetScore: clash.targetScore, twistFailed: score >= clash.targetScore && !twistOk,
    text: `😈 ${clash.name} résiste (${twistHint}) ! Retente ta chance !`,
  };
}
