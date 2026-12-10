import { TOPICS, HOOKS, STYLES, SLIDERS, SLIDER_BUDGET } from './data/postOptions.js';
import { playClick } from './audio.js';

let modalEl = null;
let readerEl = null;
let onPublishCb = null;
let currentSliders = { emotion: 50, buzzwords: 50, cringe: 50, emojis: 50 };

function getBudgetUsed() {
  return Object.values(currentSliders).reduce((a, b) => a + b, 0);
}

function updateBudgetDisplay() {
  const used = getBudgetUsed();
  const el = document.getElementById('slider-budget');
  if (el) el.textContent = `Points répartis : ${used} / ${SLIDER_BUDGET}`;
  SLIDERS.forEach((sl) => {
    const inp = document.getElementById(`sl-${sl.id}`);
    const val = document.getElementById(`val-${sl.id}`);
    if (inp) inp.value = currentSliders[sl.id];
    if (val) val.textContent = `${currentSliders[sl.id]}%`;
  });
}

function adjustSlider(id, newVal) {
  const clamped = Math.max(0, Math.min(100, Number(newVal)));
  const otherTotal = getBudgetUsed() - currentSliders[id];
  const maxAllowed = Math.min(100, SLIDER_BUDGET - otherTotal);
  currentSliders[id] = Math.min(clamped, maxAllowed);
  updateBudgetDisplay();
}

function randomizeConfig(rankIndex) {
  playClick();
  const availTopics = TOPICS.filter((t) => t.minRank <= rankIndex);
  document.getElementById('sel-topic').value = availTopics[Math.floor(Math.random() * availTopics.length)].id;
  document.getElementById('sel-hook').value = HOOKS[Math.floor(Math.random() * HOOKS.length)].id;
  document.getElementById('sel-style').value = STYLES[Math.floor(Math.random() * STYLES.length)].id;
  const r = SLIDERS.map(() => Math.random() + 0.1);
  const sum = r.reduce((a, b) => a + b, 0);
  let rem = SLIDER_BUDGET;
  SLIDERS.forEach((sl, i) => {
    const v = i === SLIDERS.length - 1 ? Math.min(100, rem) : Math.min(100, Math.round((r[i] / sum) * SLIDER_BUDGET));
    currentSliders[sl.id] = Math.max(0, v);
    rem -= currentSliders[sl.id];
  });
  updateBudgetDisplay();
}

export function initComposer(onPublish) {
  onPublishCb = onPublish;
  modalEl = document.getElementById('composer-modal');
  readerEl = document.getElementById('reader-modal');

  document.getElementById('sel-hook').innerHTML = HOOKS.map(
    (h) => `<option value="${h.id}">${h.label}</option>`
  ).join('');
  document.getElementById('sel-style').innerHTML = STYLES.map(
    (s) => `<option value="${s.id}">${s.icon} ${s.label}</option>`
  ).join('');

  const sliderBox = document.getElementById('sliders-box');
  sliderBox.innerHTML = SLIDERS.map(
    (s) => `<label class="slider-row">
      <span>${s.icon} ${s.label}</span>
      <input type="range" id="sl-${s.id}" min="0" max="100" value="${currentSliders[s.id]}" />
      <strong id="val-${s.id}">${currentSliders[s.id]}%</strong>
    </label>`
  ).join('');

  SLIDERS.forEach((s) => {
    document.getElementById(`sl-${s.id}`).addEventListener('input', (e) => adjustSlider(s.id, e.target.value));
  });

  document.getElementById('btn-close-composer').addEventListener('click', closeComposer);
  document.getElementById('btn-close-reader').addEventListener('click', closeReader);
  document.getElementById('btn-publish-post').addEventListener('click', () => {
    const cfg = {
      topicId: document.getElementById('sel-topic').value,
      hookId: document.getElementById('sel-hook').value,
      styleId: document.getElementById('sel-style').value,
      sliders: { ...currentSliders },
    };
    closeComposer();
    if (onPublishCb) onPublishCb(cfg);
  });
}

export function openComposer(rankIndex, activeTrend = null) {
  const topicSel = document.getElementById('sel-topic');
  const prev = topicSel.value;
  topicSel.innerHTML = TOPICS.map((t) => {
    const locked = t.minRank > rankIndex;
    const isTrend = activeTrend && activeTrend.topicId === t.id;
    return `<option value="${t.id}" ${locked ? 'disabled' : ''}>${t.icon} ${t.label}${isTrend ? ' 📈' : ''}${locked ? ` (Rang ${t.minRank + 1})` : ''}</option>`;
  }).join('');
  if (prev && !topicSel.querySelector(`option[value="${prev}"]`)?.disabled) topicSel.value = prev;

  const hintEl = document.getElementById('composer-trend-hint');
  if (hintEl && activeTrend) {
    hintEl.textContent = `📈 Tendance CorpoNet : ${activeTrend.label} (+45% portée, +9 score)`;
  }

  const rndBtn = document.getElementById('btn-random-post');
  rndBtn.onclick = () => randomizeConfig(rankIndex);
  updateBudgetDisplay();
  modalEl.classList.remove('hidden');
}

export function closeComposer() {
  if (modalEl) modalEl.classList.add('hidden');
}

export function isModalOpen() {
  return (modalEl && !modalEl.classList.contains('hidden')) || (readerEl && !readerEl.classList.contains('hidden'));
}

export function openPostReader(post) {
  document.getElementById('reader-author').textContent = post.author;
  document.getElementById('reader-role').textContent = `${post.role} · ${post.styleLabel}`;
  const ev = post.eval;
  document.getElementById('reader-score-banner').innerHTML = ev
    ? `<span>${ev.viralLabel} · ${ev.comboLabel} · ${ev.sliderHint}${ev.hookMatch ? ' · Hook ⚡' : ''}${ev.trendMatch ? ' · Tendance 📈' : ''}</span><span class="score-pill">${ev.score}/100</span>`
    : '';
  document.getElementById('reader-body').textContent = post.text;
  document.getElementById('reader-tags').textContent = post.hashtags.join(' ');
  document.getElementById('reader-stats').textContent =
    `👍 ${post.likes} réactions · 👥 +${post.followersGain} abonnés · 💶 +${post.moneyGain} €`;
  document.getElementById('reader-reviews').innerHTML = (ev?.reviews || [])
    .map(
      (r) => `<div class="review-card"><div class="review-top"><span>${r.name}</span><span class="review-score">${r.score10}/10</span></div><div class="muted">${r.quote}</div></div>`
    )
    .join('');
  document.getElementById('reader-comments').innerHTML = post.comments
    .map(
      (c) => `<div class="npc-comment"><strong>${c.author}</strong> <span class="muted">· ${c.role}</span><p>${c.text}</p></div>`
    )
    .join('');
  readerEl.classList.remove('hidden');
}

export function closeReader() {
  if (readerEl) readerEl.classList.add('hidden');
}
