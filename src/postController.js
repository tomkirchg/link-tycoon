import { getCurrentRank, syncRank } from './state.js';
import { generatePost } from './postGenerator.js';
import { evaluatePost } from './scoring.js';
import { spawnBurst, spawnFloatText, triggerShake } from './particles.js';
import { playViral, playFlop } from './audio.js';
import { prependFeedPost, formatNum } from './hud.js';
import { openPostReader } from './composerUi.js';

export function publishPost(config, state, particles, view, onLevelUp) {
  if (state.energy < 20) return false;
  state.energy -= 20;
  state.typingTimer = 1.6;
  state.postsCount += 1;

  const rank = getCurrentRank(state);
  const post = generatePost(config, state.playerName, rank.title, state.postsCount);
  const ev = evaluatePost(config, state);
  post.eval = ev;
  post.score = ev.score;
  post.likes = ev.likes;
  post.followersGain = ev.followersGain;
  post.moneyGain = ev.moneyGain;

  state.followers += ev.followersGain;
  state.money += ev.moneyGain;
  state.feed.unshift(post);
  state.viralWave = { timer: ev.score >= 75 ? 2.4 : 1.2, tick: 0, score: ev.score };

  if (ev.score < 40) playFlop();
  else playViral();
  triggerShake(particles, ev.score >= 75 ? 9 : 4, ev.score >= 85 ? 0.25 : 0.1);
  spawnFloatText(
    particles,
    view.w * 0.5,
    view.h * 0.42,
    `${ev.score}/100  +${formatNum(ev.followersGain)} 👥  +${formatNum(ev.moneyGain)} €`,
    ev.score >= 60 ? '#16a34a' : '#dc2626'
  );

  prependFeedPost(post, openPostReader);
  openPostReader(post);
  if (onLevelUp) onLevelUp(syncRank(state));
  return true;
}

export function tickViralWave(state, particles, view, dt) {
  const wv = state.viralWave;
  if (!wv) return;
  wv.timer -= dt;
  wv.tick += dt;
  if (wv.tick >= 0.24) {
    wv.tick = 0;
    const syms = wv.score >= 76 ? ['🔥', '🚀', '👑', '💶', '👍'] : wv.score >= 40 ? ['👍', '👏', '💡'] : ['😬', '💀'];
    const rx = view.w * (0.3 + Math.random() * 0.4);
    spawnBurst(particles, rx, view.h * 0.55, syms, wv.score >= 76 ? 8 : 4);
  }
  if (wv.timer <= 0) state.viralWave = null;
}
