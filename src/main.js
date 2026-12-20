import { advanceWeek, drinkCoffee, syncRank } from './state.js';
import { resizeCanvas, renderScene, getMugAnchor, triggerRankUpFx } from './canvas.js';
import { createParticleSystem, spawnBurst, spawnFloatText, spawnSteam, spawnShockwave, triggerShake, updateParticles } from './particles.js';
import { unlockAudio, playClick, playType, playCoffee, playLevelUp, playVictoryFanfare, playClash, toggleMute, toggleMusic, updateMusicContext } from './audio.js';
import { initHud, updateHud, prependFeedPost, rebuildFeed, showToast } from './hud.js';
import { initComposer, openComposer, refreshComposer } from './composerUi.js';
import { initReader, openPostReader, refreshReader } from './juryRevealUi.js';
import { initStageModal, openStageModal, refreshStageModal } from './stageModalUi.js';
import { initNotebook, openNotebook, refreshNotebook } from './notebookUi.js';
import { initShopUi, openShop, refreshShop } from './shopUi.js';
import { initEventsUi, updateWeeklyTrend, maybeTriggerEvent, refreshEventModal } from './eventsUi.js';
import { initVictoryUi, checkAchievements, openVictoryModal, openTrophiesModal, refreshEndgameModals } from './victoryUi.js';
import { loadGame, scheduleSave, flushSave, clearSave, startNewGamePlus } from './storage.js';
import { finalizePost, tickViralWave, cancelPendingReader } from './postController.js';
import { startDraft, applyStageSliders, boostDraft, tickDraft } from './postDraft.js';
import { maybeSpawnContract, getContractSponsor } from './contracts.js';
import { checkRivalClashTrigger } from './rivals.js';
import { resolveFollowUp, getTrendLabel } from './data/events.js';
import { bindGlobalInputs } from './input.js';
import { initI18n, setLang, onLangChange, t } from './i18n.js';

await initI18n();

const canvas = document.getElementById('gameCanvas'), ctx = canvas.getContext('2d');
const state = loadGame(), particles = createParticleSystem();
let view = resizeCanvas(canvas), elapsed = 0, hudSyncTimer = 0, lastTime = performance.now();
if (!state.activeTrend || !state.activePatch) updateWeeklyTrend(state);

function syncProgress(leveledRank, immediateSave = false) {
  if (leveledRank) {
    triggerShake(particles, 11, 0.32); triggerRankUpFx(leveledRank);
    spawnShockwave(particles, view.w * 0.5, view.h * 0.45, leveledRank.accent);
    spawnBurst(particles, view.w * 0.5, view.h * 0.45, ['👑', '🚀', '✨', '💶'], 18);
    if (leveledRank.id === 7 && !state.victoryShown) {
      state.victoryShown = true; playVictoryFanfare(); openVictoryModal(state);
    } else { playLevelUp(); showToast(t('ui.toasts.promotion', { title: leveledRank.title }), 'good'); }
  }
  checkAchievements(state, (a) => showToast(t('ui.toasts.achievement', { title: a.title }), 'good'));
  updateMusicContext(state.rankIndex, Boolean(state.activeDraft), state.algoStreak || 0);
  if (immediateSave) flushSave(state); else scheduleSave(state);
  updateHud(state);
}

function handleOpenWrite() {
  unlockAudio();
  if (state.activeDraft) return state.activeDraft.waitingForStage ? openStageModal(state) : showToast(t('ui.toasts.draftInProgress'), 'info');
  if (state.energy < 10) return showToast(t('ui.toasts.lowEnergy'), 'warn');
  playClick(); openComposer(state);
}

function handleCoffee() {
  unlockAudio();
  const res = drinkCoffee(state);
  if (!res.ok) return showToast(res.reason, 'warn');
  playCoffee();
  const mug = getMugAnchor(view);
  spawnFloatText(particles, mug.x, mug.y - 16, res.overdose ? t('ui.canvas.coffeeOverdoseFloat') : t('ui.canvas.coffeeNormalFloat'), res.overdose ? '#f59e0b' : '#16a34a');
  showToast(res.overdose ? t('ui.toasts.coffeeOverdose') : (res.cost > 0 ? t('ui.toasts.coffeeBought', { cost: res.cost }) : t('ui.toasts.coffeeFree')), res.overdose ? 'warn' : 'good');
  syncProgress(null);
}

function handleNextWeek() {
  unlockAudio(); playClick();
  const leveled = advanceWeek(state);
  if (state.teamOnStrike) showToast(t('ui.toasts.teamStrike'), 'warn');
  const fu = resolveFollowUp(state);
  if (fu) showToast(fu, 'warn');
  if (updateWeeklyTrend(state)) showToast(t('ui.toasts.newTrend', { label: getTrendLabel(state.activeTrend) }), 'info');
  const contract = maybeSpawnContract(state);
  if (contract) showToast(t('ui.toasts.newContract', { sponsor: getContractSponsor(contract), cash: contract.rewardCash }), 'info');
  const newClash = checkRivalClashTrigger(state);
  if (newClash) { playClash(); showToast(t('ui.toasts.rivalClash', { name: newClash.name }), 'warn'); }
  spawnFloatText(particles, view.w * 0.5, view.h * 0.34, t('ui.canvas.weekFloat', { week: state.week }), '#f8fafc');
  syncProgress(leveled, true);
  maybeTriggerEvent(state, (summary) => { showToast(summary, 'good'); syncProgress(syncRank(state), true); });
}

function handleCanvasClick(e) {
  unlockAudio();
  const rect = canvas.getBoundingClientRect();
  const x = e.clientX - rect.left, y = e.clientY - rect.top;
  state.typingTimer = 0.4;
  if (state.activeDraft) { if (!boostDraft(state, particles, view, x, y)) playType(); return; }
  if ((state.deskClicksThisWeek || 0) >= 5) { playType(); return showToast(t('ui.toasts.ideasExhausted'), 'info'); }
  state.deskClicksThisWeek = (state.deskClicksThisWeek || 0) + 1;
  state.deskClicks = (state.deskClicks || 0) + 1;
  const gain = 1 + Math.min(4, state.rankIndex);
  state.followers += gain; state.energy = Math.min(state.maxEnergy, state.energy + 2);
  playType(); spawnBurst(particles, x, y, ['💡', '👍'], 3);
  spawnFloatText(particles, x, y - 10, t('ui.canvas.clickFloat', { gain }), '#38bdf8');
  syncProgress(syncRank(state));
}

function loop(now) {
  const dt = Math.min((now - lastTime) / 1000, 0.05);
  lastTime = now; elapsed += dt;
  if (state.typingTimer > 0) state.typingTimer = Math.max(0, state.typingTimer - dt);
  if (state.activeDraft) {
    tickDraft(state, particles, view, dt, () => { syncProgress(null); openStageModal(state); }, (finished) => {
      finalizePost(finished, state, particles, view, (r, post) => {
        if (post?.newClash) { playClash(); showToast(t('ui.toasts.rivalClash', { name: post.newClash.name }), 'warn'); }
        syncProgress(r, true);
      }, openPostReader);
    });
    if ((hudSyncTimer += dt) >= 0.2) { hudSyncTimer = 0; updateHud(state); }
  }
  tickViralWave(state, particles, view, dt);
  if ((particles.steamTimer += dt) >= 0.42) { particles.steamTimer = 0; const mug = getMugAnchor(view); spawnSteam(particles, mug.x, mug.y); }
  updateParticles(particles, dt);
  renderScene(ctx, view, state, particles, elapsed, dt);
  requestAnimationFrame(loop);
}

initReader();
initComposer((cfg) => { if (startDraft(cfg, state)) { playClick(); syncProgress(null); openStageModal(state); } });
initStageModal((vals, crunch) => { if (applyStageSliders(state, vals, crunch)) { showToast(t('ui.toasts.stageRunning', { cur: state.activeDraft.stageIndex + 1, total: state.activeDraft.totalStages || 3 }), 'info'); syncProgress(null); } });
initNotebook((topicId, styleId) => openComposer(state, { topicId, styleId }));
initEventsUi();
initVictoryUi(() => showToast(t('ui.toasts.endlessActivated'), 'good'), (doc) => { cancelPendingReader(); startNewGamePlus(state, doc); });
initShopUi((name, tab) => {
  spawnBurst(particles, view.w * 0.5, view.h * 0.5, tab === 'team' ? ['👥', '✨'] : ['💻', '💶'], 12);
  spawnShockwave(particles, view.w * 0.5, view.h * 0.5, '#22c55e');
  showToast(tab === 'team' ? t('ui.toasts.teamHired', { name }) : t('ui.toasts.upgradeBought', { name }), 'good');
  syncProgress(null, true);
});
initHud({
  onWrite: handleOpenWrite, onShop: () => openShop(state), onNotebook: () => openNotebook(state),
  onTrophies: () => openTrophiesModal(state), onCoffee: handleCoffee, onNextWeek: handleNextWeek,
  onResetConfirmed: () => { cancelPendingReader(); clearSave(); window.location.reload(); },
  onSelectLang: async (lang) => { unlockAudio(); playClick(); await setLang(lang); showToast(t('ui.toasts.langSwitched', { lang: lang.toUpperCase() }), 'info'); },
  onToggleMute: () => { unlockAudio(); toggleMute(); updateHud(state); },
  onToggleMusic: () => { unlockAudio(); toggleMusic(); updateMusicContext(state.rankIndex, Boolean(state.activeDraft), state.algoStreak || 0); updateHud(state); },
});
onLangChange(() => {
  updateHud(state); rebuildFeed(state.feed, openPostReader);
  refreshComposer(); refreshStageModal(); refreshReader();
  refreshNotebook(); refreshShop(); refreshEventModal(); refreshEndgameModals();
});
[...(state.feed || [])].reverse().forEach((post) => prependFeedPost(post, openPostReader));
bindGlobalInputs(state, canvas, { onCanvasClick: handleCanvasClick, onWrite: handleOpenWrite, onCoffee: handleCoffee, onResize: () => { view = resizeCanvas(canvas); } });
updateMusicContext(state.rankIndex, Boolean(state.activeDraft), state.algoStreak || 0);
updateHud(state);
if (state.activeDraft?.waitingForStage) openStageModal(state);
requestAnimationFrame(loop);
