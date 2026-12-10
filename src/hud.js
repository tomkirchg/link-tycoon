import { getCurrentRank, getNextRank } from './state.js';
import { isMuted } from './audio.js';
import { getDraftProgress } from './postDraft.js';

const els = {};

export function formatNum(n) {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(2)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}k`;
  return String(Math.floor(n));
}

export function initHud(handlers) {
  els.rank = document.getElementById('rank-label');
  els.followers = document.getElementById('stat-followers');
  els.money = document.getElementById('stat-money');
  els.energy = document.getElementById('stat-energy');
  els.energyBar = document.getElementById('bar-energy');
  els.week = document.getElementById('stat-week');
  els.nextRank = document.getElementById('next-rank-info');
  els.rankBar = document.getElementById('bar-rank');
  els.muteBtn = document.getElementById('btn-mute');
  els.trend = document.getElementById('trend-banner');
  els.feed = document.getElementById('feed-container');
  els.toasts = document.getElementById('toast-container');
  els.writeBtn = document.getElementById('btn-write');

  els.writeBtn.addEventListener('click', handlers.onWrite);
  document.getElementById('btn-shop').addEventListener('click', handlers.onShop);
  document.getElementById('btn-notebook').addEventListener('click', handlers.onNotebook);
  document.getElementById('btn-coffee').addEventListener('click', handlers.onCoffee);
  document.getElementById('btn-week').addEventListener('click', handlers.onNextWeek);
  document.getElementById('btn-trophies').addEventListener('click', handlers.onTrophies);
  document.getElementById('btn-reset').addEventListener('click', handlers.onReset);
  els.muteBtn.addEventListener('click', handlers.onToggleMute);
}

export function updateHud(state) {
  const rank = getCurrentRank(state);
  const next = getNextRank(state);

  document.documentElement.style.setProperty('--accent', rank.accent);
  els.rank.textContent = `Rang ${rank.id + 1} · ${rank.title}`;
  els.followers.textContent = formatNum(state.followers);
  els.money.textContent = `${formatNum(state.money)} €`;
  const pctEnergy = Math.round((state.energy / state.maxEnergy) * 100);
  els.energy.textContent = `${pctEnergy}%`;
  els.energyBar.style.width = `${pctEnergy}%`;
  els.week.textContent = `S${state.week}`;
  els.muteBtn.textContent = isMuted() ? '🔇' : '🔊';
  if (state.activeTrend && els.trend) {
    const streak = state.algoStreak > 0 ? ` · ⚡ Série ×${state.algoStreak}` : '';
    els.trend.textContent = `📈 Tendance (${state.activeTrend.weeksLeft} sem.) : ${state.activeTrend.label}${streak}`;
  }

  if (els.writeBtn) {
    const d = state.activeDraft;
    els.writeBtn.disabled = Boolean(d && !d.waitingForStage);
    els.writeBtn.innerHTML = d
      ? d.waitingForStage
        ? `🎛️ Ajuster Étape ${d.stageIndex + 1}/3`
        : `⏳ Étape ${d.stageIndex + 1}/3 · ${Math.round(getDraftProgress(d) * 100)}%`
      : '✍️ Rédiger un Post <small>(Espace)</small>';
  }

  if (next) {
    const span = Math.max(1, next.minFollowers - rank.minFollowers);
    const prog = Math.min(100, Math.max(0, ((state.followers - rank.minFollowers) / span) * 100));
    els.nextRank.textContent = `Prochain palier : Rang ${next.id + 1} (${formatNum(next.minFollowers)} 👥)`;
    els.rankBar.style.width = `${prog}%`;
  } else {
    els.nextRank.textContent = `👑 Sommet atteint : ${rank.title} !`;
    els.rankBar.style.width = '100%';
  }
}

export function prependFeedPost(post, onRead) {
  const card = document.createElement('article');
  card.className = 'post-card clickable';
  const scoreBadge = post.eval ? `<strong>${post.eval.score}/100</strong> · ${post.eval.viralLabel}` : '';
  card.innerHTML = `
    <div class="post-meta">
      <div class="avatar-dot">AS</div>
      <div>
        <strong>${post.author}</strong>
        <div class="muted">${post.role} · ${post.styleLabel}</div>
      </div>
    </div>
    <div class="muted" style="margin-bottom:5px">${scoreBadge}</div>
    <p class="post-preview"></p>
    <span class="post-read-more">Lire le post & avis du jury →</span>
    <div class="muted" style="margin-top:6px;font-weight:700">👍 ${formatNum(post.likes)} · 👥 +${formatNum(post.followersGain)} · 💶 +${formatNum(post.moneyGain)} €</div>
  `;
  card.querySelector('.post-preview').textContent = post.preview;
  card.addEventListener('click', () => onRead && onRead(post));
  els.feed.prepend(card);
  while (els.feed.children.length > 20) els.feed.lastElementChild.remove();
}

export function showToast(message, type = 'info') {
  const div = document.createElement('div');
  div.className = `toast ${type}`;
  div.textContent = message;
  els.toasts.appendChild(div);
  setTimeout(() => div.remove(), 2600);
}
