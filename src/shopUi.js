import { UPGRADES, TEAM_MEMBERS } from './data/shopItems.js';
import { buyUpgrade, hireMember } from './shop.js';
import { formatNum } from './hud.js';
import { playClick, playCash } from './audio.js';

let modalEl = null;
let activeTab = 'upgrades';
let onChangeCb = null;

export function initShopUi(onChange) {
  onChangeCb = onChange;
  modalEl = document.getElementById('shop-modal');
  document.getElementById('btn-close-shop').addEventListener('click', closeShop);
  document.getElementById('tab-upgrades').addEventListener('click', () => {
    playClick();
    activeTab = 'upgrades';
    renderShop(currentStateRef);
  });
  document.getElementById('tab-team').addEventListener('click', () => {
    playClick();
    activeTab = 'team';
    renderShop(currentStateRef);
  });
}

let currentStateRef = null;

export function openShop(state) {
  playClick();
  currentStateRef = state;
  renderShop(state);
  modalEl.classList.remove('hidden');
}

export function closeShop() {
  if (modalEl) modalEl.classList.add('hidden');
}

export function isShopOpen() {
  return Boolean(modalEl && !modalEl.classList.contains('hidden'));
}

function renderShop(state) {
  if (!state) return;
  document.getElementById('tab-upgrades').classList.toggle('active', activeTab === 'upgrades');
  document.getElementById('tab-team').classList.toggle('active', activeTab === 'team');
  document.getElementById('shop-balance').textContent =
    `Trésorerie : ${formatNum(state.money)} € · Passif : +${formatNum(state.passiveFollowersPerWeek)} 👥 / +${formatNum(state.passiveMoneyPerWeek)} € par sem.`;

  const list = activeTab === 'upgrades' ? UPGRADES : TEAM_MEMBERS;
  const ownedSet = new Set(activeTab === 'upgrades' ? state.ownedUpgrades : state.hiredTeam);
  const container = document.getElementById('shop-list');

  container.innerHTML = list
    .map((item) => {
      const owned = ownedSet.has(item.id);
      const locked = state.rankIndex < item.minRank;
      const canBuy = !owned && !locked && state.money >= item.cost;
      const btnText = owned
        ? '✅ Acquis'
        : locked
          ? `🔒 Rang ${item.minRank + 1}`
          : `${formatNum(item.cost)} €`;
      return `<div class="shop-item ${owned ? 'owned' : ''}">
        <div class="shop-info">
          <strong>${item.icon} ${item.name}</strong>
          <div class="muted">${item.desc}</div>
          <div class="shop-effect">${item.effect}</div>
        </div>
        <button class="btn-buy ${canBuy ? 'btn-primary' : 'btn-secondary'}" data-id="${item.id}" ${canBuy ? '' : 'disabled'}>${btnText}</button>
      </div>`;
    })
    .join('');

  container.querySelectorAll('.btn-buy').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.id;
      const res = activeTab === 'upgrades' ? buyUpgrade(state, id) : hireMember(state, id);
      if (res.ok) {
        playCash();
        renderShop(state);
        if (onChangeCb) onChangeCb(activeTab === 'upgrades' ? res.item.name : res.member.name, activeTab);
      }
    });
  });
}
