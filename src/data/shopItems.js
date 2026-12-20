import { t } from '../i18n.js';

const withShopText = (group, item) => Object.defineProperties({ ...item }, {
  name: { enumerable: true, get: () => t(`shop.${group}.${item.id}.name`) },
  desc: { enumerable: true, get: () => t(`shop.${group}.${item.id}.desc`) },
  effect: { enumerable: true, get: () => t(`shop.${group}.${item.id}.effect`) },
});

const UPGRADE_DEFS = [
  { id: 'ringlight', icon: '💡', cost: 80, minRank: 0, quality: 5, reachMult: 1.25 },
  { id: 'espresso', icon: '☕', cost: 220, minRank: 0, maxEnergy: 30, coffeeCost: 3 },
  { id: 'pdf', icon: '📄', cost: 450, minRank: 1, moneyMult: 1.5, moneyWeek: 35 },
  { id: 'gpt99', icon: '🤖', cost: 1200, minRank: 1, quality: 8, reachMult: 1.6 },
  { id: 'podcast', icon: '🎙️', cost: 3500, minRank: 2, reachMult: 1.8, moneyWeek: 180 },
  { id: 'saas', icon: '🚀', cost: 12000, minRank: 3, moneyMult: 2.0, moneyWeek: 900 },
  { id: 'masterclass', icon: '🎓', cost: 45000, minRank: 4, reachMult: 2.4, moneyWeek: 3500 },
  { id: 'satellite', icon: '🛰️', cost: 180000, minRank: 5, quality: 10, reachMult: 3.0, moneyWeek: 15000 },
];

const TEAM_DEFS = [
  { id: 'intern', icon: '🧑‍🎓', cost: 150, minRank: 0, color: '#38bdf8', followersWeek: 40, salary: 0, credDelta: 0, contrib: { type: 'hype', power: 2, rate: 1.15 } },
  { id: 'factchecker', icon: '🧐', cost: 650, minRank: 1, color: '#14b8a6', followersWeek: 90, quality: 3, salary: 35, credDelta: 3, autoSquash: 0.55, contrib: { type: 'quality', power: 3, rate: 1.1 } },
  { id: 'ghostwriter', icon: '✍️', cost: 900, minRank: 1, color: '#a855f7', followersWeek: 220, quality: 4, salary: 55, credDelta: -1, contrib: { type: 'quality', power: 4, rate: 1.05 } },
  { id: 'ragebaiter', icon: '😈', cost: 2400, minRank: 2, color: '#f43f5e', followersWeek: 620, reachMult: 1.28, salary: 140, credDelta: -3, provocBonus: 6, contrib: { type: 'hype', power: 5, rate: 0.95 } },
  { id: 'carousel', icon: '🎨', cost: 3200, minRank: 2, color: '#ec4899', followersWeek: 800, reachMult: 1.35, salary: 180, credDelta: 0, contrib: { type: 'hype', power: 4, rate: 1.0 } },
  { id: 'botfarm', icon: '🤖', cost: 11000, minRank: 3, color: '#22c55e', followersWeek: 3200, reachMult: 1.5, salary: 620, credDelta: -4, contrib: { type: 'hype', power: 5, rate: 0.9 } },
  { id: 'cho', icon: '🧘', cost: 28000, minRank: 4, color: '#f59e0b', followersWeek: 7500, reachMult: 1.35, energyWeek: 20, draftSpeedMult: 0.8, salary: 1400, credDelta: 2, contrib: { type: 'quality', power: 4, rate: 0.95 } },
  { id: 'synergy_dir', icon: '👔', cost: 95000, minRank: 5, color: '#ef4444', followersWeek: 28000, reachMult: 1.6, moneyMult: 2.0, salary: 4500, credDelta: 0, contrib: { type: 'both', power: 6, rate: 0.85 } },
];

export const UPGRADES = UPGRADE_DEFS.map((u) => withShopText('upgrades', u));
export const TEAM_MEMBERS = TEAM_DEFS.map((m) => withShopText('team', m));
