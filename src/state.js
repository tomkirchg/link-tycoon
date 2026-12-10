export const RANKS = [
  { id: 0, title: 'Étudiant Paumé', minFollowers: 0, office: 'Chambre CROUS (9m²)', accent: '#3b82f6' },
  { id: 1, title: 'Stagiaire Café-Croissant', minFollowers: 150, office: 'Placard Open Space', accent: '#0ea5e9' },
  { id: 2, title: 'Junior Disruptif', minFollowers: 1000, office: 'Bureau Flex-Office', accent: '#6366f1' },
  { id: 3, title: 'Consultant Senior Synergie', minFollowers: 5000, office: 'Cabinet de Conseil', accent: '#8b5cf6' },
  { id: 4, title: 'Growth Hacker Élite', minFollowers: 20000, office: 'Loft Startup & Babyfoot', accent: '#ec4899' },
  { id: 5, title: 'CEO Visionnaire', minFollowers: 80000, office: 'Tour de Verre — 42e étage', accent: '#f59e0b' },
  { id: 6, title: 'Gourou Mind-Set Global', minFollowers: 300000, office: 'Penthouse Dubaï-Sur-Seine', accent: '#eab308' },
  { id: 7, title: 'Roi du Monde', minFollowers: 1000000, office: 'Trône Orbital Doré', accent: '#fbbf24' },
];

export function createInitialState() {
  return {
    playerName: 'Alex Synergie',
    followers: 0,
    money: 50,
    energy: 100,
    maxEnergy: 100,
    week: 1,
    rankIndex: 0,
    typingTimer: 0,
    postsCount: 0,
    feed: [],
    coffeeCost: 5,
    passiveFollowersPerWeek: 0,
    passiveMoneyPerWeek: 10,
    weeklyEnergyRefill: 45,
    qualityBonus: 0,
    reachMultiplier: 1,
    moneyMultiplier: 1,
    ownedUpgrades: [],
    hiredTeam: [],
    discoveredCombos: {},
    unlockedAchievements: [],
    bestPostScore: 0,
    victoryShown: false,
    prestigeLevel: 0,
    viralWave: null,
    activeDraft: null,
    activeTrend: null,
    recentCombos: [],
    recentTopics: [],
    algoStreak: 0,
  };
}

export function getCurrentRank(state) {
  let current = RANKS[0];
  for (const r of RANKS) {
    if (state.followers >= r.minFollowers) current = r;
  }
  return current;
}

export function getNextRank(state) {
  const cur = getCurrentRank(state);
  return RANKS[cur.id + 1] || null;
}

export function syncRank(state) {
  const cur = getCurrentRank(state);
  const leveledUp = cur.id > state.rankIndex;
  state.rankIndex = cur.id;
  return leveledUp ? cur : null;
}

export function advanceWeek(state) {
  state.week += 1;
  state.energy = Math.min(state.maxEnergy, state.energy + (state.weeklyEnergyRefill || 45));
  state.followers += state.passiveFollowersPerWeek;
  state.money += state.passiveMoneyPerWeek;
  return syncRank(state);
}

export function drinkCoffee(state) {
  if (state.energy >= state.maxEnergy) return { ok: false, reason: 'Déjà survolté !' };
  const cost = state.rankIndex === 0 ? 0 : state.coffeeCost;
  if (state.money < cost) return { ok: false, reason: `Pas assez d'euros (${cost} €)` };
  state.money -= cost;
  state.energy = Math.min(state.maxEnergy, state.energy + 35);
  return { ok: true, cost };
}
