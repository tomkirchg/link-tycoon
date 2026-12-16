import { TOPICS } from './postOptions.js';

export function pickWeeklyTrend(rankIndex, prevTopicId = null) {
  const unlocked = TOPICS.filter((t) => t.minRank <= rankIndex);
  const pool = unlocked.length > 1 ? unlocked.filter((t) => t.id !== prevTopicId) : unlocked;
  const chosen = pool[Math.floor(Math.random() * pool.length)] || TOPICS[0];
  return { topicId: chosen.id, label: `${chosen.icon} ${chosen.label}`, weeksLeft: 2 };
}

export const ALGO_PATCHES = [
  { id: 'video_boom', name: 'Patch v4.2 · Boom Vidéo', buffText: 'Story/Humble +7 score', nerfText: 'Listicle -7 score' },
  { id: 'ai_crackdown', name: 'Patch v4.3 · Chasse à l’IA', buffText: 'Story/Émotion≥60 +8', nerfText: 'Style IA -12 score' },
  { id: 'clash_boost', name: 'Patch v4.4 · Prime Clash', buffText: 'Provoc +8 & ×1.25 portée', nerfText: 'Corpo -7 score' },
  { id: 'b2b_serious', name: 'Patch v4.5 · Retour B2B', buffText: 'Corpo/Listicle +7', nerfText: 'Égo≥70 -10 score' },
  { id: 'emoji_flood', name: 'Patch v4.6 · Émoji-Mania', buffText: 'Emojis≥65 +7 score', nerfText: 'Emojis≤30 -6 score' },
  { id: 'authenticity', name: 'Patch v4.7 · Ère Authentique', buffText: 'Égo≤40 +8 & +4 créd.', nerfText: 'Humble-Brag -7 score' },
  { id: 'longform_love', name: 'Patch v4.8 · Gloire Threads', buffText: 'Thread +9 & ×1.2 portée', nerfText: 'Hot Take -6 score' },
  { id: 'hype_frenzy', name: 'Patch v4.9 · Micro-Attention', buffText: 'Hot Take +9 & ×1.25 portée', nerfText: 'Buzzwords≥70 -8' },
];

export function pickAlgoPatch(currentId = null) {
  const pool = ALGO_PATCHES.filter((p) => p.id !== currentId);
  const chosen = pool[Math.floor(Math.random() * pool.length)] || ALGO_PATCHES[0];
  return { ...chosen, weeksLeft: 2 };
}

const capFollowers = (s, pct, minVal) => Math.min(Math.round(140 + Math.pow((s.rankIndex || 0) + 1, 3) * 320), Math.max(minVal, Math.round((s.followers || 0) * pct)));
const capCash = (s, base) => Math.round(base * (1 + Math.pow(s.rankIndex || 0, 2.3) * 1.8));
const getEventCost = (s, pct) => Math.max(20, Math.round(Math.max(0, s.money || 0) * pct));
const canAffordEffect = (s, eff) => !(eff.cost && (s.money || 0) < getEventCost(s, eff.cost)) && !(eff.energy < 0 && (s.energy || 0) < Math.abs(eff.energy));

function runEffect(s, eff) {
  const parts = [];
  if (eff.fPct) { const g = capFollowers(s, eff.fPct, eff.fMin || 15); s.followers += g; parts.push(`+${g} ab.`); }
  if (eff.fLoss) { const l = Math.min(s.followers, Math.round((s.followers || 0) * eff.fLoss)); s.followers = Math.max(0, s.followers - l); if (l > 0) parts.push(`-${l} ab.`); }
  if (eff.cash) { const c = capCash(s, eff.cash); s.money += c; parts.push(`+${c} €`); }
  if (eff.cost) { const cost = getEventCost(s, eff.cost); s.money -= cost; parts.push(`-${cost} €`); }
  if (eff.energy) s.energy = Math.max(0, Math.min(s.maxEnergy, s.energy + eff.energy));
  if (eff.fullEnergy) s.energy = s.maxEnergy;
  if (eff.cred) { s.credibility = Math.max(0, Math.min(100, (s.credibility ?? 70) + eff.cred)); parts.push(`${eff.cred > 0 ? '+' : ''}${eff.cred} créd.`); }
  if (eff.nextMod) s.nextPostMod = { ...eff.nextMod };
  if (eff.followUp) { if (!Array.isArray(s.pendingFollowUps)) s.pendingFollowUps = []; s.pendingFollowUps.push({ weeksLeft: 2, key: eff.followUp }); }
  return `${eff.msg}${parts.length ? ` (${parts.join(', ')})` : ''}`;
}

const FOLLOW_UPS = {
  socks_scandal: (s) => runEffect(s, { fLoss: 0.04, cred: -8, msg: '🧦 Scandale ! Les Chaussettes IA ont pris feu en live' }),
  fake_friend_call: (s) => runEffect(s, { cred: -7, nextMod: { reachMult: 1.35, label: 'Drama Milliardaire' }, msg: '💎 Le milliardaire a démenti publiquement… mais ça buzze !' }),
  ghost_expose: (s) => runEffect(s, { cred: -9, fPct: 0.05, fMin: 25, msg: '🕵️ Un ex-stagiaire fuite tes prompts IA sur X' }),
  tax_audit: (s) => runEffect(s, { cost: 0.12, cred: 5, msg: '🏛️ Contrôle fiscal Dubaï réglé ! Dossier blanchi' }),
  tedx_viral: (s) => runEffect(s, { fPct: 0.09, fMin: 45, cred: 6, msg: '🎤 Ton replay TEDx Parking explose sur CorpoNet !' }),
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
  ['bad_buzz', '🔥 Alerte Bad Buzz !', 'Un internaute ressort un vieux post où tu aimais les vacances.',
    ['😭 Selfie d’excuses (-15 ⚡, +ab., -4 créd.)', { energy: -15, fPct: 0.08, fMin: 25, cred: -4, msg: 'Mea culpa viral !' }],
    ['🧱 Bloquer calmement (+15 ⚡, +4 créd.)', { energy: 15, fLoss: 0.03, cred: 4, msg: 'Sérénité retrouvée' }]],
  ['podcast_inv', '🎙️ Podcast « 4h du Mat »', 'Un hôte en col roulé noir t’invite 2h pour parler Excel.',
    ['🎤 Y aller gratis (-20 ⚡, +ab., +4 créd.)', { energy: -20, fPct: 0.1, fMin: 35, cred: 4, msg: 'Passage culte !' }],
    ['💶 Facturer VIP (+Cash €, -2 créd.)', { cash: 130, cred: -2, msg: 'Cachet encaissé' }]],
  ['sponsor_socks', '🧦 Sponsor Chaussettes IA', 'Une startup Web3 offre un gros chèque pour ses chaussettes.',
    ['🤑 Accepter (+Gros cash €, -7 créd., risque)', { cash: 240, cred: -7, followUp: 'socks_scandal', msg: 'Chèque signé !' }],
    ['😇 Refuser publiquement (+ab., +8 créd.)', { fPct: 0.06, fMin: 20, cred: 8, msg: 'Intégrité saluée' }]],
  ['billionaire_like', '💎 Like d’un Milliardaire', 'Un méga-PDG a glissé son pouce sur ton post à 3h du mat.',
    ['📸 Thread « notre amitié » (+ab., -5 créd., suite)', { fPct: 0.11, fMin: 40, cred: -5, followUp: 'fake_friend_call', msg: 'Réseau bluffé !' }],
    ['📩 Envoyer pitch deck (+Cash €)', { cash: 150, msg: 'Audit payé par son assistant' }]],
  ['burnout_alert', '🪫 Alerte Burn-Out Algo', 'Tu vois des 🚀 les yeux fermés. Ton médecin s’inquiète.',
    ['🌴 Détox Bali (-12% €, 100% ⚡, +5 créd.)', { cost: 0.12, fullEnergy: true, cred: 5, msg: 'Rechargé à bloc' }],
    ['🔥 Post « Le burn-out m’a scale » (-5 créd., boost post)', { cred: -5, nextMod: { scoreDelta: 6, reachMult: 1.25, label: 'Drama Burn-Out' }, msg: 'Prochain post dopé !' }]],
  ['tedx_parking', '🎤 Invitation TEDx Parking', 'Un TEDx sur un parking Carrefour te veut en keynote.',
    ['🎙️ Accepter (-20 ⚡, +6 créd., suite virale)', { energy: -20, cred: 6, followUp: 'tedx_viral', msg: 'Standing ovation !' }],
    ['💼 Vendre des places VIP (+Cash €)', { cash: 180, cred: -3, msg: 'Billetterie pleine' }]],
  ['ai_leak', '🤖 Fuite de tes Prompts', 'Un rival menace de révéler ton dossier « Prompts Larmes ».',
    ['🤫 Payer son silence (-10% €, +2 créd.)', { cost: 0.1, cred: 2, msg: 'Affaire étouffée' }],
    ['😈 Assumer 100% IA (+ab., -5 créd., suite)', { fPct: 0.07, fMin: 30, cred: -5, followUp: 'ghost_expose', msg: 'Assumé avec culot' }]],
  ['algo_insider', '🕵️ Fuite d’un Ingénieur Algo', 'Un ex-dev CorpoNet te glisse un tuyau contre un café.',
    ['☕ Écouter le secret (-10 ⚡, +10 score prochain post)', { energy: -10, nextMod: { scoreDelta: 10, label: 'Tuyau Algo' }, msg: 'Prochain post +10 score !' }],
    ['📢 Publier le scoop (+ab., +5 créd.)', { fPct: 0.08, fMin: 30, cred: 5, msg: 'Scoop ultra-partagé' }]],
  ['hr_award', '🏆 Trophée Top Voice', 'Un magazine B2B vend un badge « Top Voice Doré ».',
    ['💳 Acheter le badge (-10% €, +9 créd.)', { cost: 0.1, cred: 9, msg: 'Badge brillant affiché !' }],
    ['🔥 Dénoncer l’arnaque (+ab., +6 créd.)', { fPct: 0.07, fMin: 25, cred: 6, msg: 'Post vérité applaudi' }]],
  ['coffee_truck', '☕ Grève du Café', 'Pénurie mondiale d’arabica dans ton quartier d’affaires.',
    ['🍵 Passer au Matcha bio (+25 ⚡, +3 créd.)', { energy: 25, cred: 3, msg: 'Énergie zen' }],
    ['🤬 Rant contre les pauses (-10 ⚡, +30% portée post)', { energy: -10, cred: -4, nextMod: { reachMult: 1.3, label: 'Rant Café' }, msg: 'Prochain post boosté' }]],
  ['dubai_tax', '🌴 Conseil Fiscal Dubaï', 'Un influenceur te propose une holding « 100% légale ».',
    ['🤑 Signer (+Gros cash €, -6 créd., ⚠️ Risque fiscal)', { cash: 280, cred: -6, followUp: 'tax_audit', msg: 'Trésorerie gonflée !' }],
    ['🇫🇷 Payer tes impôts (+8 créd.)', { cred: 8, fPct: 0.04, fMin: 15, msg: 'Citoyen modèle' }]],
  ['intern_tiktok', '📱 Stagiaire Viral', 'Ton stagiaire t’a filmé en train de répéter un sourire.',
    ['😂 Reposter avec autodérision (+ab., +6 créd.)', { fPct: 0.09, fMin: 30, cred: 6, msg: 'Capital sympathie max !' }],
    ['⚖️ Envoyer un NDA (+10 ⚡, -5 créd.)', { energy: 10, cred: -5, msg: 'Vidéo retirée' }]],
  ['vc_dinner', '🍷 Dîner Investisseurs', 'Des VC parlent « synergies disruptives » autour d’un bordeaux.',
    ['🤝 Networker à fond (-15 ⚡, +Cash € & +5 créd.)', { energy: -15, cash: 190, cred: 5, msg: 'Deals noués !' }],
    ['✍️ Prendre des notes (+8 score & +25% cash post)', { nextMod: { scoreDelta: 8, moneyMult: 1.25, label: 'Notes VC' }, msg: 'Inspiration dorée' }]],
  ['troll_army', '🧌 Raid de Trolls', 'Un forum moque tes sauts de ligne toutes les 3 mots.',
    ['🔥 Répondre en provoc (+ab., -5 créd.)', { fPct: 0.08, fMin: 35, cred: -5, msg: 'Engagement record !' }],
    ['🧘 Ignorer dignement (+6 créd., +15 ⚡)', { cred: 6, energy: 15, msg: 'Zéro drama' }]],
  ['book_deal', '📚 Offre de Livre B2B', 'Un éditeur veut ton autobiographie en 90 pages gros caractères.',
    ['✍️ Signer l’avance (+Cash €, -15 ⚡, +5 créd.)', { cash: 210, energy: -15, cred: 5, msg: 'Best-seller gare SNCF !' }],
    ['📄 Transformer en PDF viral (+40% cash prochain post)', { nextMod: { moneyMult: 1.4, label: 'Tunnel PDF' }, msg: 'Prochain post ultra-rentable' }]],
  ['media_interview', '📺 Plateau TV Matinal', 'Une chaîne info t’invite 3 minutes sur « Les jeunes ne veulent plus bosser ».',
    ['🔥 Phrase choc en direct (+ab., -6 créd.)', { fPct: 0.1, fMin: 40, cred: -6, msg: 'Extrait partout !' }],
    ['🎓 Nuancer intelligemment (+9 créd., +ab.)', { cred: 9, fPct: 0.05, fMin: 20, msg: 'Respect unanime' }]],
];

export const RANDOM_EVENTS = RAW_EVENTS.map(([id, title, text, c1, c2]) => ({
  id, title, text,
  choices: [
    { label: c1[0], canAfford: (s) => canAffordEffect(s, c1[1]), apply: (s) => runEffect(s, c1[1]) },
    { label: c2[0], canAfford: (s) => canAffordEffect(s, c2[1]), apply: (s) => runEffect(s, c2[1]) },
  ],
}));
