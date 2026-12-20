import { TOPICS, HOOKS, STYLES, POST_FORMATS } from './data/postOptions.js';
import { getTrendLabel, getAlgoPatch } from './data/events.js';
import { localizeRival } from './rivals.js';
import { getContractSponsor, getContractRequirement } from './contracts.js';
import * as audio from './audio.js';
import { bindBackdropClose, setModalOpen } from './uiJuice.js';
import { openPostReader, closeReader, isReaderOpen } from './juryRevealUi.js';
import { t } from './i18n.js';

export { openPostReader, closeReader };

let modalEl = null, onPublishCb = null, stateRef = null;
const sel = { formatId: 'standard', topicId: TOPICS[0].id, styleId: STYLES[0].id, hookId: HOOKS[0].id };

function topicBestDot(topicId, discovered) {
  let best = '';
  for (const s of STYLES) {
    const c = discovered[`${topicId}__${s.id}`]?.comboCode;
    if (c === 'great') return 'great';
    if (c && (!best || c === 'ok')) best = c;
  }
  return best;
}

function isHookKnown(hookId, styleId) {
  const dh = stateRef?.discoveredHooks;
  if (!dh) return false;
  if (Array.isArray(dh)) return dh.includes(hookId) || dh.includes(`${hookId}__${styleId}`);
  const val = dh[hookId];
  return val === true || val === styleId || Boolean(dh[`${hookId}__${styleId}`]);
}

function buildGrids() {
  const disc = stateRef.discoveredCombos || {}, trendId = stateRef.activeTrend?.topicId;
  document.getElementById('composer-formats').innerHTML = POST_FORMATS.map((f) => {
    const locked = stateRef.rankIndex < f.minRank, disabled = locked || stateRef.energy < f.energyCost;
    const meta = locked ? t('ui.common.rankLocked', { rank: f.minRank + 1 }) : t('ui.composer.formatMeta', { cost: f.energyCost, mult: f.followersMult });
    return `<button type="button" class="format-card" data-format="${f.id}" title="${f.desc}" ${disabled ? 'disabled' : ''}><strong>${f.icon} ${f.label}</strong><span class="format-meta">${meta}</span></button>`;
  }).join('');
  document.getElementById('composer-topics').innerHTML = TOPICS.map((tp) => {
    const locked = tp.minRank > stateRef.rankIndex, dot = topicBestDot(tp.id, disc), isTrend = trendId === tp.id;
    return `<button type="button" class="topic-chip ${isTrend ? 'is-trend' : ''}" data-topic="${tp.id}" ${locked ? 'disabled' : ''}>${dot ? `<span class="disc-dot ${dot}"></span>` : ''}${tp.icon} ${tp.label}${isTrend ? ' 🔥' : ''}${locked ? ` ${t('ui.common.rankLockedShort', { rank: tp.minRank + 1 })}` : ''}</button>`;
  }).join('');
  document.getElementById('composer-styles').innerHTML = STYLES.map((s) =>
    `<button type="button" class="style-card" data-style="${s.id}"><span>${s.icon} ${s.label}</span><span class="disc-dot hidden" data-style-dot="${s.id}"></span></button>`
  ).join('');
  document.getElementById('composer-hooks').innerHTML = HOOKS.map((h) =>
    `<button type="button" class="hook-chip" data-hook="${h.id}">${h.label}<span class="hook-spark" data-hook-spark="${h.id}"></span></button>`
  ).join('');
}

function syncSelection() {
  if (!stateRef) return;
  const disc = stateRef.discoveredCombos || {}, trendId = stateRef.activeTrend?.topicId;
  const validFmt = POST_FORMATS.find((f) => f.id === sel.formatId && stateRef.rankIndex >= f.minRank && stateRef.energy >= f.energyCost);
  if (!validFmt) sel.formatId = (POST_FORMATS.find((f) => stateRef.rankIndex >= f.minRank && stateRef.energy >= f.energyCost) || POST_FORMATS[0]).id;

  modalEl.querySelectorAll('[data-format]').forEach((b) => b.classList.toggle('selected', b.dataset.format === sel.formatId));
  modalEl.querySelectorAll('[data-topic]').forEach((b) => b.classList.toggle('selected', b.dataset.topic === sel.topicId));
  modalEl.querySelectorAll('[data-style]').forEach((b) => {
    b.classList.toggle('selected', b.dataset.style === sel.styleId);
    const dot = b.querySelector('[data-style-dot]'), rec = disc[`${sel.topicId}__${b.dataset.style}`];
    if (dot) dot.className = rec ? `disc-dot ${rec.comboCode}` : 'disc-dot hidden';
  });
  modalEl.querySelectorAll('[data-hook]').forEach((b) => {
    b.classList.toggle('selected', b.dataset.hook === sel.hookId);
    const sp = b.querySelector('[data-hook-spark]');
    if (sp) sp.textContent = isHookKnown(b.dataset.hook, sel.styleId) ? ' ✨' : '';
  });

  const ctxBar = document.getElementById('composer-context-bar'), c = stateRef.activeContract, cl = localizeRival(stateRef.activeClash), p = getAlgoPatch(stateRef.activePatch), mod = stateRef.nextPostMod;
  const cSliderOnly = Boolean(c && c.maxCringe && !c.reqStyle && !c.reqTopic);
  const cOk = c ? (!c.reqStyle || c.reqStyle === sel.styleId) && (!c.reqTopic || c.reqTopic === sel.topicId) : false;
  const cBadge = cSliderOnly ? t('ui.composer.contractEgoHint', { max: c.maxCringe }) : (cOk ? t('ui.composer.contractOk') : t('ui.composer.contractOff'));
  const clOk = !cl || (cl.id !== 'chloe_latte' || sel.styleId !== 'listicle') && (cl.id !== 'kevin_scale' || sel.styleId !== 'ai_gen') && (cl.id !== 'vicomte_dubai' || sel.formatId === 'thread');
  const modLbl = mod ? (mod.modKey ? t(mod.modKey) : mod.label) : '';
  const ctxParts = [
    cl && `<span class="status-chip ${clOk ? 'chip-good' : 'chip-warn'}">${t('ui.composer.clashChip', { name: cl.name, twist: cl.twistLabel || t('ui.feed.clashScoreFallback', { score: cl.targetScore }), status: clOk ? '✅' : '⚠️' })}</span>`,
    c && `<span class="status-chip ${cSliderOnly ? 'chip-new' : cOk ? 'chip-good' : 'chip-warn'}">🤝 ${getContractSponsor(c)} (${getContractRequirement(c)}) · ${cBadge}</span>`,
    mod && `<span class="status-chip chip-new">${t('ui.composer.modChip', { label: modLbl })}</span>`,
    p && `<span class="status-chip chip-patch">📡 ${p.name || p.label} <span class="patch-buff">▲ ${p.buffText}</span> <span class="patch-nerf">▼ ${p.nerfText}</span></span>`,
  ].filter(Boolean);
  if (ctxBar) { ctxBar.classList.toggle('hidden', !ctxParts.length); ctxBar.innerHTML = ctxParts.join(''); }

  const key = `${sel.topicId}__${sel.styleId}`, rec = disc[key], recent = (stateRef.recentCombos || []).includes(key);
  const hook = HOOKS.find((h) => h.id === sel.hookId) || HOOKS[0], style = STYLES.find((s) => s.id === sel.styleId) || STYLES[0];
  const fmt = POST_FORMATS.find((f) => f.id === sel.formatId) || POST_FORMATS[1];
  const recLabel = rec?.comboCode ? t(`world.combo.${rec.comboCode}`) : rec?.comboLabel;
  const chips = [
    !rec ? `<span class="status-chip chip-new">${t('ui.composer.comboFresh')}</span>` : `<span class="status-chip ${rec.comboCode === 'great' ? 'chip-good' : rec.comboCode === 'bad' ? 'chip-warn' : 'chip-new'}">${t('ui.composer.comboKnown', { label: recLabel, best: rec.bestScore })}</span>`,
    trendId === sel.topicId && `<span class="status-chip chip-trend">${t('ui.composer.trendChip')}</span>`,
    recent && !fmt.fatigueImmune && `<span class="status-chip chip-warn">${t('ui.composer.fatigueChip')}</span>`,
  ].filter(Boolean);

  document.getElementById('composer-preview').innerHTML = `<div class="preview-quote">${t('ui.composer.quoteWrap', { text: hook.text })}</div><div class="preview-meta">${fmt.icon} ${fmt.label} · ${fmt.desc} · ${style.icon} ${style.label}</div><div class="preview-chips">${chips.join('')}</div>`;
  const hasFresh = TOPICS.some((tp) => tp.minRank <= stateRef.rankIndex && STYLES.some((s) => !disc[`${tp.id}__${s.id}`]));
  const randBtn = document.getElementById('btn-random-post'), pubBtn = document.getElementById('btn-publish-post');
  if (randBtn) randBtn.textContent = hasFresh ? t('ui.composer.btnRandomFresh') : t('ui.composer.btnRandomOther');
  pubBtn.innerHTML = `${t('ui.composer.btnLaunch', { label: fmt.label })} <span class="cta-cost">-${fmt.energyCost}⚡</span>`;
  pubBtn.disabled = stateRef.energy < fmt.energyCost;
}

function pickUndiscoveredCombo() {
  audio.playClick?.();
  const avail = TOPICS.filter((tp) => tp.minRank <= stateRef.rankIndex);
  const disc = stateRef.discoveredCombos || {}, recent = new Set(stateRef.recentCombos || []);
  const all = avail.flatMap((tp) => STYLES.map((s) => ({ t: tp.id, s: s.id })));
  const fresh = all.filter((p) => !disc[`${p.t}__${p.s}`]);
  const pool = fresh.length ? fresh : all.filter((p) => !recent.has(`${p.t}__${p.s}`));
  const pick = pool[Math.floor(Math.random() * pool.length)] || all[0];
  sel.topicId = pick.t; sel.styleId = pick.s;
  syncSelection();
}

export function initComposer(onPublish) {
  onPublishCb = onPublish; modalEl = document.getElementById('composer-modal');
  document.getElementById('btn-close-composer').addEventListener('click', closeComposer);
  bindBackdropClose(modalEl, closeComposer);
  modalEl.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    if (b.dataset.format) { sel.formatId = b.dataset.format; audio.playClick?.(); syncSelection(); }
    else if (b.dataset.topic) { sel.topicId = b.dataset.topic; audio.playClick?.(); syncSelection(); }
    else if (b.dataset.style) { sel.styleId = b.dataset.style; audio.playClick?.(); syncSelection(); }
    else if (b.dataset.hook) { sel.hookId = b.dataset.hook; audio.playClick?.(); syncSelection(); }
  });
  document.getElementById('btn-shuffle-hook').addEventListener('click', () => { audio.playClick?.(); sel.hookId = HOOKS[Math.floor(Math.random() * HOOKS.length)].id; syncSelection(); });
  document.getElementById('btn-random-post').addEventListener('click', pickUndiscoveredCombo);
  document.getElementById('btn-publish-post').addEventListener('click', () => {
    const cfg = { topicId: sel.topicId, hookId: sel.hookId, styleId: sel.styleId, formatId: sel.formatId };
    closeComposer();
    if (onPublishCb) onPublishCb(cfg);
  });
}

export function openComposer(state, prefill = null) {
  stateRef = state;
  if (prefill?.topicId) sel.topicId = prefill.topicId;
  if (prefill?.styleId) sel.styleId = prefill.styleId;
  if (prefill?.formatId) sel.formatId = prefill.formatId;
  const topicObj = TOPICS.find((tp) => tp.id === sel.topicId);
  if (!topicObj || topicObj.minRank > state.rankIndex) sel.topicId = TOPICS[0].id;
  const hintEl = document.getElementById('composer-trend-hint');
  if (hintEl && state.activeTrend) hintEl.textContent = t('ui.composer.trendHint', { label: getTrendLabel(state.activeTrend) });
  buildGrids(); syncSelection(); setModalOpen(modalEl, true);
}

export function refreshComposer() { if (modalEl && !modalEl.classList.contains('hidden') && stateRef) openComposer(stateRef); }
export function closeComposer() { setModalOpen(modalEl, false); }
export function isModalOpen() { return Boolean((modalEl && !modalEl.classList.contains('hidden')) || isReaderOpen()); }
