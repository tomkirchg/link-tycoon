import { createInitialState, syncRank } from './state.js';
import { recalcBonuses } from './shop.js';
import { normalizeDoctrineId } from './data/doctrines.js';

export const SAVE_VERSION = 2;
const SAVE_KEY = 'synergy_tycoon_save_v2', LEGACY_KEY = 'synergy_tycoon_save_v1', BACKUP_KEY = 'synergy_tycoon_save_backup';

let saveTimer = null, pendingState = null, saveLocked = false;

const safeNum = (v, fb, min = -Infinity, max = Infinity) => (Number.isFinite(Number(v)) ? Math.max(min, Math.min(max, Number(v))) : fb);
const safeInt = (v, fb, min = 0, max = 1e7) => Math.floor(safeNum(v, fb, min, max));
const safeStrArr = (v) => (Array.isArray(v) ? v.filter((x) => typeof x === 'string') : []);

function sanitizeFollowUps(rawList, legacySingle) {
  const list = Array.isArray(rawList) ? [...rawList] : [];
  if (legacySingle && typeof legacySingle.key === 'string') list.push(legacySingle);
  return list.filter((f) => f && typeof f.key === 'string').map((f) => ({ key: f.key, weeksLeft: safeInt(f.weeksLeft, 1, 1, 10) })).slice(0, 12);
}

function sanitizeDraft(raw) {
  if (!raw || typeof raw !== 'object' || !raw.config || typeof raw.config !== 'object') return null;
  const stageDuration = safeNum(raw.stageDuration, 0, 0, 30), stageIndex = safeNum(raw.stageIndex, -1, 0, 2);
  if (stageDuration <= 0 || stageIndex < 0) return null;
  return {
    ...raw, formatId: typeof raw.formatId === 'string' ? raw.formatId : 'standard',
    totalStages: safeInt(raw.totalStages, 3, 1, 3), stageIndex: Math.floor(stageIndex),
    stageElapsed: safeNum(raw.stageElapsed, 0, 0, stageDuration), stageDuration, waitingForStage: Boolean(raw.waitingForStage),
    qualityPts: safeNum(raw.qualityPts, 0, 0, 10000), hypePts: safeNum(raw.hypePts, 0, 0, 10000),
    teamContrib: safeNum(raw.teamContrib, 0, 0, 10000), bugsMissed: safeNum(raw.bugsMissed, 0, 0, 100),
    bugsSquashed: safeNum(raw.bugsSquashed, 0, 0, 200), flowCombo: safeNum(raw.flowCombo, 0, 0, 3),
    crunch: Boolean(raw.crunch), targets: [], pulseQ: 0, pulseH: 0,
  };
}

export function migrateSave(raw) {
  if (!raw || typeof raw !== 'object') return createInitialState();
  const out = { ...raw };
  if (safeNum(raw.saveVersion, 1, 0, 99) < 2) {
    out.credibility ??= 70;
    if (!Array.isArray(out.followerHistory)) out.followerHistory = [Math.floor(safeNum(out.followers, 0, 0))];
    if (!Array.isArray(out.rivalDefeated)) out.rivalDefeated = [];
    out.coffeesThisWeek = 0; out.postsThisWeek = 0; out.saveVersion = SAVE_VERSION;
  }
  return out;
}

export function sanitizeState(raw) {
  const base = createInitialState();
  const s = raw && typeof raw === 'object' ? raw : {};
  const money = safeNum(s.money, base.money, -1e9, 1e12);
  const merged = {
    ...base, ...s, saveVersion: SAVE_VERSION,
    followers: safeNum(s.followers, base.followers, 0, 1e12),
    money, inDebt: money < 0, teamOnStrike: money < 0,
    energy: safeNum(s.energy, base.energy, 0, 1000),
    week: safeInt(s.week, 1, 1, 1e7), rankIndex: safeInt(s.rankIndex, 0, 0, 7),
    postsCount: safeInt(s.postsCount, 0, 0, 1e7), bestPostScore: safeNum(s.bestPostScore, 0, 0, 100),
    prestigeLevel: safeInt(s.prestigeLevel, 0, 0, 999), algoStreak: safeInt(s.algoStreak, 0, 0, 5),
    credibility: safeNum(s.credibility, 70, 0, 100),
    coffeesThisWeek: safeInt(s.coffeesThisWeek, 0, 0, 50), postsThisWeek: safeInt(s.postsThisWeek, 0, 0, 500),
    onboardingStep: safeInt(s.onboardingStep, 0, 0, 20), deskClicks: safeInt(s.deskClicks, 0, 0, 1e7),
    deskClicksThisWeek: safeInt(s.deskClicksThisWeek, 0, 0, 1000), contractsCompleted: safeInt(s.contractsCompleted, 0, 0, 1e6),
    crunchPostsCount: safeInt(s.crunchPostsCount, 0, 0, 1e6), shadowbanClearedCount: safeInt(s.shadowbanClearedCount, 0, 0, 1e6),
    maxFlowCombo: safeInt(s.maxFlowCombo, 0, 0, 10), zeroBugPosts: safeInt(s.zeroBugPosts, 0, 0, 1e6),
    doctrine: normalizeDoctrineId(s.doctrine),
    feed: Array.isArray(s.feed) ? s.feed.slice(0, 18) : [],
    ownedUpgrades: safeStrArr(s.ownedUpgrades), hiredTeam: safeStrArr(s.hiredTeam),
    discoveredHooks: safeStrArr(s.discoveredHooks), unlockedAchievements: safeStrArr(s.unlockedAchievements),
    rivalDefeated: safeStrArr(s.rivalDefeated), recentEventIds: safeStrArr(s.recentEventIds).slice(0, 6),
    recentCombos: safeStrArr(s.recentCombos).slice(0, 3), recentTopics: safeStrArr(s.recentTopics).slice(0, 2),
    pendingFollowUps: sanitizeFollowUps(s.pendingFollowUps, s.pendingFollowUp), pendingFollowUp: null,
    followerHistory: (Array.isArray(s.followerHistory) ? s.followerHistory : [0]).slice(-20).map((n) => safeNum(n, 0, 0, 1e12)),
    discoveredCombos: s.discoveredCombos && typeof s.discoveredCombos === 'object' ? s.discoveredCombos : {},
    activeDraft: sanitizeDraft(s.activeDraft), viralWave: null, typingTimer: 0,
  };
  recalcBonuses(merged);
  merged.energy = Math.min(merged.maxEnergy, merged.energy);
  syncRank(merged);
  return merged;
}

export function saveGame(state) {
  if (saveLocked) return;
  try {
    const prev = localStorage.getItem(SAVE_KEY);
    if (prev) localStorage.setItem(BACKUP_KEY, prev);
    const payload = { ...state, saveVersion: SAVE_VERSION, viralWave: null, typingTimer: 0, feed: (state.feed || []).slice(0, 18) };
    localStorage.setItem(SAVE_KEY, JSON.stringify(payload));
  } catch { /* Ignore storage quota errors */ }
}

export function scheduleSave(state, delayMs = 2000) {
  if (saveLocked) return;
  pendingState = state;
  if (saveTimer) return;
  saveTimer = setTimeout(() => {
    saveTimer = null;
    if (!saveLocked && pendingState) { saveGame(pendingState); pendingState = null; }
  }, delayMs);
}

export function flushSave(state = null) {
  if (saveLocked) return;
  if (saveTimer) { clearTimeout(saveTimer); saveTimer = null; }
  const target = state || pendingState;
  pendingState = null;
  if (target) saveGame(target);
}

export function loadGame() {
  for (const key of [SAVE_KEY, LEGACY_KEY, BACKUP_KEY]) {
    try {
      const raw = localStorage.getItem(key);
      if (raw) return sanitizeState(migrateSave(JSON.parse(raw)));
    } catch { /* Fallback to next key */ }
  }
  return sanitizeState(createInitialState());
}

export function clearSave() {
  saveLocked = true;
  if (saveTimer) { clearTimeout(saveTimer); saveTimer = null; }
  pendingState = null;
  try { [SAVE_KEY, LEGACY_KEY, BACKUP_KEY].forEach((k) => localStorage.removeItem(k)); } catch { /* Ignore */ }
}

export function startNewGamePlus(state, doctrine = null) {
  if (saveTimer) { clearTimeout(saveTimer); saveTimer = null; }
  pendingState = null;
  const fresh = createInitialState();
  Object.assign(fresh, {
    prestigeLevel: (state.prestigeLevel || 0) + 1,
    doctrine: normalizeDoctrineId(doctrine || state.doctrine),
    discoveredCombos: { ...(state.discoveredCombos || {}) },
    discoveredHooks: [...(state.discoveredHooks || [])],
    unlockedAchievements: [...(state.unlockedAchievements || [])],
  });
  recalcBonuses(fresh);
  flushSave(fresh);
  saveLocked = true;
  window.location.reload();
}
