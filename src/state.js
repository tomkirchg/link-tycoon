import { pickAlgoPatch } from './data/events.js';

export const RANKS = [
  { id: 0, title: 'Étudiant Paumé', minFollowers: 0, rent: 0, office: 'Chambre CROUS (9m²)', accent: '#3b82f6' },
  { id: 1, title: 'Stagiaire Café-Croissant', minFollowers: 150, rent: 20, office: 'Placard Open Space', accent: '#0ea5e9' },
  { id: 2, title: 'Junior Disruptif', minFollowers: 1000, rent: 85, office: 'Bureau Flex-Office', accent: '#6366f1' },
  { id: 3, title: 'Consultant Senior Synergie', minFollowers: 5000, rent: 320, office: 'Cabinet de Conseil', accent: '#8b5cf6' },
  { id: 4, title: 'Growth Hacker Élite', minFollowers: 20000, rent: 1100, office: 'Loft Startup & Babyfoot', accent: '#ec4899' },
  { id: 5, title: 'CEO Visionnaire', minFollowers: 80000, rent: 4200, office: 'Tour de Verre — 42e étage', accent: '#f59e0b' },
  { id: 6, title: 'Gourou Mind-Set Global', minFollowers: 300000, rent: 14000, office: 'Penthouse Dubaï-Sur-Seine', accent: '#eab308' },
  { id: 7, title: 'Roi du Monde', minFollowers: 1000000, rent: 42000, office: 'Trône Orbital Doré', accent: '#fbbf24' },
];

export function createInitialState() {
  return {
    playerName: 'Alex Synergie', followers: 0, money: 50, energy: 100, maxEnergy: 100,
    week: 1, rankIndex: 0, typingTimer: 0, postsCount: 0, feed: [],
    coffeeCost: 5, passiveFollowersPerWeek: 0, passiveMoneyPerWeek: 10, weeklyEnergyRefill: 45,
    qualityBonus: 0, reachMultiplier: 1, moneyMultiplier: 1,
    ownedUpgrades: [], hiredTeam: [], discoveredCombos: {}, discoveredHooks: [],
    unlockedAchievements: [], bestPostScore: 0, victoryShown: false, prestigeLevel: 0,
    viralWave: null, activeDraft: null, activeTrend: null,
    recentCombos: [], recentTopics: [], algoStreak: 0,
    credibility: 70, coffeesThisWeek: 0, caffeineOverdose: false, postsThisWeek: 0,
    weeklyUpkeep: 0, teamSalaries: 0, weeklySalaryCost: 0, teamCredDelta: 0,
    inDebt: false, teamOnStrike: false, activePatch: null, activeContract: null,
    contractsCompleted: 0, rivalDefeated: [], activeClash: null,
    pendingFollowUp: null, pendingFollowUps: [], recentEventIds: [], nextPostMod: null,
    doctrine: null, followerHistory: [0], onboardingStep: 0,
    deskClicks: 0, deskClicksThisWeek: 0, crunchPostsCount: 0,
    shadowbanClearedCount: 0, maxFlowCombo: 0, zeroBugPosts: 0,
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
  state.weeklyUpkeep = (cur.rent || 0) + (state.teamSalaries || 0);
  return leveledUp ? cur : null;
}

export function getCoffeeCost(state) {
  const count = state.coffeesThisWeek || 0;
  const base = state.coffeeCost ?? 5;
  if (state.rankIndex === 0) return count === 0 ? 0 : Math.round(base * Math.pow(3, count - 1));
  return Math.round(base * Math.pow(3, count));
}

export function getWeeklyNet(state) {
  const rank = getCurrentRank(state);
  const rent = rank.rent || 0;
  const salaries = state.teamSalaries || 0;
  const upkeep = rent + salaries;
  const moneyDelta = (state.passiveMoneyPerWeek || 0) - upkeep;
  const inDebt = state.money < 0 || state.money + moneyDelta < 0;
  const followersDelta = inDebt ? 0 : (state.passiveFollowersPerWeek || 0);
  return { followersDelta, moneyDelta, rent, salaries, upkeep, inDebt, teamOnStrike: inDebt };
}

export function advanceWeek(state) {
  state.week += 1;
  state.coffeesThisWeek = 0;
  state.deskClicksThisWeek = 0;
  state.energy = Math.min(state.maxEnergy, state.energy + (state.weeklyEnergyRefill || 45));

  const net = getWeeklyNet(state);
  state.weeklyUpkeep = net.upkeep;
  state.money += net.moneyDelta;
  state.inDebt = state.money < 0;
  state.teamOnStrike = state.inDebt;

  const followersDelta = state.inDebt ? 0 : (state.passiveFollowersPerWeek || 0);
  state.followers = Math.max(0, state.followers + followersDelta);
  if (state.inDebt) state.credibility = Math.max(0, (state.credibility ?? 70) - 6);

  let churn = 0;
  if ((state.postsThisWeek || 0) === 0) {
    state.algoStreak = 0;
    if (state.followers > 20) {
      churn = Math.max(1, Math.round(state.followers * 0.03));
      state.followers = Math.max(0, state.followers - churn);
    }
  }
  state.postsThisWeek = 0;

  let contractExpired = false;
  if (state.activeContract) {
    state.activeContract.weeksLeft -= 1;
    if (state.activeContract.weeksLeft <= 0) {
      state.activeContract = null;
      state.credibility = Math.max(0, (state.credibility ?? 70) - 5);
      contractExpired = true;
    }
  }

  if (!state.activePatch || state.activePatch.weeksLeft <= 1) {
    state.activePatch = pickAlgoPatch(state.activePatch?.id);
  } else {
    state.activePatch.weeksLeft -= 1;
  }

  const hist = Array.isArray(state.followerHistory) ? state.followerHistory : [];
  hist.push(Math.floor(state.followers));
  state.followerHistory = hist.slice(-20);
  state.lastWeekSummary = { ...net, followersDelta, churn, contractExpired };
  return syncRank(state);
}

export function drinkCoffee(state) {
  if (state.energy >= state.maxEnergy) return { ok: false, reason: 'Déjà survolté !' };
  const cost = getCoffeeCost(state);
  if (state.money < cost) return { ok: false, reason: `Pas assez d'euros (${cost} €)` };
  state.money -= cost;
  state.energy = Math.min(state.maxEnergy, state.energy + 35);
  state.coffeesThisWeek = (state.coffeesThisWeek || 0) + 1;
  if (state.coffeesThisWeek >= 3) state.caffeineOverdose = true;
  return { ok: true, cost, overdose: state.caffeineOverdose, count: state.coffeesThisWeek };
}
