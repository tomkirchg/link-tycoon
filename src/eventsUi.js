import { RANDOM_EVENTS, pickWeeklyTrend } from './data/events.js';
import { playClick } from './audio.js';

let modalEl = null;

export function initEventsUi() {
  modalEl = document.getElementById('event-modal');
}

export function isEventOpen() {
  return Boolean(modalEl && !modalEl.classList.contains('hidden'));
}

export function updateWeeklyTrend(state) {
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

  state.lastEventWeek = state.week;
  const ev = RANDOM_EVENTS[Math.floor(Math.random() * RANDOM_EVENTS.length)];
  document.getElementById('event-title').textContent = ev.title;
  document.getElementById('event-text').textContent = ev.text;

  const box = document.getElementById('event-choices');
  box.innerHTML = '';
  ev.choices.forEach((choice) => {
    const btn = document.createElement('button');
    btn.className = 'btn-secondary event-choice-btn';
    btn.textContent = choice.label;
    btn.addEventListener('click', () => {
      playClick();
      const summary = choice.apply(state);
      modalEl.classList.add('hidden');
      if (onResolved) onResolved(summary);
    });
    box.appendChild(btn);
  });

  modalEl.classList.remove('hidden');
  return true;
}
