import { TOPICS, HOOKS, STYLES } from './data/postOptions.js';
import { t, tRaw } from './i18n.js';

const lastBodyIndex = {};

function pick(list) {
  return Array.isArray(list) && list.length ? list[Math.floor(Math.random() * list.length)] : '';
}

function getBodiesForTopic(topicId) {
  const b1 = tRaw(`posts_bodies_1.topics.${topicId}`);
  if (Array.isArray(b1) && b1.length) return b1;
  const b2 = tRaw(`posts_bodies_2.topics.${topicId}`);
  if (Array.isArray(b2) && b2.length) return b2;
  return tRaw('posts_bodies_1.topics.echec') || [];
}

function pickFreshBody(topicId) {
  const list = getBodiesForTopic(topicId);
  if (list.length <= 1) return list[0] || '';
  let idx = Math.floor(Math.random() * list.length);
  if (idx === lastBodyIndex[topicId]) idx = (idx + 1) % list.length;
  lastBodyIndex[topicId] = idx;
  return list[idx];
}

function formatWithEmojis(text, level) {
  if (level < 45) return text;
  const sentences = text.split(/(?<=[.!?])\s+/);
  const icons = ['🚀', '💡', '🔥', '✅', '👇', '✨'];
  if (level >= 72) {
    return sentences.map((s, i) => `${icons[i % icons.length]} ${s}`).join('\n\n');
  }
  return sentences.join('\n\n');
}

function pickComments(count = 3) {
  const src = tRaw('npc.comments');
  const pool = Array.isArray(src) ? [...src] : [];
  const chosen = [];
  for (let i = 0; i < count && pool.length > 0; i++) {
    chosen.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
  }
  return chosen;
}

export function generatePost(config, authorName, authorRole, postIndex) {
  const topic = TOPICS.find((x) => x.id === config.topicId) || TOPICS[0];
  const hook = HOOKS.find((x) => x.id === config.hookId) || HOOKS[0];
  const style = STYLES.find((x) => x.id === config.styleId) || STYLES[0];
  const s = config.sliders;

  const intros = tRaw(`posts_bodies_1.styleIntros.${style.id}`) || tRaw('posts_bodies_1.styleIntros.corpo') || [];
  const outros = tRaw(`posts_endings.styleOutros.${style.id}`) || tRaw('posts_endings.styleOutros.corpo') || [];
  const parts = [hook.text, pick(intros)];

  let body = pickFreshBody(topic.id);
  if (style.id === 'story' || s.emojis >= 45) {
    body = formatWithEmojis(body, style.id === 'story' ? Math.max(s.emojis, 55) : s.emojis);
  }
  parts.push(body);

  if (style.id === 'listicle' || (s.buzzwords >= 60 && Math.random() < 0.45)) parts.push(pick(tRaw('posts_bodies_2.b2bLessons')));
  if (s.emotion >= 55) parts.push(pick(tRaw('posts_endings.emotionBeats')));
  if (s.buzzwords >= 55) parts.push(pick(tRaw('posts_endings.buzzwordBursts')));
  if (Math.random() < 0.35 || style.id === 'humble') parts.push(pick(tRaw('posts_bodies_2.fakeQuotes')));
  parts.push(pick(outros));
  if (s.cringe >= 55) parts.push(pick(tRaw('posts_endings.cringePs')));

  const baseTags = tRaw(`posts_endings.hashtags.${topic.id}`);
  const tags = Array.isArray(baseTags) ? [...baseTags] : [t('posts_endings.dynamicHashtags.fallback')];
  if (style.id === 'ai_gen') tags.push(t('posts_endings.dynamicHashtags.ai_gen'));
  if (style.id === 'corpo') tags.push(t('posts_endings.dynamicHashtags.corpo'));
  if (s.buzzwords >= 70) tags.push(t('posts_endings.dynamicHashtags.disruption'));
  if (s.cringe >= 75) tags.push(t('posts_endings.dynamicHashtags.humbleBrag'));

  const fullText = parts.filter(Boolean).join('\n\n');
  const preview = fullText.length > 150 ? `${fullText.slice(0, 148).trim()}…` : fullText;

  return {
    id: `post-${postIndex}`,
    index: postIndex,
    author: authorName,
    role: authorRole,
    topicId: topic.id,
    topicLabel: topic.label,
    hookId: hook.id,
    styleId: style.id,
    styleLabel: style.label,
    sliders: { ...s },
    text: fullText,
    preview,
    hashtags: tags,
    comments: pickComments(3),
    likes: 0,
    followersGain: 0,
    moneyGain: 0,
    score: 0,
  };
}
