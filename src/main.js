import { createInitialState, advanceWeek, drinkCoffee, syncRank } from './state.js';
import { resizeCanvas, renderScene } from './canvas.js';
import {
  createParticleSystem, spawnBurst, spawnFloatText, spawnSteam, triggerShake, updateParticles,
} from './particles.js';
import { playClick, playType, playCash, playLevelUp, toggleMute } from './audio.js';
import { initHud, updateHud, showToast } from './hud.js';
import { initComposer, openComposer, closeComposer, closeReader, isModalOpen } from './composerUi.js';
import { initNotebook, openNotebook, closeNotebook, isNotebookOpen } from './notebookUi.js';
import { initShopUi, openShop, closeShop, isShopOpen } from './shopUi.js';
import { publishPost, tickViralWave } from './postController.js';

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const state = createInitialState();
const particles = createParticleSystem();
let view = resizeCanvas(canvas);
let elapsed = 0;
let lastTime = performance.now();

function handleLevelUp(newRank) {
  if (!newRank) return;
  playLevelUp();
  triggerShake(particles, 10, 0.35);
  spawnBurst(particles, view.w * 0.5, view.h * 0.45, ['👑', '🚀', '✨', '💶'], 24);
  showToast(`Promotion : ${newRank.title} !`, 'good');
}

function handleOpenWrite() {
  if (state.energy < 20) {
    showToast('Plus assez d’énergie ! Prends un café ou passe la semaine.', 'warn');
    return;
  }
  playClick();
  openComposer(state.rankIndex);
}

function handleCoffee() {
  const res = drinkCoffee(state);
  if (!res.ok) return showToast(res.reason, 'warn');
  playCash();
  spawnFloatText(particles, view.w * 0.5 + 95, view.h * 0.6, '+35% ⚡', '#16a34a');
  showToast(res.cost > 0 ? `Espresso bu (-${res.cost} €)` : 'Café soluble gratuit !', 'good');
  updateHud(state);
}

function handleNextWeek() {
  playClick();
  const leveled = advanceWeek(state);
  spawnFloatText(particles, view.w * 0.5, view.h * 0.35, `Semaine ${state.week} !`, '#0f172a');
  handleLevelUp(leveled);
  updateHud(state);
}

function handleCanvasClick(e) {
  const rect = canvas.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;
  state.typingTimer = 0.45;
  const gain = 1 + state.rankIndex * 2;
  state.followers += gain;
  playType();
  spawnBurst(particles, x, y, ['💡', '👍'], 4);
  spawnFloatText(particles, x, y - 10, `+${gain} abonné${gain > 1 ? 's' : ''}`, '#2563eb');
  handleLevelUp(syncRank(state));
  updateHud(state);
}

function loop(now) {
  const dt = Math.min((now - lastTime) / 1000, 0.05);
  lastTime = now;
  elapsed += dt;
  if (state.typingTimer > 0) state.typingTimer = Math.max(0, state.typingTimer - dt);
  tickViralWave(state, particles, view, dt);
  particles.steamTimer += dt;
  if (particles.steamTimer >= 0.4) {
    particles.steamTimer = 0;
    spawnSteam(particles, view.w * 0.5 + 99, view.h * 0.66 - 18);
  }
  updateParticles(particles, dt);
  renderScene(ctx, view, state, particles, elapsed);
  requestAnimationFrame(loop);
}

initComposer((cfg) => {
  if (publishPost(cfg, state, particles, view, handleLevelUp)) updateHud(state);
});
initNotebook();
initShopUi((name, tab) => {
  spawnBurst(particles, view.w * 0.5, view.h * 0.5, tab === 'team' ? ['👥', '✨'] : ['💻', '💶'], 12);
  showToast(tab === 'team' ? `Recruté : ${name} !` : `Acheté : ${name} !`, 'good');
  updateHud(state);
});
initHud({
  onWrite: handleOpenWrite,
  onShop: () => openShop(state),
  onNotebook: () => openNotebook(state),
  onCoffee: handleCoffee,
  onNextWeek: handleNextWeek,
  onToggleMute: () => { toggleMute(); updateHud(state); },
});
canvas.addEventListener('click', handleCanvasClick);
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { closeComposer(); closeReader(); closeNotebook(); closeShop(); return; }
  if (isModalOpen() || isNotebookOpen() || isShopOpen()) return;
  if (e.code === 'Space') { e.preventDefault(); handleOpenWrite(); }
  else if (e.key === 'c' || e.key === 'C') handleCoffee();
  else if (e.key === 'm' || e.key === 'M') { toggleMute(); updateHud(state); }
});
window.addEventListener('resize', () => { view = resizeCanvas(canvas); });
updateHud(state);
requestAnimationFrame(loop);
