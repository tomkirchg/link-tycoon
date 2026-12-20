import { UPGRADES, TEAM_MEMBERS } from './data/shopItems.js';
import { getDoctrine } from './data/doctrines.js';
import { RANKS } from './state.js';
import { t } from './i18n.js';

export function recalcBonuses(state) {
  let quality = (state.prestigeLevel || 0) * 10;
  let reach = 1 + (state.prestigeLevel || 0) * 0.5;
  let moneyMult = 1;
  let maxEnergy = 100;
  let coffeeCost = 5;
  let fWeek = 0;
  let mWeek = 10;
  let eWeek = 45;
  let salaries = 0;
  let credDelta = 0;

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
    if (m.salary) salaries += m.salary;
    if (m.credDelta) credDelta += m.credDelta;
  }

  const doc = getDoctrine(state.doctrine);
  state.doctrine = doc ? doc.id : null;

  const rank = RANKS[state.rankIndex] || RANKS[0];
  state.qualityBonus = quality;
  state.reachMultiplier = reach;
  state.moneyMultiplier = moneyMult;
  state.maxEnergy = maxEnergy;
  state.coffeeCost = coffeeCost;
  state.passiveFollowersPerWeek = fWeek;
  state.passiveMoneyPerWeek = mWeek;
  state.weeklyEnergyRefill = eWeek;
  state.teamSalaries = salaries;
  state.weeklySalaryCost = salaries;
  state.teamCredDelta = credDelta;
  state.weeklyUpkeep = (rank.rent || 0) + salaries;
}

export function buyUpgrade(state, id) {
  const item = UPGRADES.find((u) => u.id === id);
  if (!item) return { ok: false, reason: t('shop.errors.unknownItem') };
  if (state.ownedUpgrades.includes(id)) return { ok: false, reason: t('shop.errors.alreadyOwned') };
  if (state.rankIndex < item.minRank) return { ok: false, reason: t('shop.errors.requiresRank', { rank: item.minRank + 1 }) };
  if (state.money < item.cost) return { ok: false, reason: t('shop.errors.notEnoughMoney') };

  state.money -= item.cost;
  state.ownedUpgrades.push(id);
  recalcBonuses(state);
  if (item.maxEnergy) state.energy = Math.min(state.maxEnergy, state.energy + item.maxEnergy);
  return { ok: true, item };
}

export function hireMember(state, id) {
  const member = TEAM_MEMBERS.find((m) => m.id === id);
  if (!member) return { ok: false, reason: t('shop.errors.unknownMember') };
  if (state.hiredTeam.includes(id)) return { ok: false, reason: t('shop.errors.alreadyHired') };
  if (state.rankIndex < member.minRank) return { ok: false, reason: t('shop.errors.requiresRank', { rank: member.minRank + 1 }) };
  if (state.money < member.cost) return { ok: false, reason: t('shop.errors.notEnoughMoney') };

  state.money -= member.cost;
  state.hiredTeam.push(id);
  recalcBonuses(state);
  return { ok: true, member };
}

export function fireMember(state, id) {
  const idx = (state.hiredTeam || []).indexOf(id);
  if (idx === -1) return { ok: false, reason: t('shop.errors.memberMissing') };
  const member = TEAM_MEMBERS.find((m) => m.id === id);
  const refund = member ? Math.round(member.cost * 0.25) : 0;
  state.hiredTeam.splice(idx, 1);
  if (refund > 0) state.money += refund;
  recalcBonuses(state);
  return { ok: true, member, refund };
}
