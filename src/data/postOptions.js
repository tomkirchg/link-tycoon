import { t, tRaw } from '../i18n.js';

const loc = (obj, getters) => Object.defineProperties(obj, getters);
const lbl = (path) => ({ label: { enumerable: true, get: () => t(path) } });

export const TOPICS = [
  ['echec', '📉', 0], ['cafe', '🥶', 0], ['ia', '🤖', 0], ['recrutement', '🤝', 0],
  ['bebe', '🐶', 0], ['teletravail', '🏠', 0], ['marathon', '🏃', 0], ['boulanger', '🥖', 0],
  ['demission', '🚪', 1], ['mariage', '💍', 1], ['licenciement', '💔', 2], ['burnout', '🪫', 2],
  ['freelance', '💻', 2], ['avion', '✈️', 3], ['bali', '🌴', 3], ['million', '💰', 4],
].map(([id, icon, minRank]) => loc({ id, icon, minRank }, lbl(`posts_options.topics.${id}`)));

export const HOOKS = [
  'unpopular', 'stop', 'refused', 'cry', 'secret', 'ai_intro', 'metro', 'quit',
  'b2b_learn', 'fire_best', 'school_lie', 'hesitate', 'error_100', 'elevator', 'enemies', 'no_client',
].map((id) => loc({ id }, {
  label: { enumerable: true, get: () => t(`posts_options.hooks.${id}.label`) },
  text: { enumerable: true, get: () => t(`posts_options.hooks.${id}.text`) },
}));

export const STYLES = [
  ['corpo', '💼'], ['ai_gen', '✨'], ['humble', '🥹'],
  ['story', '🎭'], ['listicle', '📋'], ['provoc', '🔥'],
].map(([id, icon]) => loc({ id, icon }, lbl(`posts_options.styles.${id}`)));

const FORMAT_DEFS = [
  { id: 'hottake', icon: '⚡', energyCost: 10, stages: 1, minRank: 0, followersMult: 0.55, moneyMult: 0.55, fatigueImmune: true, preservesStreak: true },
  { id: 'standard', icon: '📝', energyCost: 20, stages: 3, minRank: 0, followersMult: 1.0, moneyMult: 1.0, fatigueImmune: false, preservesStreak: false },
  { id: 'thread', icon: '🧵', energyCost: 35, stages: 3, minRank: 1, followersMult: 2.25, moneyMult: 2.1, fatigueImmune: false, preservesStreak: false, failThreshold: 62, failCredPenalty: 12 },
];

export const POST_FORMATS = FORMAT_DEFS.map((f) => loc({ ...f }, {
  label: { enumerable: true, get: () => t(`posts_options.formats.${f.id}.label`) },
  desc: { enumerable: true, get: () => t(`posts_options.formats.${f.id}.desc`) },
}));

export function getPostFormat(formatId) {
  return POST_FORMATS.find((f) => f.id === formatId) || POST_FORMATS[1];
}

export const SLIDERS = [
  ['emotion', '💧'], ['buzzwords', '📊'], ['cringe', '🦚'], ['emojis', '🚀'],
].map(([id, icon]) => loc({ id, icon }, lbl(`posts_options.sliders.${id}`)));

export function getStageStepNames() {
  const arr = tRaw('posts_options.stageStepNames');
  return Array.isArray(arr) && arr.length === 3 ? arr : ['Fond', 'Forme', 'Algo'];
}

const STAGE_DEFS = [
  { id: 'story', icon: '📝', linked: false, sliders: [['emotion', '💧', 50], ['buzzwords', '📊', 50]] },
  { id: 'style', icon: '🦚', linked: false, sliders: [['cringe', '🦚', 50], ['emojis', '🚀', 50]] },
  { id: 'polish', icon: '🚀', linked: true, sliders: [['polish', '💎', 50], ['cta', '📣', 50]] },
];

export const DRAFT_STAGES = STAGE_DEFS.map((st) => loc({
  id: st.id, icon: st.icon, linked: st.linked,
  sliders: st.sliders.map(([id, icon, defaultVal]) => loc({ id, icon, defaultVal }, lbl(`posts_options.stages.${st.id}.sliders.${id}`))),
}, {
  step: { enumerable: true, get: () => t(`posts_options.stages.${st.id}.step`) },
  title: { enumerable: true, get: () => t(`posts_options.stages.${st.id}.title`) },
  subtitle: { enumerable: true, get: () => t(`posts_options.stages.${st.id}.subtitle`) },
  cta: { enumerable: true, get: () => t(`posts_options.stages.${st.id}.cta`) },
}));
