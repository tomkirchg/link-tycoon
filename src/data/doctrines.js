const LEGACY_MAP = {
  ai_slop: 'aislop',
  clash_lord: 'clash',
};

export const DOCTRINES = [
  {
    id: 'purist',
    icon: '🌿',
    name: 'Puriste Authentique',
    desc: '+4 créd./post · ×1.25 € · Égo ≤ 45% → +6 score · Style IA -10',
    credPerPost: 4,
    moneyMult: 1.25,
    reachMult: 1,
    lowEgoBonus: 6,
    aiPenalty: -10,
    draftSpeedMult: 1,
    clashRewardMult: 1,
    maxStreak: 4,
    shadowbanMult: 0.48,
  },
  {
    id: 'aislop',
    icon: '🤖',
    name: 'Usine à Slop IA',
    desc: '×1.35 portée · Rédac ×0.75 · IA/Listicle +8 score · -5 créd./post',
    credPerPost: -5,
    moneyMult: 1,
    reachMult: 1.35,
    slopBonus: 8,
    draftSpeedMult: 0.75,
    clashRewardMult: 1,
    maxStreak: 4,
    shadowbanMult: 0.48,
  },
  {
    id: 'clash',
    icon: '⚔️',
    name: 'Seigneur du Clash',
    desc: 'Provoc +7 score · ×1.5 gains Clash · Série max ×5 · Shadowban ×0.72',
    credPerPost: 0,
    moneyMult: 1,
    reachMult: 1,
    provocBonus: 7,
    draftSpeedMult: 1,
    clashRewardMult: 1.5,
    maxStreak: 5,
    shadowbanMult: 0.72,
  },
];

export function normalizeDoctrineId(id) {
  if (!id || typeof id !== 'string') return null;
  const mapped = LEGACY_MAP[id] || id;
  return DOCTRINES.some((d) => d.id === mapped) ? mapped : null;
}

export function getDoctrine(id) {
  const norm = normalizeDoctrineId(id);
  return norm ? DOCTRINES.find((d) => d.id === norm) || null : null;
}
