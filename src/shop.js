import { UPGRADES, TEAM_MEMBERS } from './data/shopItems.js';

export function recalcBonuses(state) {
  let quality = (state.prestigeLevel || 0) * 10;
  let reach = 1 + (state.prestigeLevel || 0) * 0.5;
  let moneyMult = 1;
  let maxEnergy = 100;
  let coffeeCost = 5;
  let fWeek = 0;
  let mWeek = 10;
  let eWeek = 45;

  const owned = new Set(state.ownedUpgrades || []);
  const hired = new Set(state.hiredTeam || []);

  for (const u of UPGRADES) {
    if (!owned.has(u.id)) continue;
    if (u.quality) quality += u.quality;
    if (u.reachMult) reach *= u.reachMult;
    if (u.moneyMult) moneyMult *= u.moneyMult;
    if (u.maxEnergy) maxEnergy += u.maxEnergy;
    if (u.coffeeCost !== undefined) coffeeCost = Math.min(coffeeCost, u.coffeeCost);
    if (u.moneyWeek) mWeek += u.moneyWeek;
  }

  for (const m of TEAM_MEMBERS) {
    if (!hired.has(m.id)) continue;
    if (m.quality) quality += m.quality;
    if (m.reachMult) reach *= m.reachMult;
    if (m.moneyMult) moneyMult *= m.moneyMult;
    if (m.followersWeek) fWeek += m.followersWeek;
    if (m.moneyWeek) mWeek += m.moneyWeek;
    if (m.energyWeek) eWeek += m.energyWeek;
  }

  state.qualityBonus = quality;
  state.reachMultiplier = reach;
  state.moneyMultiplier = moneyMult;
  state.maxEnergy = maxEnergy;
  state.coffeeCost = coffeeCost;
  state.passiveFollowersPerWeek = fWeek;
  state.passiveMoneyPerWeek = mWeek;
  state.weeklyEnergyRefill = eWeek;
}

export function buyUpgrade(state, id) {
  const item = UPGRADES.find((u) => u.id === id);
  if (!item) return { ok: false, reason: 'Article inconnu' };
  if (state.ownedUpgrades.includes(id)) return { ok: false, reason: 'Déjà acquis' };
  if (state.rankIndex < item.minRank) return { ok: false, reason: `Requiert Rang ${item.minRank + 1}` };
  if (state.money < item.cost) return { ok: false, reason: 'Pas assez d’euros' };

  state.money -= item.cost;
  state.ownedUpgrades.push(id);
  recalcBonuses(state);
  if (item.maxEnergy) state.energy = Math.min(state.maxEnergy, state.energy + item.maxEnergy);
  return { ok: true, item };
}

export function hireMember(state, id) {
  const member = TEAM_MEMBERS.find((m) => m.id === id);
  if (!member) return { ok: false, reason: 'Profil inconnu' };
  if (state.hiredTeam.includes(id)) return { ok: false, reason: 'Déjà dans l’équipe' };
  if (state.rankIndex < member.minRank) return { ok: false, reason: `Requiert Rang ${member.minRank + 1}` };
  if (state.money < member.cost) return { ok: false, reason: 'Pas assez d’euros' };

  state.money -= member.cost;
  state.hiredTeam.push(id);
  recalcBonuses(state);
  return { ok: true, member };
}
