import { RANDOM_EVENTS, pickWeeklyTrend, pickAlgoPatch } from './data/events.js';
import * as audio from './audio.js';
import { setModalOpen } from './uiJuice.js';
import { t } from './i18n.js';

let modalEl = null;
let activeEvent = null;
let activeState = null;
let onResolvedCb = null;

function splitLabelAndTags(label) {
  const m = label.match(/^(.*?)\s*\(([^)]+)\)\s*$/);
  if (!m) return { main: label, tags: [] };
  const tags = m[2].split(',').map((item) => item.trim()).filter(Boolean);
  return { main: m[1].trim(), tags };
}

function renderActiveEvent() {
  if (!activeEvent || !activeState) return;
  document.getElementById('event-title').textContent = activeEvent.title;
  document.getElementById('event-text').textContent = activeEvent.text;
  document.getElementById('event-choices').innerHTML = activeEvent.choices.map((c, idx) => {
    const { main, tags } = splitLabelAndTags(c.label);
    const affordable = c.canAfford ? Boolean(c.canAfford(activeState)) : true;
    const isWarn = (tag) => tag.startsWith('-') || tag.startsWith('⚠️') || /risque|suite|risk|follow|sequel|danger|trap|catch/i.test(tag);
    const pills = tags.map((tag) => `<span class="status-chip ${isWarn(tag) ? 'chip-warn' : 'chip-good'}">${tag}</span>`).join('');
    const lockTag = !affordable ? `<span class="status-chip chip-warn">${t('ui.eventsUi.unavailable')}</span>` : '';
    return `<button type="button" class="btn-secondary event-choice-btn ${affordable ? '' : 'choice-unaffordable'}" data-choice-idx="${idx}" ${affordable ? '' : 'disabled'}><span>${main}</span><span class="choice-tags">${pills}${lockTag}</span></button>`;
  }).join('');
}

export function initEventsUi() {
  modalEl = document.getElementById('event-modal');
  document.getElementById('event-choices')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-choice-idx]');
    if (!btn || btn.disabled || !activeEvent || !activeState) return;
    const choice = activeEvent.choices[Number(btn.dataset.choiceIdx)];
    if (!choice || choice.canAfford?.(activeState) === false) return;
    audio.playClick?.();
    const summary = choice.apply(activeState);
    setModalOpen(modalEl, false);
    const cb = onResolvedCb;
    activeEvent = null;
    onResolvedCb = null;
    if (cb) cb(summary);
  });
}

export function isEventOpen() {
  return Boolean(modalEl && !modalEl.classList.contains('hidden'));
}

export function refreshEventModal() {
  if (isEventOpen()) renderActiveEvent();
}

export function updateWeeklyTrend(state) {
  if (!state.activePatch) state.activePatch = pickAlgoPatch();
  if (!state.activeTrend || state.activeTrend.weeksLeft <= 1) {
    state.activeTrend = pickWeeklyTrend(state.rankIndex, state.activeTrend?.topicId);
    return true;
  }
  state.activeTrend.weeksLeft -= 1;
  return false;
}

export function maybeTriggerEvent(state, onResolved) {
  const weeksSince = state.week - (state.lastEventWeek || 0);
  if (state.week < 3 || weeksSince < 2) return false;
  if (Math.random() > 0.65 && weeksSince < 3) return false;

  const recent = Array.isArray(state.recentEventIds) ? state.recentEventIds : [];
  const pool = RANDOM_EVENTS.filter((ev) => !recent.includes(ev.id));
  const candidates = pool.length ? pool : RANDOM_EVENTS;

  state.lastEventWeek = state.week;
  activeEvent = candidates[Math.floor(Math.random() * candidates.length)];
  state.recentEventIds = [activeEvent.id, ...recent].slice(0, 5);
  activeState = state;
  onResolvedCb = onResolved;

  renderActiveEvent();
  setModalOpen(modalEl, true);
  return true;
}
