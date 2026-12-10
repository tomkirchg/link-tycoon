export const UPGRADES = [
  {
    id: 'ringlight', icon: '💡', name: 'Ring Light & Micro USB', cost: 80, minRank: 0,
    desc: 'Éclaire ton visage pour des selfies larmoyants en 4K.',
    effect: '+5 Qualité · ×1.25 Portée',
    quality: 5, reachMult: 1.25,
  },
  {
    id: 'espresso', icon: '☕', name: 'Machine Espresso Pro', cost: 220, minRank: 0,
    desc: 'Caféine pure pour poster dès 4h12 du matin.',
    effect: '+30 Énergie max · Café 3 €',
    maxEnergy: 30, coffeeCost: 3,
  },
  {
    id: 'pdf', icon: '📄', name: 'Formation PDF « 7 Secrets »', cost: 450, minRank: 1,
    desc: '4 pages générées en 12s, vendues 49€ en DM.',
    effect: '×1.5 Revenus · +35 €/sem',
    moneyMult: 1.5, moneyWeek: 35,
  },
  {
    id: 'gpt99', icon: '🤖', name: 'Abonnement GPT-99 Turbo', cost: 1200, minRank: 1,
    desc: 'Génère des métaphores B2B sur ton chat automatiquement.',
    effect: '+8 Qualité · ×1.6 Portée',
    quality: 8, reachMult: 1.6,
  },
  {
    id: 'podcast', icon: '🎙️', name: 'Studio Podcast Perso', cost: 3500, minRank: 2,
    desc: 'Invite-toi toi-même pour parler de ton mindset.',
    effect: '×1.8 Portée · +180 €/sem',
    reachMult: 1.8, moneyWeek: 180,
  },
  {
    id: 'saas', icon: '🚀', name: 'Micro-SaaS IA No-Code', cost: 12000, minRank: 3,
    desc: 'Un wrapper API facturé 299€/mois aux startups.',
    effect: '×2.0 Revenus · +900 €/sem',
    moneyMult: 2.0, moneyWeek: 900,
  },
  {
    id: 'masterclass', icon: '🎓', name: 'Masterclass Dubaï (1997€)', cost: 45000, minRank: 4,
    desc: 'Apprends aux autres comment vendre une masterclass.',
    effect: '×2.4 Portée · +3.5k €/sem',
    reachMult: 2.4, moneyWeek: 3500,
  },
  {
    id: 'satellite', icon: '🛰️', name: 'Algorithme Orbital Privé', cost: 180000, minRank: 5,
    desc: 'Diffuse tes posts sur tous les écrans de la planète.',
    effect: '+10 Qualité · ×3.0 Portée · +15k €/sem',
    quality: 10, reachMult: 3.0, moneyWeek: 15000,
  },
];

export const TEAM_MEMBERS = [
  {
    id: 'intern', icon: '🧑‍🎓', name: 'Stagiaire Non Rémunéré', cost: 150, minRank: 0, color: '#38bdf8',
    desc: 'Like et commente « Tellement vrai ! » sous chaque post.',
    effect: '+40 ab./sem · Rédaction : bulles 🔥 Hype (+2)',
    followersWeek: 40, moneyWeek: 15,
    contrib: { type: 'hype', power: 2, rate: 1.15 },
  },
  {
    id: 'ghostwriter', icon: '✍️', name: 'Ghostwriter IA', cost: 900, minRank: 1, color: '#a855f7',
    desc: 'Transforme ta liste de courses en parabole entrepreneuriale.',
    effect: '+220 ab./sem · +4 Qualité · Rédaction : bulles 💡 (+4)',
    followersWeek: 220, quality: 4,
    contrib: { type: 'quality', power: 4, rate: 1.05 },
  },
  {
    id: 'carousel', icon: '🎨', name: 'Monteur Carrousels', cost: 3200, minRank: 2, color: '#ec4899',
    desc: 'Crée des slides jaunes fluo « 10 outils IA gratuits ».',
    effect: '+800 ab./sem · ×1.35 Portée · Rédaction : bulles 🔥 (+4)',
    followersWeek: 800, reachMult: 1.35,
    contrib: { type: 'hype', power: 4, rate: 1.0 },
  },
  {
    id: 'botfarm', icon: '🤖', name: 'Ferme à Bots Éthique', cost: 11000, minRank: 3, color: '#22c55e',
    desc: 'Des milliers de comptes qui répondent « Intéressé ! ».',
    effect: '+3.2k ab./sem · ×1.5 Portée · Rédaction : bulles 🔥 (+5)',
    followersWeek: 3200, reachMult: 1.5,
    contrib: { type: 'hype', power: 5, rate: 0.9 },
  },
  {
    id: 'cho', icon: '🧘', name: 'Chief Happiness Officer', cost: 28000, minRank: 4, color: '#f59e0b',
    desc: 'Organise des ateliers yoga-babyfoot pour booster la rédaction.',
    effect: '+7.5k ab./sem · +20 ⚡/sem · Rédaction : -20% temps & 💡 (+4)',
    followersWeek: 7500, moneyWeek: 2000, energyWeek: 20,
    contrib: { type: 'quality', power: 4, rate: 0.95 },
  },
  {
    id: 'synergy_dir', icon: '👔', name: 'Directeur de la Synergie', cost: 95000, minRank: 5, color: '#ef4444',
    desc: 'Personne ne sait ce qu’il fait, mais les KPI explosent.',
    effect: '+28k ab./sem · ×1.8 Revenus · Rédaction : bulles ✨ (+6)',
    followersWeek: 28000, moneyWeek: 10000, moneyMult: 1.8,
    contrib: { type: 'both', power: 6, rate: 0.85 },
  },
];
