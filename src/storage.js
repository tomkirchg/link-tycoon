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
    const draft = parsed.activeDraft && typeof parsed.activeDraft.stageIndex === 'number' ? parsed.activeDraft : null;
    const merged = {
      ...base,
      ...parsed,
      activeDraft: draft,
      viralWave: null,
      typingTimer: 0,
      recentCombos: Array.isArray(parsed.recentCombos) ? parsed.recentCombos : [],
      recentTopics: Array.isArray(parsed.recentTopics) ? parsed.recentTopics : [],
    };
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

export function startNewGamePlus(state) {
  const fresh = createInitialState();
  fresh.prestigeLevel = (state.prestigeLevel || 0) + 1;
  fresh.discoveredCombos = { ...(state.discoveredCombos || {}) };
  fresh.unlockedAchievements = [...(state.unlockedAchievements || [])];
  recalcBonuses(fresh);
  saveGame(fresh);
  window.location.reload();
}
