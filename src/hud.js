import { getCurrentRank, getNextRank, getCoffeeCost, getWeeklyNet } from './state.js';
import * as audio from './audio.js';
import { getDraftProgress } from './postDraft.js';
import { declineContract } from './contracts.js';
import { TOPICS, STYLES } from './data/postOptions.js';
import { UPGRADES, TEAM_MEMBERS } from './data/shopItems.js';
import { formatNum, setModalOpen, animateCounter, spawnStatDelta, buildFeedCard, bindBackdropClose } from './uiJuice.js';
import { updateOnboarding, syncWorldStrip, resetWorldStripCache } from './worldStripUi.js';
import { applyRankTheme } from './uiTheme.js';
import { t, getLang } from './i18n.js';

export { formatNum };

const els = {};
const cache = { lang: '', rankId: -1, prevFollowers: null, prevMoney: null, history: [0, 0], affKey: '', affCount: 0 };
let confirmCb = null, stateRef = null;

function getAffordableCount(s) {
  const money = Math.floor(s.money || 0);
  const key = `${money < 0 ? 'debt' : money}-${s.rankIndex}-${s.ownedUpgrades?.length || 0}-${s.hiredTeam?.length || 0}`;
  if (key === cache.affKey) return cache.affCount;
  cache.affKey = key;
  if (money < 0) return (cache.affCount = 0);
  let n = 0;
  for (const x of UPGRADES) if (s.rankIndex >= x.minRank && s.money >= x.cost && !(s.ownedUpgrades || []).includes(x.id)) n += 1;
  for (const x of TEAM_MEMBERS) if (s.rankIndex >= x.minRank && s.money >= x.cost && !(s.hiredTeam || []).includes(x.id)) n += 1;
  return (cache.affCount = n);
}

export function openConfirmModal(message, onConfirm) {
  confirmCb = onConfirm;
  const msg = document.getElementById('confirm-message');
  if (msg) msg.textContent = message;
  setModalOpen(els['confirm-modal'], true);
}
export function closeConfirmModal() { confirmCb = null; setModalOpen(els['confirm-modal'], false); }
export function isConfirmModalOpen() { return Boolean(els['confirm-modal'] && !els['confirm-modal'].classList.contains('hidden')); }

export function resetHudCache() {
  Object.assign(cache, { lang: '', rankId: -1, week: -1, wHtml: '', dKey: '', rKeyRank: '', tKey: '', pKey: '', mdKey: '', rKey: '', cKey: '' });
  resetWorldStripCache();
}

export function initHud(h) {
  const ids = ['rank-label', 'stat-followers', 'stat-money', 'stat-cred', 'bar-cred', 'pill-cred', 'badge-shadowban', 'stat-energy', 'bar-energy', 'stat-week', 'next-rank-info', 'bar-rank', 'btn-mute', 'btn-music', 'trend-banner', 'patch-pill', 'mod-doctrine-strip', 'rival-card', 'contract-card', 'sparkline-slot', 'feed-container', 'toast-container', 'btn-write', 'btn-shop', 'btn-notebook', 'btn-coffee', 'btn-week', 'confirm-modal'];
  ids.forEach((id) => { els[id] = document.getElementById(id); });
  els['btn-write'].addEventListener('click', h.onWrite); els['btn-shop'].addEventListener('click', h.onShop);
  els['btn-notebook'].addEventListener('click', h.onNotebook); els['btn-coffee'].addEventListener('click', h.onCoffee);
  els['btn-week'].addEventListener('click', h.onNextWeek); els['btn-mute'].addEventListener('click', h.onToggleMute);
  document.getElementById('btn-trophies').addEventListener('click', h.onTrophies);
  document.getElementById('btn-reset').addEventListener('click', () => openConfirmModal(t('ui.confirm.resetMsg'), () => h.onResetConfirmed?.()));
  document.querySelectorAll('[data-lang-btn]').forEach((btn) => btn.addEventListener('click', () => h.onSelectLang?.(btn.dataset.langBtn)));
  els['btn-music']?.addEventListener('click', () => { if (h.onToggleMusic) h.onToggleMusic(); else { audio.toggleMusic?.(); if (stateRef) updateHud(stateRef); } });
  els['contract-card']?.addEventListener('click', (e) => {
    if (!e.target.closest('[data-decline-contract]') || !stateRef || !declineContract(stateRef)) return;
    audio.playClick?.(); showToast(t('ui.toasts.contractDeclined'), 'info'); updateHud(stateRef);
  });
  let lastHoverBtn = null;
  document.getElementById('action-dock')?.addEventListener('pointerover', (e) => {
    const btn = e.target.closest('.dock-btn');
    if (btn && btn !== lastHoverBtn && !btn.disabled) { lastHoverBtn = btn; audio.playHover?.(); } else if (!btn) lastHoverBtn = null;
  });
  document.getElementById('btn-confirm-cancel')?.addEventListener('click', closeConfirmModal);
  document.getElementById('btn-confirm-close')?.addEventListener('click', closeConfirmModal);
  document.getElementById('btn-confirm-ok')?.addEventListener('click', () => { const cb = confirmCb; closeConfirmModal(); cb?.(); });
  bindBackdropClose(els['confirm-modal'], closeConfirmModal);
}

export function updateHud(state) {
  stateRef = state;
  const lang = getLang(), langChanged = lang !== cache.lang;
  if (langChanged) { resetHudCache(); cache.lang = lang; }
  const rank = getCurrentRank(state), next = getNextRank(state);
  if (rank.id !== cache.rankId) {
    cache.rankId = rank.id;
    cache.themeAccent = applyRankTheme(rank.id).accent;
    els['rank-label'].textContent = t('ui.hud.rankFormat', { num: rank.id + 1, title: rank.title });
  }
  if (cache.prevFollowers !== null && state.followers !== cache.prevFollowers) {
    spawnStatDelta(els['stat-followers'], state.followers - cache.prevFollowers);
    cache.history = [...cache.history, state.followers].slice(-12);
  } else if (cache.prevFollowers === null) cache.history = [state.followers, state.followers];
  cache.prevFollowers = state.followers;
  animateCounter(els['stat-followers'], 'followers', state.followers, formatNum, langChanged);
  if (cache.prevMoney !== null && state.money !== cache.prevMoney) spawnStatDelta(els['stat-money'], state.money - cache.prevMoney, t('ui.hud.currencySuffix'));
  cache.prevMoney = state.money;
  animateCounter(els['stat-money'], 'money', state.money, (v) => t('ui.hud.currency', { amount: formatNum(v) }), langChanged);

  const cred = Math.max(0, Math.min(100, Math.round(state.credibility ?? 70)));
  if (cred !== cache.cred) {
    cache.cred = cred; els['stat-cred'].textContent = String(cred); els['bar-cred'].style.width = `${cred}%`;
    els['pill-cred'].classList.toggle('cred-low', cred < 25); els['badge-shadowban'].classList.toggle('hidden', cred >= 25);
  }
  const pctE = Math.round((state.energy / Math.max(1, state.maxEnergy)) * 100);
  if (pctE !== cache.pctE) {
    cache.pctE = pctE; els['stat-energy'].textContent = `${pctE}%`; els['bar-energy'].style.width = `${pctE}%`;
    els['bar-energy'].className = pctE > 50 ? 'energy-high' : pctE >= 20 ? 'energy-mid' : 'energy-low';
    els['btn-coffee'].classList.toggle('coffee-urgent', pctE < 20);
  }
  if (state.week !== cache.week) { cache.week = state.week; els['stat-week'].textContent = t('ui.hud.weekShort', { week: state.week }); }
  const muted = Boolean(audio.isMuted?.()), mMuted = Boolean(audio.isMusicMuted?.());
  if (muted !== cache.muted) { cache.muted = muted; els['btn-mute'].classList.toggle('is-muted', muted); }
  if (mMuted !== cache.mMuted && els['btn-music']) { cache.mMuted = mMuted; els['btn-music'].classList.toggle('is-muted', mMuted); els['btn-music'].classList.toggle('is-active', !mMuted); }

  const d = state.activeDraft, totalSt = d?.totalStages || 3;
  const wHtml = d ? (d.waitingForStage ? t('ui.dock.writeAdjustStage', { cur: d.stageIndex + 1, total: totalSt }) : t('ui.dock.writeProgress', { cur: d.stageIndex + 1, total: totalSt, pct: Math.round(getDraftProgress(d) * 100) })) : t('ui.dock.writeDefault');
  if (wHtml !== cache.wHtml) { cache.wHtml = wHtml; els['btn-write'].disabled = Boolean(d && !d.waitingForStage); els['btn-write'].innerHTML = wHtml; }

  const aff = getAffordableCount(state), disc = Object.keys(state.discoveredCombos || {}).length, cCost = getCoffeeCost(state), netW = getWeeklyNet(state).moneyDelta;
  const dKey = `${lang}-${aff}-${disc}-${cCost}-${netW}`;
  if (dKey !== cache.dKey) {
    cache.dKey = dKey;
    els['btn-shop'].innerHTML = `${t('ui.dock.shop')}${aff > 0 ? ` <span class="dock-badge pulse">${aff}</span>` : ''}`;
    els['btn-notebook'].innerHTML = `${t('ui.dock.notebook')} <span class="dock-badge">${disc}/${TOPICS.length * STYLES.length}</span>`;
    els['btn-coffee'].innerHTML = `${t('ui.dock.coffee')} <span class="dock-sub">${cCost === 0 ? t('ui.dock.coffeeFree') : t('ui.hud.currency', { amount: cCost })}</span>`;
    els['btn-week'].innerHTML = `${t('ui.dock.nextWeek')} <span class="dock-sub ${netW >= 0 ? 'pos' : 'neg'}">${t('ui.hud.currencySigned', { sign: netW >= 0 ? '+' : '', amount: formatNum(netW) })}</span>`;
  }
  const rKey = next ? `${lang}-${next.id}-${Math.floor(state.followers)}` : `${lang}-max`;
  if (rKey !== cache.rKeyRank) {
    cache.rKeyRank = rKey;
    const prog = next ? Math.min(100, Math.max(0, ((state.followers - rank.minFollowers) / Math.max(1, next.minFollowers - rank.minFollowers)) * 100)) : 100;
    els['next-rank-info'].textContent = next ? t('ui.feed.nextRankFormat', { num: next.id + 1, followers: formatNum(next.minFollowers) }) : `👑 ${rank.title}`;
    els['bar-rank'].style.width = `${prog}%`;
  }
  syncWorldStrip(els, cache, state, rank, next);
  updateOnboarding(state);
}

export function prependFeedPost(post, onRead) {
  els['feed-container']?.querySelector('.intro-card')?.remove();
  els['feed-container'].prepend(buildFeedCard(post, onRead));
  while (els['feed-container'].children.length > 20) els['feed-container'].lastElementChild.remove();
}

export function rebuildFeed(posts, onRead) {
  if (!els['feed-container'] || !posts?.length) return;
  els['feed-container'].innerHTML = '';
  [...posts].reverse().forEach((post) => prependFeedPost(post, onRead));
}

export function showToast(message, type = 'info') {
  const div = document.createElement('div');
  div.className = `toast ${type}`;
  div.textContent = message;
  els['toast-container'].appendChild(div);
  setTimeout(() => div.classList.add('out'), 2450);
  setTimeout(() => div.remove(), 2700);
}
