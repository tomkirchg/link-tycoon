import { formatNum, bindBackdropClose, setModalOpen } from './uiJuice.js';
import * as audio from './audio.js';
import { TOPICS, STYLES } from './data/postOptions.js';
import { DOCTRINES } from './data/doctrines.js';

export const ACHIEVEMENTS = [
  { id: 'first_post', icon: '✍️', title: 'Premier Bullshit', desc: 'Publier ton premier post CorpoNet', check: (s) => s.postsCount >= 1 },
  { id: 'viral_90', icon: '👑', title: 'Plume Légendaire', desc: 'Obtenir un score ≥ 90/100', check: (s) => (s.bestPostScore || 0) >= 90 },
  { id: 'flop_king', icon: '💀', title: 'Gênance Assumée', desc: 'Survivre à un flop (< 40/100)', check: (s) => (s.feed || []).some((p) => p.score > 0 && p.score < 40) },
  { id: 'combos_8', icon: '📓', title: 'Alchimiste du Buzz', desc: 'Découvrir 8 combinaisons', check: (s) => Object.keys(s.discoveredCombos || {}).length >= 8 },
  { id: 'team_3', icon: '🏢', title: 'Manager Agile', desc: 'Recruter 3 membres dans le bureau', check: (s) => (s.hiredTeam || []).length >= 3 },
  { id: 'rich_10k', icon: '💶', title: 'Scalable & Rentable', desc: 'Cumuler 10 000 € de trésorerie', check: (s) => s.money >= 10000 },
  { id: 'boss_hunter', icon: '⚔️', title: 'Boss Hunter', desc: 'Vaincre un Rival en Clash CorpoNet', check: (s) => (s.rivalDefeated || []).length >= 1 },
  { id: 'redemption_arc', icon: '🕊️', title: 'Redemption Arc', desc: 'Lever un Shadowban par la sobriété', check: (s) => (s.shadowbanClearedCount || 0) >= 1 || Boolean(s.shadowbanRedeemed) || (s.feed || []).some((p) => p.eval?.shadowbanCleared) },
  { id: 'sponsor_star', icon: '🤝', title: 'Sponsor Star', desc: 'Valider 3 contrats sponsors', check: (s) => (s.contractsCompleted || 0) >= 3 },
  { id: 'flow_master', icon: '⚡', title: 'Flow Master', desc: 'Atteindre un Flow ×3 en rédaction', check: (s) => (s.maxFlowCombo || 0) >= 3 || (s.feed || []).some((p) => (p.eval?.flowCombo || 0) >= 3) },
  { id: 'crunch_addict', icon: '🔥', title: 'Crunch Addict', desc: 'Activer le Mode Crunch sur un sprint final', check: (s) => (s.crunchPostsCount || 0) >= 1 || (s.crunchCount || 0) >= 1 || (s.feed || []).some((p) => p.crunch || p.eval?.crunch) },
  { id: 'doctrinaire', icon: '🏛️', title: 'Doctrinaire', desc: 'Lancer une Nouvelle Partie+ avec Doctrine', check: (s) => Boolean(s.doctrine) || (s.prestigeLevel || 0) >= 1 },
  { id: 'ceo_rank', icon: '🚀', title: 'CEO Visionnaire', desc: 'Atteindre le rang CEO Visionnaire', hiddenTitle: 'Palier Mystère (Rang 6)', hiddenDesc: 'Atteindre le Rang 6', secret: true, check: (s) => s.rankIndex >= 5 },
  { id: 'king', icon: '🌍', title: 'Roi du Monde', desc: 'Atteindre 1 000 000 abonnés', hiddenTitle: 'Palier Ultime (Rang 8)', hiddenDesc: 'Atteindre 1 000 000 abonnés', secret: true, check: (s) => s.rankIndex >= 7 },
];

let victoryEl = null, trophiesEl = null, selectedDoctrine = DOCTRINES[0].id, currentVictoryState = null;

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
  const combos = Object.keys(state.discoveredCombos || {}).length;
  const achCount = (state.unlockedAchievements || []).length;
  document.getElementById('victory-stats').innerHTML = `
    <div class="stat-box"><span>📅 Semaines</span><strong>${state.week}</strong></div>
    <div class="stat-box"><span>✍️ Posts publiés</span><strong>${state.postsCount}</strong></div>
    <div class="stat-box"><span>🏆 Meilleur score</span><strong>${state.bestPostScore || 0}/100</strong></div>
    <div class="stat-box"><span>📓 Combos</span><strong>${combos}/${TOPICS.length * STYLES.length}</strong></div>
    <div class="stat-box"><span>💶 Trésorerie</span><strong>${formatNum(state.money)} €</strong></div>
    <div class="stat-box"><span>🏅 Succès</span><strong>${achCount}/${ACHIEVEMENTS.length}</strong></div>
  `;
  renderDoctrines();
  setModalOpen(victoryEl, true);
}

export function openTrophiesModal(state) {
  audio.playClick?.();
  const unlocked = new Set(state.unlockedAchievements || []);
  document.getElementById('trophies-summary').textContent =
    `Succès débloqués : ${unlocked.size} / ${ACHIEVEMENTS.length} · Prestige : ${state.prestigeLevel || 0} ⭐`;
  document.getElementById('trophies-list').innerHTML = ACHIEVEMENTS.map((a) => {
    const ok = unlocked.has(a.id);
    const title = !ok && a.secret ? a.hiddenTitle : a.title;
    const desc = !ok && a.secret ? a.hiddenDesc : a.desc;
    return `<div class="shop-item ${ok ? 'owned' : ''}">
      <div class="shop-info">
        <strong>${ok ? a.icon : '🔒'} ${title}</strong>
        <div class="muted">${desc}</div>
      </div>
      <span class="combo-badge ${ok ? 'tag-great' : 'tag-ok'}">${ok ? 'Débloqué' : 'En cours'}</span>
    </div>`;
  }).join('');
  setModalOpen(trophiesEl, true);
}

export function closeTrophies() { setModalOpen(trophiesEl, false); }
export function isEndgameModalOpen() {
  return Boolean(
    (victoryEl && !victoryEl.classList.contains('hidden')) ||
    (trophiesEl && !trophiesEl.classList.contains('hidden'))
  );
}
