import { formatNum, bindBackdropClose, setModalOpen } from './uiJuice.js';
import * as audio from './audio.js';
import { TOPICS, STYLES } from './data/postOptions.js';
import { DOCTRINES } from './data/doctrines.js';
import { t } from './i18n.js';

const ACH_DEFS = [
  { id: 'first_post', icon: '✍️', check: (s) => s.postsCount >= 1 },
  { id: 'viral_90', icon: '👑', check: (s) => (s.bestPostScore || 0) >= 90 },
  { id: 'flop_king', icon: '💀', check: (s) => (s.feed || []).some((p) => p.score > 0 && p.score < 40) },
  { id: 'combos_8', icon: '📓', check: (s) => Object.keys(s.discoveredCombos || {}).length >= 8 },
  { id: 'team_3', icon: '🏢', check: (s) => (s.hiredTeam || []).length >= 3 },
  { id: 'rich_10k', icon: '💶', check: (s) => s.money >= 10000 },
  { id: 'boss_hunter', icon: '⚔️', check: (s) => (s.rivalDefeated || []).length >= 1 },
  { id: 'redemption_arc', icon: '🕊️', check: (s) => (s.shadowbanClearedCount || 0) >= 1 || Boolean(s.shadowbanRedeemed) || (s.feed || []).some((p) => p.eval?.shadowbanCleared) },
  { id: 'sponsor_star', icon: '🤝', check: (s) => (s.contractsCompleted || 0) >= 3 },
  { id: 'flow_master', icon: '⚡', check: (s) => (s.maxFlowCombo || 0) >= 3 || (s.feed || []).some((p) => (p.eval?.flowCombo || 0) >= 3) },
  { id: 'crunch_addict', icon: '🔥', check: (s) => (s.crunchPostsCount || 0) >= 1 || (s.crunchCount || 0) >= 1 || (s.feed || []).some((p) => p.crunch || p.eval?.crunch) },
  { id: 'doctrinaire', icon: '🏛️', check: (s) => Boolean(s.doctrine) || (s.prestigeLevel || 0) >= 1 },
  { id: 'ceo_rank', icon: '🚀', secret: true, check: (s) => s.rankIndex >= 5 },
  { id: 'king', icon: '🌍', secret: true, check: (s) => s.rankIndex >= 7 },
];

export const ACHIEVEMENTS = ACH_DEFS.map((a) => Object.defineProperties({ ...a }, {
  title: { enumerable: true, get: () => t(`world.achievements.${a.id}.title`) },
  desc: { enumerable: true, get: () => t(`world.achievements.${a.id}.desc`) },
  hiddenTitle: { enumerable: true, get: () => (a.secret ? t(`world.achievements.${a.id}.hiddenTitle`) : undefined) },
  hiddenDesc: { enumerable: true, get: () => (a.secret ? t(`world.achievements.${a.id}.hiddenDesc`) : undefined) },
}));

let victoryEl = null, trophiesEl = null, selectedDoctrine = DOCTRINES[0].id;
let currentVictoryState = null, currentTrophiesState = null;

function renderDoctrines() {
  const box = document.getElementById('victory-doctrines');
  if (!box) return;
  box.innerHTML = DOCTRINES.map((d) =>
    `<button type="button" class="doctrine-card ${selectedDoctrine === d.id ? 'selected' : ''}" data-doctrine="${d.id}">
      <strong>${d.icon} ${d.name}</strong>
      <span>${d.desc}</span>
    </button>`
  ).join('');
}

function renderTrophies(state) {
  const unlocked = new Set(state.unlockedAchievements || []);
  document.getElementById('trophies-summary').textContent =
    t('ui.trophies.summary', { count: unlocked.size, total: ACHIEVEMENTS.length, prestige: state.prestigeLevel || 0 });
  document.getElementById('trophies-list').innerHTML = ACHIEVEMENTS.map((a) => {
    const ok = unlocked.has(a.id);
    const title = !ok && a.secret ? a.hiddenTitle : a.title;
    const desc = !ok && a.secret ? a.hiddenDesc : a.desc;
    return `<div class="shop-item ${ok ? 'owned' : ''}">
      <div class="shop-info">
        <strong>${ok ? a.icon : '🔒'} ${title}</strong>
        <div class="muted">${desc}</div>
      </div>
      <span class="combo-badge ${ok ? 'tag-great' : 'tag-ok'}">${ok ? t('ui.trophies.unlocked') : t('ui.trophies.inProgress')}</span>
    </div>`;
  }).join('');
}

function renderVictory(state) {
  const combos = Object.keys(state.discoveredCombos || {}).length;
  const achCount = (state.unlockedAchievements || []).length;
  document.getElementById('victory-stats').innerHTML = `
    <div class="stat-box"><span>${t('ui.victory.statWeeks')}</span><strong>${state.week}</strong></div>
    <div class="stat-box"><span>${t('ui.victory.statPosts')}</span><strong>${state.postsCount}</strong></div>
    <div class="stat-box"><span>${t('ui.victory.statBestScore')}</span><strong>${state.bestPostScore || 0}/100</strong></div>
    <div class="stat-box"><span>${t('ui.victory.statCombos')}</span><strong>${combos}/${TOPICS.length * STYLES.length}</strong></div>
    <div class="stat-box"><span>${t('ui.victory.statMoney')}</span><strong>${t('ui.hud.currency', { amount: formatNum(state.money) })}</strong></div>
    <div class="stat-box"><span>${t('ui.victory.statTrophies')}</span><strong>${achCount}/${ACHIEVEMENTS.length}</strong></div>
  `;
  renderDoctrines();
}

export function initVictoryUi(onEndless, onNewGamePlus) {
  victoryEl = document.getElementById('victory-modal');
  trophiesEl = document.getElementById('trophies-modal');
  document.getElementById('btn-endless').addEventListener('click', () => {
    audio.playClick?.();
    setModalOpen(victoryEl, false);
    if (onEndless) onEndless();
  });
  document.getElementById('btn-ngplus').addEventListener('click', () => {
    audio.playClick?.();
    if (currentVictoryState) currentVictoryState.nextDoctrine = selectedDoctrine;
    setModalOpen(victoryEl, false);
    if (onNewGamePlus) onNewGamePlus(selectedDoctrine);
  });
  document.getElementById('victory-doctrines')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-doctrine]');
    if (!btn) return;
    audio.playClick?.();
    selectedDoctrine = btn.dataset.doctrine;
    renderDoctrines();
  });
  document.getElementById('btn-close-trophies').addEventListener('click', closeTrophies);
  bindBackdropClose(trophiesEl, closeTrophies);
}

export function checkAchievements(state, onUnlock) {
  if (!state.unlockedAchievements) state.unlockedAchievements = [];
  const newly = [];
  for (const a of ACHIEVEMENTS) {
    if (!state.unlockedAchievements.includes(a.id) && a.check(state)) {
      state.unlockedAchievements.push(a.id);
      newly.push(a);
    }
  }
  if (newly.length > 0) {
    audio.playAchievement?.();
    newly.forEach((a) => onUnlock && onUnlock(a));
  }
  return newly;
}

export function openVictoryModal(state) {
  currentVictoryState = state;
  renderVictory(state);
  setModalOpen(victoryEl, true);
}

export function openTrophiesModal(state) {
  audio.playClick?.();
  currentTrophiesState = state;
  renderTrophies(state);
  setModalOpen(trophiesEl, true);
}

export function refreshEndgameModals() {
  if (victoryEl && !victoryEl.classList.contains('hidden') && currentVictoryState) renderVictory(currentVictoryState);
  if (trophiesEl && !trophiesEl.classList.contains('hidden') && currentTrophiesState) renderTrophies(currentTrophiesState);
}

export function closeTrophies() { setModalOpen(trophiesEl, false); }
export function isEndgameModalOpen() {
  return Boolean(
    (victoryEl && !victoryEl.classList.contains('hidden')) ||
    (trophiesEl && !trophiesEl.classList.contains('hidden'))
  );
}
