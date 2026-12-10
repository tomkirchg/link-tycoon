import { getCurrentRank, getNextRank } from './state.js';
import { isMuted } from './audio.js';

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
  els.feed = document.getElementById('feed-container');
  els.toasts = document.getElementById('toast-container');

  document.getElementById('btn-write').addEventListener('click', handlers.onWrite);
  document.getElementById('btn-coffee').addEventListener('click', handlers.onCoffee);
  document.getElementById('btn-week').addEventListener('click', handlers.onNextWeek);
  els.muteBtn.addEventListener('click', handlers.onToggleMute);
}

export function updateHud(state) {
  const rank = getCurrentRank(state);
  const next = getNextRank(state);

  els.rank.textContent = rank.title;
  els.followers.textContent = formatNum(state.followers);
  els.money.textContent = `${formatNum(state.money)} €`;
  const pctEnergy = Math.round((state.energy / state.maxEnergy) * 100);
  els.energy.textContent = `${pctEnergy}%`;
  els.energyBar.style.width = `${pctEnergy}%`;
  els.week.textContent = `S${state.week}`;
  els.muteBtn.textContent = isMuted() ? '🔇' : '🔊';

  if (next) {
    const span = Math.max(1, next.minFollowers - rank.minFollowers);
    const prog = Math.min(100, Math.max(0, ((state.followers - rank.minFollowers) / span) * 100));
    els.nextRank.textContent = `Prochain : ${next.title} (${formatNum(next.minFollowers)})`;
    els.rankBar.style.width = `${prog}%`;
  } else {
    els.nextRank.textContent = '👑 Sommet atteint : Roi du Monde !';
    els.rankBar.style.width = '100%';
  }
}

export function prependFeedPost(author, role, body, statsText) {
  const card = document.createElement('article');
  card.className = 'post-card';
  card.innerHTML = `
    <div class="post-meta">
      <div class="avatar-dot">AS</div>
      <div>
        <strong>${author}</strong>
        <div class="muted">${role} · À l'instant</div>
      </div>
    </div>
    <p>${body}</p>
    <div class="muted" style="margin-top:8px;font-weight:700">${statsText}</div>
  `;
  els.feed.prepend(card);
  while (els.feed.children.length > 15) els.feed.lastElementChild.remove();
}

export function showToast(message, type = 'info') {
  const div = document.createElement('div');
  div.className = `toast ${type}`;
  div.textContent = message;
  els.toasts.appendChild(div);
  setTimeout(() => div.remove(), 2600);
}
