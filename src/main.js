import { createInitialState, advanceWeek, drinkCoffee, syncRank, getCurrentRank } from './state.js';
import { resizeCanvas, renderScene } from './canvas.js';
import {
  createParticleSystem,
  spawnBurst,
  spawnFloatText,
  spawnSteam,
  triggerShake,
  updateParticles,
} from './particles.js';
import { playClick, playType, playViral, playCash, playLevelUp, toggleMute } from './audio.js';
import { initHud, updateHud, prependFeedPost, showToast } from './hud.js';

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
  spawnBurst(particles, view.w * 0.5, view.h * 0.45, ['👑', '🚀', '✨', '💶'], 22);
  showToast(`Promotion : ${newRank.title} !`, 'good');
}

function handleQuickPost() {
  if (state.energy < 20) {
    showToast('Plus assez d’énergie ! Prends un café ou passe la semaine.', 'warn');
    return;
  }
  state.energy -= 20;
  state.typingTimer = 1.2;
  state.postsCount += 1;
  const gain = 12 + Math.floor(Math.random() * 18);
  const cash = 5 + Math.floor(gain * 0.5);
  state.followers += gain;
  state.money += cash;

  playViral();
  triggerShake(particles, 4, 0.12);
  spawnBurst(particles, view.w * 0.5, view.h * 0.52, ['👍', '🔥', '👏', '💡'], 12);
  spawnFloatText(particles, view.w * 0.5, view.h * 0.46, `+${gain} abonnés  +${cash} €`, '#1d4ed8');

  const rank = getCurrentRank(state);
  prependFeedPost(
    state.playerName,
    rank.title,
    `Brouillon rapide #${state.postsCount} : "J'ai raté mon bus ce matin. Voici ce que ça m'a appris sur le leadership B2B. 👇"`,
    `👍 ${gain * 2} · 💬 ${Math.max(1, Math.floor(gain / 4))} · +${gain} abonnés`
  );
  handleLevelUp(syncRank(state));
  updateHud(state);
}

function handleCoffee() {
  const res = drinkCoffee(state);
  if (!res.ok) {
    showToast(res.reason, 'warn');
    return;
  }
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
  state.followers += 1;
  playType();
  spawnBurst(particles, x, y, ['💡', '👍'], 4);
  spawnFloatText(particles, x, y - 10, '+1 abonné', '#2563eb');
  handleLevelUp(syncRank(state));
  updateHud(state);
}

function handleKeyDown(e) {
  if (e.code === 'Space') {
    e.preventDefault();
    handleQuickPost();
  } else if (e.key === 'c' || e.key === 'C') {
    handleCoffee();
  } else if (e.key === 'm' || e.key === 'M') {
    toggleMute();
    updateHud(state);
  }
}

function loop(now) {
  const dt = Math.min((now - lastTime) / 1000, 0.05);
  lastTime = now;
  elapsed += dt;

  if (state.typingTimer > 0) state.typingTimer = Math.max(0, state.typingTimer - dt);
  particles.steamTimer += dt;
  if (particles.steamTimer >= 0.4) {
    particles.steamTimer = 0;
    spawnSteam(particles, view.w * 0.5 + 99, view.h * 0.66 - 18);
  }

  updateParticles(particles, dt);
  renderScene(ctx, view, state, particles, elapsed);
  requestAnimationFrame(loop);
}

initHud({
  onWrite: handleQuickPost,
  onCoffee: handleCoffee,
  onNextWeek: handleNextWeek,
  onToggleMute: () => {
    toggleMute();
    updateHud(state);
  },
});

canvas.addEventListener('click', handleCanvasClick);
window.addEventListener('keydown', handleKeyDown);
window.addEventListener('resize', () => { view = resizeCanvas(canvas); });

updateHud(state);
requestAnimationFrame(loop);
