import { TOPICS } from './postOptions.js';

export function pickWeeklyTrend(rankIndex, prevTopicId = null) {
  const unlocked = TOPICS.filter((t) => t.minRank <= rankIndex);
  const pool = unlocked.length > 1 ? unlocked.filter((t) => t.id !== prevTopicId) : unlocked;
  const chosen = pool[Math.floor(Math.random() * pool.length)] || TOPICS[0];
  return {
    topicId: chosen.id,
    label: `${chosen.icon} ${chosen.label}`,
    weeksLeft: 2,
  };
}

export const RANDOM_EVENTS = [
  {
    id: 'bad_buzz',
    title: '🔥 Alerte Bad Buzz !',
    text: 'Un internaute a ressorti un vieux message où tu disais aimer les vacances. Ton auditoire corpo est choqué.',
    choices: [
      {
        label: '😭 Poster un selfie d’excuses larmoyant (-15 ⚡, +18% 👥)',
        apply: (s) => {
          const g = Math.max(25, Math.round(s.followers * 0.18));
          s.energy = Math.max(0, s.energy - 15);
          s.followers += g;
          return `Ton mea culpa a ému tout CorpoNet (+${g} abonnés) !`;
        },
      },
      {
        label: '🧱 Bloquer et passer à autre chose (+15 ⚡, -5% 👥)',
        apply: (s) => {
          const loss = Math.round(s.followers * 0.05);
          s.followers = Math.max(0, s.followers - loss);
          s.energy = Math.min(s.maxEnergy, s.energy + 15);
          return `Calme retrouvé (+15 ⚡, -${loss} abonnés).`;
        },
      },
    ],
  },
  {
    id: 'podcast_inv',
    title: '🎙️ Invitation Podcast « 4h du Mat »',
    text: 'Un animateur en col roulé noir t’invite à parler 2 heures de ta routine matinale et de ta passion pour Excel.',
    choices: [
      {
        label: '🎤 Accepter gratuitement (-20 ⚡, +22% 👥)',
        apply: (s) => {
          const g = Math.max(40, Math.round(s.followers * 0.22));
          s.energy = Math.max(0, s.energy - 20);
          s.followers += g;
          return `Passage légendaire en podcast (+${g} abonnés) !`;
        },
      },
      {
        label: '💶 Facturer ta présence VIP (+Cachet €)',
        apply: (s) => {
          const cash = Math.max(120, Math.round((s.money * 0.25) + 150 * (s.rankIndex + 1)));
          s.money += cash;
          return `Contrat signé ! +${cash} € dans la trésorerie.`;
        },
      },
    ],
  },
  {
    id: 'sponsor_socks',
    title: '🧦 Partenariat Douteux : Chaussettes IA',
    text: 'Une startup de « chaussettes connectées Web3 » t’offre un gros chèque pour vanter leurs bienfaits sur le ROI.',
    choices: [
      {
        label: '🤑 Accepter le chèque (+Gros cash €, -8% 👥)',
        apply: (s) => {
          const cash = Math.max(200, Math.round(280 * (s.rankIndex + 1) + s.money * 0.35));
          const loss = Math.round(s.followers * 0.08);
          s.money += cash;
          s.followers = Math.max(0, s.followers - loss);
          return `+${cash} € encaissés ! (-${loss} abonnés déçus).`;
        },
      },
      {
        label: '😇 Refuser publiquement avec un post moralisateur (+14% 👥)',
        apply: (s) => {
          const g = Math.max(30, Math.round(s.followers * 0.14));
          s.followers += g;
          return `Ton intégrité exemplaire fait le buzz (+${g} abonnés) !`;
        },
      },
    ],
  },
  {
    id: 'billionaire_like',
    title: '💎 Un Milliardaire a Liké par Erreur',
    text: 'Le PDG d’une méga-tech a glissé son pouce sur ton dernier post à 3h du matin avant de se raviser.',
    choices: [
      {
        label: '📸 Faire une capture d’écran + thread sur « notre amitié » (+26% 👥)',
        apply: (s) => {
          const g = Math.max(50, Math.round(s.followers * 0.26));
          s.followers += g;
          return `Tout le réseau te croit dans son cercle privé (+${g} abonnés) !`;
        },
      },
      {
        label: '📩 Lui envoyer un pitch deck de 48 slides (+Cash €)',
        apply: (s) => {
          const cash = Math.max(160, Math.round(220 * (s.rankIndex + 1) + s.money * 0.2));
          s.money += cash;
          return `Son assistant t’a payé un audit pour que tu arrêtes d’écrire (+${cash} €).`;
        },
      },
    ],
  },
  {
    id: 'burnout_alert',
    title: '🪫 Alerte Burn-Out Algorithmique',
    text: 'Tu vois des emojis 🚀 même quand tu fermes les yeux. Ton médecin recommande de toucher de l’herbe.',
    choices: [
      {
        label: '🌴 Retraite détox à Bali (-15% €, Énergie 100%, +10% 👥)',
        apply: (s) => {
          const cost = Math.round(s.money * 0.15);
          const g = Math.max(20, Math.round(s.followers * 0.1));
          s.money = Math.max(0, s.money - cost);
          s.energy = s.maxEnergy;
          s.followers += g;
          return `Rechargé à 100% ⚡ + photos plage (+${g} abonnés, -${cost} €).`;
        },
      },
      {
        label: '🔥 Poster « Le burn-out m’a appris le scale » (-20 ⚡, +15% 👥)',
        apply: (s) => {
          const g = Math.max(30, Math.round(s.followers * 0.15));
          s.energy = Math.max(0, s.energy - 20);
          s.followers += g;
          return `Tes cernes inspirent la nation startup (+${g} abonnés) !`;
        },
      },
    ],
  },
];
