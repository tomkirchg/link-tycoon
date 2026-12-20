import { UPGRADES, TEAM_MEMBERS } from './data/shopItems.js';
import { buyUpgrade, hireMember, fireMember } from './shop.js';
import { formatNum, bindBackdropClose, setModalOpen } from './uiJuice.js';
import { updateHud, showToast } from './hud.js';
import { flushSave } from './storage.js';
import * as audio from './audio.js';
import { t } from './i18n.js';

let modalEl = null, activeTab = 'upgrades', onChangeCb = null, currentStateRef = null, lastBoughtId = null;

function countTabAffordable(items, ownedIds, state) {
  if ((state.money || 0) < 0) return 0;
  let n = 0;
  for (const x of items) if (state.rankIndex >= x.minRank && state.money >= x.cost && !ownedIds.includes(x.id)) n += 1;
  return n;
}

function buildDeltaTags(item) {
  const tags = [];
  if (item.salary) tags.push(`<span class="status-chip chip-warn">${t('ui.shopUi.salaryChip', { amount: formatNum(item.salary) })}</span>`);
  if (item.credDelta) {
    const pos = item.credDelta > 0;
    tags.push(`<span class="status-chip ${pos ? 'chip-good' : 'chip-warn'}">${t('ui.shopUi.credChip', { sign: pos ? '+' : '', delta: item.credDelta })}</span>`);
  }
  return tags.length ? `<div class="shop-deltas">${tags.join('')}</div>` : '';
}

function renderItem(item, state, owned, locked) {
  const inDebt = (state.money || 0) < 0;
  const canBuy = !owned && !locked && !inDebt && state.money >= item.cost;
  const btnText = owned
    ? (activeTab === 'team' ? t('ui.shopUi.hired') : t('ui.shopUi.owned'))
    : locked ? t('ui.common.rankLocked', { rank: item.minRank + 1 }) : t('ui.hud.currency', { amount: formatNum(item.cost) });
  const shimmer = item.id === lastBoughtId ? 'just-bought' : '';
  const fireBtn = activeTab === 'team' && owned ? `<button type="button" class="btn-fire" data-fire-id="${item.id}">${t('ui.shopUi.fireBtn')}</button>` : '';
  return `<div class="shop-item ${owned ? 'owned' : ''} ${locked ? 'locked' : ''} ${shimmer}">
    <div class="shop-info">
      <strong>${item.icon} ${item.name}</strong>
      <div class="muted">${item.desc}</div>
      <div class="shop-effect">${item.effect}</div>
      ${buildDeltaTags(item)}
    </div>
    <div class="shop-actions-col">
      <button type="button" class="btn-buy ${canBuy ? 'btn-primary' : 'btn-secondary'}" data-id="${item.id}" ${canBuy ? '' : 'disabled'}>${btnText}</button>
      ${fireBtn}
    </div>
  </div>`;
}

function renderShop(state) {
  if (!state) return;
  const upAff = countTabAffordable(UPGRADES, state.ownedUpgrades || [], state);
  const tmAff = countTabAffordable(TEAM_MEMBERS, state.hiredTeam || [], state);
  const upTab = document.getElementById('tab-upgrades'), tmTab = document.getElementById('tab-team');
  upTab.classList.toggle('active', activeTab === 'upgrades');
  tmTab.classList.toggle('active', activeTab === 'team');
  upTab.innerHTML = `${t('ui.shopUi.tabUpgrades')}${upAff > 0 ? ` <span class="tab-badge">${upAff}</span>` : ''}`;
  tmTab.innerHTML = `${t('ui.shopUi.tabTeam')}${tmAff > 0 ? ` <span class="tab-badge">${tmAff}</span>` : ''}`;

  const inDebt = (state.money || 0) < 0;
  const balEl = document.getElementById('shop-balance');
  balEl.classList.toggle('in-debt', inDebt);
  const salaries = state.teamSalaries ? t('ui.shopUi.salariesPart', { amount: formatNum(state.teamSalaries) }) : '';
  balEl.textContent = inDebt
    ? t('ui.shopUi.balanceDebt', { money: formatNum(state.money), salaries })
    : t('ui.shopUi.balanceNormal', { money: formatNum(state.money), followers: formatNum(state.passiveFollowersPerWeek), moneyWeek: formatNum(state.passiveMoneyPerWeek), salaries });

  const list = activeTab === 'upgrades' ? UPGRADES : TEAM_MEMBERS;
  const ownedSet = new Set(activeTab === 'upgrades' ? state.ownedUpgrades : state.hiredTeam);
  const unlocked = list.filter((i) => state.rankIndex >= i.minRank);
  const locked = list.filter((i) => state.rankIndex < i.minRank);
  const container = document.getElementById('shop-list');
  const bodyEl = container.closest('.modal-body');
  const prevScroll = bodyEl ? bodyEl.scrollTop : 0;

  let html = unlocked.map((i) => renderItem(i, state, ownedSet.has(i.id), false)).join('');
  if (locked.length) {
    html += `<div class="shop-divider">${t('ui.shopUi.lockedDivider')}</div>` +
      locked.map((i) => renderItem(i, state, false, true)).join('');
  }
  container.innerHTML = html;
  if (bodyEl) bodyEl.scrollTop = prevScroll;
}

export function initShopUi(onChange) {
  onChangeCb = onChange;
  modalEl = document.getElementById('shop-modal');
  document.getElementById('btn-close-shop').addEventListener('click', closeShop);
  bindBackdropClose(modalEl, closeShop);
  document.getElementById('tab-upgrades').addEventListener('click', () => {
    audio.playClick?.(); activeTab = 'upgrades'; lastBoughtId = null; renderShop(currentStateRef);
  });
  document.getElementById('tab-team').addEventListener('click', () => {
    audio.playClick?.(); activeTab = 'team'; lastBoughtId = null; renderShop(currentStateRef);
  });
  document.getElementById('shop-list').addEventListener('click', (e) => {
    const fireBtn = e.target.closest('[data-fire-id]');
    if (fireBtn && currentStateRef) {
      const res = fireMember(currentStateRef, fireBtn.dataset.fireId);
      if (res.ok) {
        audio.playClick?.();
        renderShop(currentStateRef);
        updateHud(currentStateRef);
        flushSave(currentStateRef);
        showToast(t('ui.shopUi.firedToast', { name: res.member?.name || fireBtn.dataset.fireId }), 'info');
      }
      return;
    }
    const btn = e.target.closest('.btn-buy');
    if (!btn || btn.disabled || !currentStateRef) return;
    if ((currentStateRef.money || 0) < 0) return showToast(t('ui.shopUi.debtToast'), 'warn');
    const id = btn.dataset.id;
    const res = activeTab === 'upgrades' ? buyUpgrade(currentStateRef, id) : hireMember(currentStateRef, id);
    if (res.ok) {
      lastBoughtId = id;
      audio.playCash?.();
      renderShop(currentStateRef);
      if (onChangeCb) onChangeCb(activeTab === 'upgrades' ? res.item.name : res.member.name, activeTab);
    }
  });
}

export function openShop(state) {
  audio.playClick?.();
  currentStateRef = state;
  lastBoughtId = null;
  renderShop(state);
  setModalOpen(modalEl, true);
}

export function refreshShop() { if (isShopOpen() && currentStateRef) renderShop(currentStateRef); }
export function closeShop() { setModalOpen(modalEl, false); }
export function isShopOpen() { return Boolean(modalEl && !modalEl.classList.contains('hidden')); }
