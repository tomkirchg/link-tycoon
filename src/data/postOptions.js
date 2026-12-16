export const TOPICS = [
  { id: 'echec', label: 'Mon échec glorieux', icon: '📉', minRank: 0 },
  { id: 'cafe', label: 'Routine 4h30 & Bain Glacé', icon: '🥶', minRank: 0 },
  { id: 'ia', label: "L'IA va tout remplacer", icon: '🤖', minRank: 0 },
  { id: 'recrutement', label: 'Profil atypique embauché', icon: '🤝', minRank: 0 },
  { id: 'bebe', label: 'Mon chien/enfant & le B2B', icon: '🐶', minRank: 0 },
  { id: 'teletravail', label: 'Télétravail vs Open Space', icon: '🏠', minRank: 0 },
  { id: 'marathon', label: 'Marathon & Ventes B2B', icon: '🏃', minRank: 0 },
  { id: 'boulanger', label: 'Leçon du Boulanger / Caissier', icon: '🥖', minRank: 0 },
  { id: 'demission', label: 'Quitter un CDI à 150k€', icon: '🚪', minRank: 1 },
  { id: 'mariage', label: 'Mariage, Divorce & KPI', icon: '💍', minRank: 1 },
  { id: 'licenciement', label: 'Licenciement bienveillant', icon: '💔', minRank: 2 },
  { id: 'burnout', label: 'Mon Burn-Out M’a Sauvé', icon: '🪫', minRank: 2 },
  { id: 'freelance', label: 'TJM à 1500€ & Liberté', icon: '💻', minRank: 2 },
  { id: 'avion', label: 'Épiphanie en Classe Affaires', icon: '✈️', minRank: 3 },
  { id: 'bali', label: 'Digital Nomad à Bali', icon: '🌴', minRank: 3 },
  { id: 'million', label: '1M€ générés en 12 jours', icon: '💰', minRank: 4 },
];

export const HOOKS = [
  { id: 'unpopular', label: 'Opinion impopulaire :', text: 'Opinion impopulaire (mais quelqu’un doit le dire) :' },
  { id: 'stop', label: 'Arrêtez de scroller 30s', text: 'Arrêtez de scroller 30 secondes. Ce post peut sauver votre trimestre.' },
  { id: 'refused', label: "J'ai refusé 200k€ hier", text: "Hier, j'ai refusé un poste de VP à 200k€ + voiture de fonction." },
  { id: 'cry', label: "J'ai pleuré aux toilettes", text: "J'ai pleuré 14 minutes dans les toilettes de l'open space ce matin." },
  { id: 'secret', label: "Personne n'ose en parler", text: "99% des dirigeants le cachent. Aujourd'hui, je brise le silence." },
  { id: 'ai_intro', label: 'Dans un monde en mutation...', text: 'Dans un monde en constante mutation, il est crucial de naviguer vers l’excellence.' },
  { id: 'metro', label: 'Un inconnu dans le métro', text: "Ce matin, un inconnu dans le métro m'a regardé droit dans les yeux." },
  { id: 'quit', label: "J'ai failli tout supprimer", text: "J'ai failli fermer mon compte et partir élever des chèvres agiles." },
  { id: 'b2b_learn', label: 'Ce que ça m’a appris sur le B2B', text: "Ce qui vient de m'arriver est fou. Voici ce que ça m'a appris sur la vente B2B :" },
  { id: 'fire_best', label: "J'ai failli virer mon meilleur dev", text: "Hier, j'ai failli licencier mon meilleur élément à 9h02. Voici pourquoi :" },
  { id: 'school_lie', label: 'On ne vous le dit pas en école', text: "J'ai payé 45 000 € d'école de commerce pour apprendre zéro vérité. En voici une :" },
  { id: 'hesitate', label: "J'ai hésité à poster cette photo", text: "J'ai longtemps hésité avant de partager ce moment de vulnérabilité brute..." },
  { id: 'error_100', label: '98% des pros font cette erreur', text: "98% des professionnels font encore cette erreur fatale en 2026 :" },
  { id: 'elevator', label: 'Un milliardaire dans un ascenseur', text: "Un milliardaire m'a glissé une phrase dans un ascenseur à La Défense. Choc." },
  { id: 'enemies', label: 'Je vais me faire des ennemis', text: "Je sais que je vais me faire insulter en commentaire, mais tant pis :" },
  { id: 'no_client', label: "J'ai dit NON à un client 50k€", text: "Ce matin, j'ai refusé un chèque de 50 000 €. Mon banquier a hurlé. Pas moi." },
];

export const STYLES = [
  { id: 'corpo', label: 'Ultra-Corpo Bullshit', icon: '💼' },
  { id: 'ai_gen', label: '100% Généré par IA', icon: '✨' },
  { id: 'humble', label: 'Humble-Brag Larmoyant', icon: '🥹' },
  { id: 'story', label: 'Storytelling 1 Phrase/Ligne', icon: '🎭' },
  { id: 'listicle', label: 'Listicle Pseudo-Scientifique', icon: '📋' },
  { id: 'provoc', label: 'Provocateur Clivant', icon: '🔥' },
];

export const POST_FORMATS = [
  {
    id: 'hottake', icon: '⚡', label: 'Hot Take', energyCost: 10, stages: 1, minRank: 0,
    followersMult: 0.55, moneyMult: 0.55, fatigueImmune: true, preservesStreak: true,
    desc: '10 ⚡ · 1 étape · ×0.55 portée · immunisé fatigue sujet & préserve la série',
  },
  {
    id: 'standard', icon: '📝', label: 'Post Standard', energyCost: 20, stages: 3, minRank: 0,
    followersMult: 1.0, moneyMult: 1.0, fatigueImmune: false, preservesStreak: false,
    desc: '20 ⚡ · 3 étapes · format équilibré classique (×1.0)',
  },
  {
    id: 'thread', icon: '🧵', label: 'Méga-Thread', energyCost: 35, stages: 3, minRank: 1,
    followersMult: 2.25, moneyMult: 2.1, fatigueImmune: false, preservesStreak: false,
    failThreshold: 62, failCredPenalty: 12,
    desc: '35 ⚡ · 3 étapes · ×2.25 ab. & ×2.1 cash · score < 62 casse la série & -12 créd.',
  },
];

export function getPostFormat(formatId) {
  return POST_FORMATS.find((f) => f.id === formatId) || POST_FORMATS[1];
}

export const SLIDERS = [
  { id: 'emotion', label: 'Émotion / Larmes', icon: '💧' },
  { id: 'buzzwords', label: 'Buzzwords Corpo', icon: '📊' },
  { id: 'cringe', label: 'Humble-Brag / Égo', icon: '🦚' },
  { id: 'emojis', label: 'Emojis & Sauts IA', icon: '🚀' },
];

export const DRAFT_STAGES = [
  {
    id: 'story', step: 'Étape 1/3', icon: '📝', title: 'Fond & Storytelling',
    subtitle: 'Dose la charge émotionnelle et le jargon B2B de ton brouillon.',
    cta: '▶️ Rédiger le brouillon', linked: false,
    sliders: [
      { id: 'emotion', label: 'Émotion / Larmes', icon: '💧', defaultVal: 50 },
      { id: 'buzzwords', label: 'Buzzwords Corpo', icon: '📊', defaultVal: 50 },
    ],
  },
  {
    id: 'style', step: 'Étape 2/3', icon: '🦚', title: 'Égo & Mise en Forme',
    subtitle: 'Ajuste le niveau de humble-brag et la densité d’émojis IA.',
    cta: '▶️ Mettre en forme', linked: false,
    sliders: [
      { id: 'cringe', label: 'Humble-Brag / Égo', icon: '🦚', defaultVal: 50 },
      { id: 'emojis', label: 'Emojis & Sauts IA', icon: '🚀', defaultVal: 50 },
    ],
  },
  {
    id: 'polish', step: 'Étape 3/3', icon: '🚀', title: 'Polish & Algorithme',
    subtitle: 'Répartis le sprint final entre Qualité jury et Boost viral (total 100%).',
    cta: '🚀 Finaliser & Publier', linked: true,
    sliders: [
      { id: 'polish', label: 'Relecture & Qualité', icon: '💎', defaultVal: 50 },
      { id: 'cta', label: 'Call-to-Action Viral', icon: '📣', defaultVal: 50 },
    ],
  },
];
