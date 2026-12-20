import { TOPICS, STYLES } from './data/postOptions.js';
import * as audio from './audio.js';
import { bindBackdropClose, setModalOpen } from './uiJuice.js';
import { openComposer } from './composerUi.js';
import { t } from './i18n.js';

const BARS = [
  { id: 'emotion', icon: '💧', color: '#60a5fa' },
  { id: 'buzzwords', icon: '📊', color: '#a78bfa' },
  { id: 'cringe', icon: '🦚', color: '#f472b6' },
  { id: 'emojis', icon: '🚀', color: '#fbbf24' },
];

let modalEl = null;
let onReuseCb = null;
let currentState = null;
let activeFilter = 'all';

function labelOf(list, id) {
  const item = list.find((x) => x.id === id);
  return item ? `${item.icon} ${item.label}` : id;
}

function renderNotebook() {
  if (!currentState) return;
  const all = Object.values(currentState.discoveredCombos || {}).sort((a, b) => b.bestScore - a.bestScore);
  const great = all.filter((e) => e.comboCode === 'great');
  const bad = all.filter((e) => e.comboCode === 'bad');
  const shown = activeFilter === 'great' ? great : activeFilter === 'bad' ? bad : all;

  document.getElementById('notebook-summary').textContent =
    t('ui.notebook.summary', { count: all.length, total: TOPICS.length * STYLES.length, best: currentState.bestPostScore || 0 });

  document.getElementById('notebook-filters').innerHTML = [
    { id: 'all', label: t('ui.notebook.filterAll', { count: all.length }) },
    { id: 'great', label: t('ui.notebook.filterGreat', { count: great.length }) },
    { id: 'bad', label: t('ui.notebook.filterBad', { count: bad.length }) },
  ].map((f) => `<button type="button" class="filter-btn ${activeFilter === f.id ? 'active' : ''}" data-filter="${f.id}">${f.label}</button>`).join('');

  const listEl = document.getElementById('notebook-list');
  if (shown.length === 0) {
    listEl.innerHTML = `<p class="muted">${all.length === 0 ? t('ui.notebook.emptyAll') : t('ui.notebook.emptyFilter')}</p>`;
    return;
  }
  listEl.innerHTML = shown.map((e) => {
    const badgeClass = e.comboCode === 'great' ? 'tag-great' : e.comboCode === 'bad' ? 'tag-bad' : 'tag-ok';
    const comboLbl = e.comboCode ? t(`world.combo.${e.comboCode}`) : e.comboLabel;
    const s = e.bestSliders || {};
    const bars = BARS.map((b) => {
      const v = s[b.id] ?? 50;
      return `<div class="mini-meter"><span>${b.icon} ${v}%</span><div class="mini-meter-track"><div style="width:${v}%;background:${b.color}"></div></div></div>`;
    }).join('');
    return `<div class="combo-row">
      <div class="combo-top">
        <strong class="combo-title">${labelOf(TOPICS, e.topicId)} × ${labelOf(STYLES, e.styleId)}</strong>
        <div class="combo-right">
          <span class="combo-badge ${badgeClass}">${comboLbl} · ${e.bestScore}/100 ${e.goodSliders ? '🎯' : ''}</span>
          <button type="button" class="btn-mini" data-reuse-topic="${e.topicId}" data-reuse-style="${e.styleId}">${t('ui.notebook.reuseBtn')}</button>
        </div>
      </div>
      <div class="combo-bars">${bars}</div>
    </div>`;
  }).join('');
}

export function initNotebook(onReuseCombo = null) {
  onReuseCb = onReuseCombo;
  modalEl = document.getElementById('notebook-modal');
  document.getElementById('btn-close-notebook').addEventListener('click', closeNotebook);
  bindBackdropClose(modalEl, closeNotebook);
  document.getElementById('notebook-filters')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-filter]');
    if (!btn) return;
    audio.playClick?.();
    activeFilter = btn.dataset.filter;
    renderNotebook();
  });
  document.getElementById('notebook-list')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-reuse-topic]');
    if (!btn || !currentState) return;
    audio.playClick?.();
    const { reuseTopic, reuseStyle } = btn.dataset;
    closeNotebook();
    if (onReuseCb) onReuseCb(reuseTopic, reuseStyle);
    else openComposer(currentState, { topicId: reuseTopic, styleId: reuseStyle });
  });
}

export function openNotebook(state) {
  audio.playClick?.();
  currentState = state;
  renderNotebook();
  setModalOpen(modalEl, true);
}

export function refreshNotebook() { if (isNotebookOpen()) renderNotebook(); }
export function closeNotebook() { setModalOpen(modalEl, false); }
export function isNotebookOpen() { return Boolean(modalEl && !modalEl.classList.contains('hidden')); }
