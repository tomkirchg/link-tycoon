import { advanceWeek, drinkCoffee, syncRank } from './state.js';
import { resizeCanvas, renderScene } from './canvas.js';
import { createParticleSystem, spawnBurst, spawnFloatText, spawnSteam, triggerShake, updateParticles } from './particles.js';
import { playClick, playType, playCash, playLevelUp, playVictoryFanfare, toggleMute } from './audio.js';
import { initHud, updateHud, prependFeedPost, showToast } from './hud.js';
import { initComposer, openComposer, openPostReader, closeComposer, closeReader, isModalOpen } from './composerUi.js';
import { initStageModal, openStageModal, confirmStage, isStageModalOpen } from './stageModalUi.js';
import { initNotebook, openNotebook, closeNotebook, isNotebookOpen } from './notebookUi.js';
import { initShopUi, openShop, closeShop, isShopOpen } from './shopUi.js';
import { initEventsUi, updateWeeklyTrend, maybeTriggerEvent, isEventOpen } from './eventsUi.js';
import { initVictoryUi, checkAchievements, openVictoryModal, openTrophiesModal, closeTrophies, isEndgameModalOpen } from './victoryUi.js';
import { loadGame, saveGame, clearSave, startNewGamePlus } from './storage.js';
import { finalizePost, tickViralWave } from './postController.js';
import { startDraft, applyStageSliders, boostDraft, tickDraft } from './postDraft.js';

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const state = loadGame();
const particles = createParticleSystem();
let view = resizeCanvas(canvas);
let elapsed = 0;
let hudSyncTimer = 0;
let lastTime = performance.now();

if (!state.activeTrend) updateWeeklyTrend(state);

function syncProgress(leveledRank) {
  if (leveledRank) {
    triggerShake(particles, 10, 0.3);
    spawnBurst(particles, view.w * 0.5, view.h * 0.45, ['👑', '🚀', '✨', '💶'], 16);
    if (leveledRank.id === 7 && !state.victoryShown) {
      state.victoryShown = true;
      playVictoryFanfare();
      checkAchievements(state, (a) => showToast(`🏆 Succès : ${a.title}`, 'good'));
      openVictoryModal(state);
    } else {
      playLevelUp();
      showToast(`Promotion : ${leveledRank.title} !`, 'good');
    }
  }
  checkAchievements(state, (a) => showToast(`🏆 Succès : ${a.title}`, 'good'));
  saveGame(state);
  updateHud(state);
}

function handleOpenWrite() {
  if (state.activeDraft) {
    return state.activeDraft.waitingForStage ? openStageModal(state) : showToast('Un post est déjà en cours de rédaction !', 'info');
  }
  if (state.energy < 20) return showToast('Plus assez d’énergie ! Prends un café ou passe la semaine.', 'warn');
  playClick();
  openComposer(state);
}

function handleCoffee() {
  const res = drinkCoffee(state);
  if (!res.ok) return showToast(res.reason, 'warn');
  playCash();
  spawnFloatText(particles, view.w * 0.5 + 95, view.h * 0.6, '+35% ⚡', '#16a34a');
  showToast(res.cost > 0 ? `Espresso bu (-${res.cost} €)` : 'Café soluble gratuit !', 'good');
  syncProgress(null);
}

function handleNextWeek() {
  playClick();
  const leveled = advanceWeek(state);
  if (updateWeeklyTrend(state)) showToast(`Nouvelle tendance : ${state.activeTrend.label}`, 'info');
  spawnFloatText(particles, view.w * 0.5, view.h * 0.35, `Semaine ${state.week} !`, '#0f172a');
  syncProgress(leveled);
  maybeTriggerEvent(state, (summary) => { showToast(summary, 'good'); syncProgress(syncRank(state)); });
}

function handleCanvasClick(e) {
  const rect = canvas.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;
  state.typingTimer = 0.4;
  if (state.activeDraft) { if (!boostDraft(state, particles, view, x, y)) playType(); return; }
  const gain = 1 + state.rankIndex * 2;
  state.followers += gain;
  playType();
  spawnBurst(particles, x, y, ['💡', '👍'], 3);
  spawnFloatText(particles, x, y - 10, `+${gain} abonné${gain > 1 ? 's' : ''}`, '#2563eb');
  syncProgress(syncRank(state));
}

function loop(now) {
  const dt = Math.min((now - lastTime) / 1000, 0.05);
  lastTime = now;
  elapsed += dt;
  if (state.typingTimer > 0) state.typingTimer = Math.max(0, state.typingTimer - dt);
  if (state.activeDraft) {
    tickDraft(
      state, particles, view, dt,
      () => { syncProgress(null); openStageModal(state); },
      (finished) => { finalizePost(finished, state, particles, view, (r) => syncProgress(r)); syncProgress(null); }
    );
    hudSyncTimer += dt;
    if (hudSyncTimer >= 0.2) { hudSyncTimer = 0; updateHud(state); }
  }
  tickViralWave(state, particles, view, dt);
  particles.steamTimer += dt;
  if (particles.steamTimer >= 0.45) {
    particles.steamTimer = 0;
    spawnSteam(particles, view.w * 0.5 + 99, view.h * 0.66 - 18);
  }
  updateParticles(particles, dt);
  renderScene(ctx, view, state, particles, elapsed);
  requestAnimationFrame(loop);
}

initComposer((cfg) => { if (startDraft(cfg, state)) { playClick(); syncProgress(null); openStageModal(state); } });
initStageModal((vals) => {
  if (applyStageSliders(state, vals)) { showToast(`✍️ Étape ${state.activeDraft.stageIndex + 1}/3 en cours…`, 'info'); syncProgress(null); }
});
initNotebook();
initEventsUi();
initVictoryUi(() => showToast('Mode Infini activé ! Domine la galaxie CorpoNet 👑', 'good'), () => startNewGamePlus(state));
initShopUi((name, tab) => {
  spawnBurst(particles, view.w * 0.5, view.h * 0.5, tab === 'team' ? ['👥', '✨'] : ['💻', '💶'], 10);
  showToast(tab === 'team' ? `Recruté : ${name} !` : `Acheté : ${name} !`, 'good');
  syncProgress(null);
});
initHud({
  onWrite: handleOpenWrite, onShop: () => openShop(state), onNotebook: () => openNotebook(state),
  onTrophies: () => openTrophiesModal(state), onCoffee: handleCoffee, onNextWeek: handleNextWeek,
  onReset: () => { if (window.confirm('Recommencer depuis le début ?')) { clearSave(); window.location.reload(); } },
  onToggleMute: () => { toggleMute(); updateHud(state); },
});

[...(state.feed || [])].reverse().forEach((post) => prependFeedPost(post, openPostReader));
canvas.addEventListener('click', handleCanvasClick);
window.addEventListener('keydown', (e) => {
  if (isEventOpen()) return;
  if (isStageModalOpen()) { if (e.key === 'Enter') { e.preventDefault(); confirmStage(); } return; }
  if (e.key === 'Escape') { closeComposer(); closeReader(); closeNotebook(); closeShop(); closeTrophies(); return; }
  if (isModalOpen() || isNotebookOpen() || isShopOpen() || isEndgameModalOpen()) return;
  if (e.code === 'Space') { e.preventDefault(); handleOpenWrite(); }
  else if (e.key === 'c' || e.key === 'C') handleCoffee();
  else if (e.key === 'm' || e.key === 'M') { toggleMute(); updateHud(state); }
});
window.addEventListener('resize', () => { view = resizeCanvas(canvas); });
updateHud(state);
if (state.activeDraft?.waitingForStage) openStageModal(state);
requestAnimationFrame(loop);
