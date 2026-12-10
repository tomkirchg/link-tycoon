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
import { generatePost } from './postGenerator.js';
import { initComposer, openComposer, openPostReader, closeComposer, closeReader, isModalOpen } from './composerUi.js';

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

function handleOpenWrite() {
  if (state.energy < 20) {
    showToast('Plus assez d’énergie ! Prends un café ou passe la semaine.', 'warn');
    return;
  }
  playClick();
  openComposer(state.rankIndex);
}

function handlePublishPost(config) {
  if (state.energy < 20) return;
  state.energy -= 20;
  state.typingTimer = 1.4;
  state.postsCount += 1;

  const rank = getCurrentRank(state);
  const post = generatePost(config, state.playerName, rank.title, state.postsCount);
  const gain = 18 + Math.floor(Math.random() * 28) + state.rankIndex * 25;
  const cash = 8 + Math.floor(gain * 0.55);
  post.likes = gain * 2 + Math.floor(Math.random() * 20);
  post.followersGain = gain;
  post.moneyGain = cash;

  state.followers += gain;
  state.money += cash;
  state.feed.unshift(post);

  playViral();
  triggerShake(particles, 5, 0.14);
  spawnBurst(particles, view.w * 0.5, view.h * 0.52, ['👍', '🔥', '👏', '💡'], 14);
  spawnFloatText(particles, view.w * 0.5, view.h * 0.46, `+${gain} abonnés  +${cash} €`, '#1d4ed8');

  prependFeedPost(post, openPostReader);
  openPostReader(post);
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
  if (e.key === 'Escape') {
    closeComposer();
    closeReader();
    return;
  }
  if (isModalOpen()) return;
  if (e.code === 'Space') {
    e.preventDefault();
    handleOpenWrite();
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

initComposer(handlePublishPost);
initHud({
  onWrite: handleOpenWrite,
  onCoffee: handleCoffee,
  onNextWeek: handleNextWeek,
  onToggleMute: () => { toggleMute(); updateHud(state); },
});
canvas.addEventListener('click', handleCanvasClick);
window.addEventListener('keydown', handleKeyDown);
window.addEventListener('resize', () => { view = resizeCanvas(canvas); });
updateHud(state);
requestAnimationFrame(loop);
