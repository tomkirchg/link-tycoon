import { getCurrentRank, syncRank } from './state.js';
import { generatePost } from './postGenerator.js';
import { evaluatePost } from './scoring.js';
import { checkContractCompletion } from './contracts.js';
import { checkRivalClashTrigger, resolveRivalClash } from './rivals.js';
import { spawnBurst, spawnFloatText, triggerShake } from './particles.js';
import { playViral, playFlop } from './audio.js';
import { prependFeedPost, formatNum } from './hud.js';
import { openPostReader } from './composerUi.js';
import { t } from './i18n.js';

let readerTimeout = null;

export function cancelPendingReader() {
  if (readerTimeout) {
    clearTimeout(readerTimeout);
    readerTimeout = null;
  }
}

export function finalizePost(draft, state, particles, view, onAfterPublish, onOpenReader = null) {
  const config = draft.config;
  state.typingTimer = 0.8;
  state.postsCount += 1;
  state.postsThisWeek = (state.postsThisWeek || 0) + 1;

  const rank = getCurrentRank(state);
  const post = generatePost(config, state.playerName, rank.title, state.postsCount);
  post.config = { ...config, sliders: { ...(config.sliders || {}) } };
  const ev = evaluatePost(config, state, draft);
  post.eval = ev;
  post.score = ev.score;
  post.likes = ev.likes;
  post.followersGain = ev.followersGain;
  post.moneyGain = ev.moneyGain;

  state.followers += ev.followersGain;
  state.money += ev.moneyGain;
  state.inDebt = state.money < 0;
  state.teamOnStrike = state.inDebt;

  const contractResult = checkContractCompletion(state, post);
  if (contractResult) {
    post.contractResult = contractResult;
    spawnBurst(particles, view.w * 0.5, view.h * 0.45, ['🤝', '💶', '✨'], 10);
    spawnFloatText(particles, view.w * 0.5, view.h * 0.34, `🤝 +${t('ui.hud.currency', { amount: formatNum(contractResult.cash) })}`, '#0ea5e9');
  }

  const clashResult = resolveRivalClash(state, post);
  if (clashResult) {
    post.clashResult = clashResult;
    if (clashResult.won) {
      spawnBurst(particles, view.w * 0.5, view.h * 0.44, ['⚔️', '👑', '🔥'], 14);
      spawnFloatText(particles, view.w * 0.5, view.h * 0.28, t('ui.canvas.clashKoFloat', { name: clashResult.rival.name }), '#f59e0b');
    }
  }

  state.feed.unshift(post);
  if (state.feed.length > 18) state.feed.length = 18;
  state.viralWave = { timer: ev.score >= 76 ? 1.8 : 0.9, tick: 0, score: ev.score };

  if (ev.score < 40) playFlop();
  else playViral();
  triggerShake(particles, ev.score >= 76 ? 8 : 3, ev.score >= 85 ? 0.22 : 0.08);
  spawnBurst(
    particles, view.w * 0.5, view.h * 0.5,
    ev.score >= 76 ? ['🔥', '🚀', '👑', '💶'] : ev.score >= 40 ? ['👍', '💡'] : ['😬', '💀'],
    ev.score >= 76 ? 12 : 6
  );
  spawnFloatText(
    particles, view.w * 0.5, view.h * 0.42,
    `${ev.score}/100  +${formatNum(ev.followersGain)} 👥  +${t('ui.hud.currency', { amount: formatNum(ev.moneyGain) })}`,
    ev.score >= 58 ? '#16a34a' : '#dc2626'
  );

  const preClash = checkRivalClashTrigger(state);
  const leveled = syncRank(state);
  if (preClash && state.activeClash && state.rankIndex > state.activeClash.rankIndex) {
    state.activeClash.rankIndex = state.rankIndex;
  }
  const newClash = preClash || checkRivalClashTrigger(state);
  if (newClash) post.newClash = newClash;

  const readerFn = onOpenReader || openPostReader;
  prependFeedPost(post, readerFn);
  if (onAfterPublish) onAfterPublish(leveled, post);
  cancelPendingReader();
  readerTimeout = setTimeout(() => { readerTimeout = null; readerFn(post); }, 850);
  return true;
}

export function tickViralWave(state, particles, view, dt) {
  const wv = state.viralWave;
  if (!wv) return;
  wv.timer -= dt;
  wv.tick += dt;
  if (wv.tick >= 0.3) {
    wv.tick = 0;
    const syms = wv.score >= 76 ? ['🔥', '🚀', '👑', '💶'] : wv.score >= 40 ? ['👍', '💡'] : ['😬', '💀'];
    const rx = view.w * (0.32 + Math.random() * 0.36);
    spawnBurst(particles, rx, view.h * 0.54, syms, wv.score >= 76 ? 5 : 3);
  }
  if (wv.timer <= 0) state.viralWave = null;
}
