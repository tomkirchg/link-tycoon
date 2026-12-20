import { t } from '../i18n.js';

const LEGACY_MAP = {
  ai_slop: 'aislop',
  clash_lord: 'clash',
};

const DOCTRINE_DEFS = [
  {
    id: 'purist', icon: '🌿',
    credPerPost: 4, moneyMult: 1.25, reachMult: 1,
    lowEgoBonus: 6, aiPenalty: -10, draftSpeedMult: 1,
    clashRewardMult: 1, maxStreak: 4, shadowbanMult: 0.48,
  },
  {
    id: 'aislop', icon: '🤖',
    credPerPost: -5, moneyMult: 1, reachMult: 1.35,
    slopBonus: 8, draftSpeedMult: 0.75,
    clashRewardMult: 1, maxStreak: 4, shadowbanMult: 0.48,
  },
  {
    id: 'clash', icon: '⚔️',
    credPerPost: 0, moneyMult: 1, reachMult: 1,
    provocBonus: 7, draftSpeedMult: 1,
    clashRewardMult: 1.5, maxStreak: 5, shadowbanMult: 0.72,
  },
];

export const DOCTRINES = DOCTRINE_DEFS.map((d) => Object.defineProperties({ ...d }, {
  name: { enumerable: true, get: () => t(`world.doctrines.${d.id}.name`) },
  desc: { enumerable: true, get: () => t(`world.doctrines.${d.id}.desc`) },
}));

export function normalizeDoctrineId(id) {
  if (!id || typeof id !== 'string') return null;
  const mapped = LEGACY_MAP[id] || id;
  return DOCTRINES.some((d) => d.id === mapped) ? mapped : null;
}

export function getDoctrine(id) {
  const norm = normalizeDoctrineId(id);
  return norm ? DOCTRINES.find((d) => d.id === norm) || null : null;
}
