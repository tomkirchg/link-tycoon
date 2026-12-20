import { DRAFT_STAGES, getStageStepNames } from './data/postOptions.js';
import { toggleDraftCrunch } from './postDraft.js';
import * as audio from './audio.js';
import { setModalOpen } from './uiJuice.js';
import { t } from './i18n.js';

let modalEl = null, onConfirmCb = null, currentStage = null, stateRef = null;
let values = {}, crunchEnabled = false;

function renderStepper(stageIndex, isSingle) {
  const el = document.getElementById('stage-stepper');
  if (!el) return;
  if (isSingle) { el.innerHTML = `<div class="step-node active"><span class="step-dot">⚡</span><span>${t('ui.stage.hotTakeStepper')}</span></div>`; return; }
  el.innerHTML = getStageStepNames().map((name, i) => {
    const cls = i < stageIndex ? 'done' : i === stageIndex ? 'active' : '';
    const line = i < 2 ? `<div class="step-line ${i < stageIndex ? 'done' : ''}"></div>` : '';
    return `<div class="step-node ${cls}"><span class="step-dot">${i < stageIndex ? '✓' : i + 1}</span><span>${name}</span></div>${line}`;
  }).join('');
}

function hintTagFor(rec, sliderId) {
  const h = Array.isArray(rec?.sliderHints) ? rec.sliderHints.find((x) => x.id === sliderId) : null;
  if (!h?.status) return '';
  if (h.status === 'ideal') return `<span class="slider-hint-tag hint-ideal">${t('ui.stage.hintIdeal')}</span>`;
  if (h.status === 'low') return `<span class="slider-hint-tag hint-low">${t('ui.stage.hintLow')}</span>`;
  return `<span class="slider-hint-tag hint-high">${t('ui.stage.hintHigh')}</span>`;
}

function renderValues() {
  if (!currentStage) return;
  if (currentStage.linked && currentStage.sliders.length === 2) {
    const [a, b] = currentStage.sliders;
    const leftVal = values[a.id], rightVal = 100 - leftVal;
    values[b.id] = rightVal;
    const inp = document.getElementById('stg-tug');
    if (inp) { inp.value = leftVal; inp.style.setProperty('--pct', `${leftVal}%`); }
    const lEl = document.getElementById('tug-left-val'), rEl = document.getElementById('tug-right-val');
    if (lEl) lEl.textContent = `${a.icon} ${a.label} ${leftVal}%`;
    if (rEl) rEl.textContent = `${rightVal}% ${b.label} ${b.icon}`;
    return;
  }
  currentStage.sliders.forEach((s) => {
    const inp = document.getElementById(`stg-${s.id}`), val = document.getElementById(`stg-val-${s.id}`);
    if (inp) { inp.value = values[s.id]; inp.style.setProperty('--pct', `${values[s.id]}%`); }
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
  audio.playSliderTick?.(v);
  renderValues();
}

export function initStageModal(onConfirm) {
  onConfirmCb = onConfirm;
  modalEl = document.getElementById('stage-modal');
  document.getElementById('btn-stage-confirm').addEventListener('click', confirmStage);
}

export function confirmStage() {
  if (!isStageModalOpen()) return;
  audio.playClick?.();
  if (crunchEnabled && stateRef?.activeDraft && !stateRef.activeDraft.crunch) toggleDraftCrunch(stateRef);
  const payload = { ...values };
  const crunch = crunchEnabled;
  closeStageModal();
  if (onConfirmCb) onConfirmCb(payload, crunch);
}

export function openStageModal(state) {
  const d = state.activeDraft;
  if (!d || !modalEl) return;
  stateRef = state;
  currentStage = DRAFT_STAGES[d.stageIndex] || DRAFT_STAGES[0];
  values = {};
  crunchEnabled = Boolean(d.crunch);
  currentStage.sliders.forEach((s) => { values[s.id] = d.config.sliders[s.id] ?? s.defaultVal; });

  const isSingle = d.totalStages === 1 || d.formatId === 'hottake';
  renderStepper(d.stageIndex, isSingle);
  document.getElementById('stage-badge').textContent = isSingle ? t('ui.stage.expressBadge') : currentStage.step;
  document.getElementById('stage-title').textContent = `${currentStage.icon} ${currentStage.title}`;
  document.getElementById('stage-subtitle').textContent = currentStage.subtitle;
  document.getElementById('stage-live-stats').textContent = t('ui.stage.liveStats', { q: d.qualityPts, h: d.hypePts });
  document.getElementById('btn-stage-confirm').textContent = isSingle ? t('ui.stage.publishHotTake') : currentStage.cta;

  const rec = (state.discoveredCombos || {})[`${d.config.topicId}__${d.config.styleId}`];
  const box = document.getElementById('stage-sliders-box');

  if (currentStage.linked && currentStage.sliders.length === 2) {
    const [a] = currentStage.sliders;
    box.innerHTML = `<div><div class="tug-labels num"><span id="tug-left-val" class="tug-left"></span><span id="tug-right-val" class="tug-right"></span></div><div class="slider-track-wrap"><span class="tug-center-notch" aria-hidden="true"></span><input class="studio-range tug-range" type="range" id="stg-tug" min="0" max="100" value="${values[a.id]}" /></div></div>`;
    document.getElementById('stg-tug').addEventListener('input', (e) => handleSlide(a.id, e.target.value));
  } else {
    box.innerHTML = currentStage.sliders.map((s) => {
      const pinV = rec?.bestSliders?.[s.id];
      const pin = pinV !== undefined ? `<span class="slider-pin" style="left:${pinV}%" title="${t('ui.stage.bestMixTitle', { val: pinV })}"></span>` : '';
      return `<label class="slider-row"><span class="slider-label-col"><span>${s.icon} ${s.label}</span>${hintTagFor(rec, s.id)}</span><div class="slider-track-wrap">${pin}<input class="studio-range" type="range" id="stg-${s.id}" min="0" max="100" value="${values[s.id]}" /></div><strong id="stg-val-${s.id}" class="num">${values[s.id]}%</strong></label>`;
    }).join('');
    currentStage.sliders.forEach((s) => document.getElementById(`stg-${s.id}`).addEventListener('input', (e) => handleSlide(s.id, e.target.value)));
  }
  renderValues();

  const crunchWrap = document.getElementById('stage-crunch-wrap');
  if (crunchWrap) {
    const showCrunch = Boolean(currentStage.linked) && !isSingle;
    crunchWrap.classList.toggle('hidden', !showCrunch);
    crunchWrap.classList.toggle('crunch-active', showCrunch && crunchEnabled);
    if (showCrunch) {
      const can = state.energy >= 12 || d.crunch;
      const stTxt = crunchEnabled ? t('ui.stage.crunchActive') : can ? t('ui.stage.crunchAvail') : t('ui.stage.crunchLowEnergy');
      crunchWrap.innerHTML = `<label class="crunch-label"><input type="checkbox" id="chk-crunch" ${crunchEnabled ? 'checked' : ''} ${can ? '' : 'disabled'} /><span>${t('ui.stage.crunchLabel')}</span></label><span id="crunch-status" class="muted">${stTxt}</span>`;
      document.getElementById('chk-crunch')?.addEventListener('change', (e) => {
        crunchEnabled = e.target.checked;
        crunchWrap.classList.toggle('crunch-active', crunchEnabled);
        const st = document.getElementById('crunch-status');
        if (st) st.textContent = crunchEnabled ? t('ui.stage.crunchActive') : t('ui.stage.crunchAvail');
        audio.playClick?.();
      });
    }
  }

  const recipeBtn = document.getElementById('btn-stage-recipe');
  if (recipeBtn && rec && !currentStage.linked) {
    recipeBtn.classList.remove('hidden');
    recipeBtn.onclick = () => {
      audio.playClick?.();
      currentStage.sliders.forEach((s) => { if (rec.bestSliders[s.id] !== undefined) values[s.id] = rec.bestSliders[s.id]; });
      renderValues();
    };
  } else if (recipeBtn) recipeBtn.classList.add('hidden');
  setModalOpen(modalEl, true);
}

export function refreshStageModal() { if (isStageModalOpen() && stateRef) openStageModal(stateRef); }
export function closeStageModal() { setModalOpen(modalEl, false); }
export function isStageModalOpen() { return Boolean(modalEl && !modalEl.classList.contains('hidden')); }
