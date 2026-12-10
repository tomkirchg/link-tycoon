import { DRAFT_STAGES } from './data/postOptions.js';
import { playClick } from './audio.js';

let modalEl = null;
let onConfirmCb = null;
let currentStage = null;
let values = {};

function renderValues() {
  if (!currentStage) return;
  currentStage.sliders.forEach((s) => {
    const inp = document.getElementById(`stg-${s.id}`);
    const val = document.getElementById(`stg-val-${s.id}`);
    if (inp) inp.value = values[s.id];
    if (val) val.textContent = `${values[s.id]}%`;
  });
}

function handleSlide(changedId, rawVal) {
  const v = Math.max(0, Math.min(100, Number(rawVal)));
  values[changedId] = v;
  if (currentStage?.linked && currentStage.sliders.length === 2) {
    const other = currentStage.sliders.find((s) => s.id !== changedId);
    if (other) values[other.id] = 100 - v;
  }
  renderValues();
}

export function initStageModal(onConfirm) {
  onConfirmCb = onConfirm;
  modalEl = document.getElementById('stage-modal');
  document.getElementById('btn-stage-confirm').addEventListener('click', confirmStage);
}

export function confirmStage() {
  if (!isStageModalOpen()) return;
  playClick();
  const payload = { ...values };
  closeStageModal();
  if (onConfirmCb) onConfirmCb(payload);
}

export function openStageModal(state) {
  const d = state.activeDraft;
  if (!d || !modalEl) return;
  currentStage = DRAFT_STAGES[d.stageIndex] || DRAFT_STAGES[0];
  values = {};
  currentStage.sliders.forEach((s) => {
    values[s.id] = d.config.sliders[s.id] ?? s.defaultVal;
  });

  document.getElementById('stage-badge').textContent = currentStage.step;
  document.getElementById('stage-title').textContent = `${currentStage.icon} ${currentStage.title}`;
  document.getElementById('stage-subtitle').textContent = currentStage.subtitle;
  document.getElementById('stage-live-stats').textContent =
    `💡 Qualité actuelle : ${d.qualityPts}  ·  🔥 Hype actuelle : ${d.hypePts}`;
  document.getElementById('btn-stage-confirm').textContent = currentStage.cta;

  const box = document.getElementById('stage-sliders-box');
  box.innerHTML = currentStage.sliders
    .map(
      (s) => `<label class="slider-row"><span>${s.icon} ${s.label}</span><input type="range" id="stg-${s.id}" min="0" max="100" value="${values[s.id]}" /><strong id="stg-val-${s.id}">${values[s.id]}%</strong></label>`
    )
    .join('');
  currentStage.sliders.forEach((s) => {
    document.getElementById(`stg-${s.id}`).addEventListener('input', (e) => handleSlide(s.id, e.target.value));
  });

  const recipeBtn = document.getElementById('btn-stage-recipe');
  const key = `${d.config.topicId}__${d.config.styleId}`;
  const rec = (state.discoveredCombos || {})[key];
  if (recipeBtn && rec && !currentStage.linked) {
    recipeBtn.classList.remove('hidden');
    recipeBtn.onclick = () => {
      playClick();
      currentStage.sliders.forEach((s) => {
        if (rec.bestSliders[s.id] !== undefined) values[s.id] = rec.bestSliders[s.id];
      });
      renderValues();
    };
  } else if (recipeBtn) {
    recipeBtn.classList.add('hidden');
  }

  modalEl.classList.remove('hidden');
}

export function closeStageModal() {
  if (modalEl) modalEl.classList.add('hidden');
}

export function isStageModalOpen() {
  return Boolean(modalEl && !modalEl.classList.contains('hidden'));
}
