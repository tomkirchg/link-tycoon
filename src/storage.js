import { createInitialState } from './state.js';
import { recalcBonuses } from './shop.js';

const SAVE_KEY = 'synergy_tycoon_save_v1';

export function saveGame(state) {
  try {
    const payload = { ...state, viralWave: null, typingTimer: 0, feed: (state.feed || []).slice(0, 18) };
    localStorage.setItem(SAVE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore quota/storage errors in restricted contexts
  }
}

export function loadGame() {
  const base = createInitialState();
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return base;
    const parsed = JSON.parse(raw);
    const merged = { ...base, ...parsed, viralWave: null, typingTimer: 0 };
    recalcBonuses(merged);
    return merged;
  } catch {
    return base;
  }
}

export function clearSave() {
  try {
    localStorage.removeItem(SAVE_KEY);
  } catch {
    // Ignore
  }
}
