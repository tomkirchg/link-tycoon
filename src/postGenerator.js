import { TOPICS, HOOKS, STYLES } from './data/postOptions.js';
import { TOPIC_BODIES, STYLE_INTROS } from './data/postBodies.js';
import { TOPIC_BODIES_EXTRA, FAKE_QUOTES, B2B_LESSONS } from './data/postBodiesExtra.js';
import { STYLE_OUTROS, BUZZWORD_BURSTS, CRINGE_PS, EMOTION_BEATS, HASHTAGS } from './data/postEndings.js';
import { NPC_COMMENTS } from './data/npcComments.js';

const ALL_BODIES = { ...TOPIC_BODIES, ...TOPIC_BODIES_EXTRA };
const lastBodyIndex = {};

function pick(list) {
  return list[Math.floor(Math.random() * list.length)];
}

function pickFreshBody(topicId) {
  const list = ALL_BODIES[topicId] || ALL_BODIES.echec;
  if (list.length <= 1) return list[0];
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
  const pool = [...NPC_COMMENTS];
  const chosen = [];
  for (let i = 0; i < count && pool.length > 0; i++) {
    chosen.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
  }
  return chosen;
}

export function generatePost(config, authorName, authorRole, postIndex) {
  const topic = TOPICS.find((t) => t.id === config.topicId) || TOPICS[0];
  const hook = HOOKS.find((h) => h.id === config.hookId) || HOOKS[0];
  const style = STYLES.find((s) => s.id === config.styleId) || STYLES[0];
  const s = config.sliders;

  const intros = STYLE_INTROS[style.id] || STYLE_INTROS.corpo;
  const outros = STYLE_OUTROS[style.id] || STYLE_OUTROS.corpo;
  const parts = [hook.text, pick(intros)];

  let body = pickFreshBody(topic.id);
  if (style.id === 'story' || s.emojis >= 45) {
    body = formatWithEmojis(body, style.id === 'story' ? Math.max(s.emojis, 55) : s.emojis);
  }
  parts.push(body);

  if (style.id === 'listicle' || (s.buzzwords >= 60 && Math.random() < 0.45)) parts.push(pick(B2B_LESSONS));
  if (s.emotion >= 55) parts.push(pick(EMOTION_BEATS));
  if (s.buzzwords >= 55) parts.push(pick(BUZZWORD_BURSTS));
  if (Math.random() < 0.35 || style.id === 'humble') parts.push(pick(FAKE_QUOTES));
  parts.push(pick(outros));
  if (s.cringe >= 55) parts.push(pick(CRINGE_PS));

  const tags = [...(HASHTAGS[topic.id] || ['#Synergie'])];
  if (style.id === 'ai_gen') tags.push('#IAgénérative');
  if (style.id === 'corpo') tags.push('#Corporate');
  if (s.buzzwords >= 70) tags.push('#Disruption');
  if (s.cringe >= 75) tags.push('#HumbleBrag');

  const fullText = parts.join('\n\n');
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
