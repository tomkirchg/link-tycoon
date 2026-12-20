import * as audio from './audio.js';
import { TOPIC_SYNERGY } from './data/synergies.js';
import { STYLES } from './data/postOptions.js';
import { formatNum, bindBackdropClose, setModalOpen } from './uiJuice.js';
import { t } from './i18n.js';

const PORTRAITS = ['./assets/art/judges/growth.jpg', './assets/art/judges/algo.jpg', './assets/art/judges/drh.jpg', './assets/art/judges/ex.jpg'];
const SLIDER_META = [['emotion', '💧'], ['buzzwords', '📊'], ['cringe', '🦚'], ['emojis', '🚀']].map(([id, icon]) => ({ id, icon }));

let readerEl = null, revealTimers = [], gaugeRaf = 0, lastPost = null;

function clearTimers() {
  revealTimers.forEach(clearTimeout); revealTimers = [];
  if (gaugeRaf) { cancelAnimationFrame(gaugeRaf); gaugeRaf = 0; }
}

const scoreColor = (s) => (s >= 90 ? '#fbbf24' : s >= 76 ? '#4ade80' : s >= 58 ? '#60a5fa' : s >= 40 ? '#fb923c' : '#f87171');

function formatHintItem(h) {
  if (typeof h === 'string') return { text: h, ideal: h.includes('🎯') };
  if (h.status) {
    const tag = h.status === 'ideal' ? t('ui.reader.hintIdeal') : h.status === 'low' ? t('ui.reader.hintLow') : t('ui.reader.hintHigh');
    const lbl = h.id ? t(`posts_options.sliders.${h.id}`) : h.label;
    return { text: `${h.icon || ''} ${lbl} : ${tag}`.trim(), ideal: h.status === 'ideal' };
  }
  return { text: h.text || '', ideal: Boolean(h.ideal) };
}

function buildHints(post) {
  const raw = post.sliderHints || post.eval?.sliderHints;
  if (Array.isArray(raw) && raw.length) return raw.map(formatHintItem);
  const ideal = TOPIC_SYNERGY[post.topicId]?.ideal;
  if (!ideal || !post.sliders) return [];
  return SLIDER_META.map((m) => {
    const diff = (post.sliders[m.id] ?? 50) - (ideal[m.id] ?? 50);
    const lbl = t(`posts_options.slidersShort.${m.id}`);
    if (Math.abs(diff) <= 14) return { text: `${m.icon} ${lbl} : ${t('ui.reader.hintIdeal')}`, ideal: true };
    return { text: `${m.icon} ${lbl} : ${diff < 0 ? t('ui.reader.hintLow') : t('ui.reader.hintHigh')}`, ideal: false };
  });
}

function renderGauge(slot, score, animate) {
  const r = 26, circ = 2 * Math.PI * r, col = scoreColor(score);
  const targetOffset = circ * (1 - Math.max(0, Math.min(100, score)) / 100);
  slot.innerHTML = `<svg viewBox="0 0 64 64"><circle class="gauge-bg" cx="32" cy="32" r="${r}"/><circle class="gauge-arc" cx="32" cy="32" r="${r}" stroke="${col}" stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${(animate ? circ : targetOffset).toFixed(1)}"/></svg><span class="gauge-num" style="color:${col}">${animate ? 0 : score}</span>`;
  if (!animate) return;
  const arc = slot.querySelector('.gauge-arc'), num = slot.querySelector('.gauge-num');
  const start = performance.now();
  const tick = (now) => {
    if (arc && arc.style.strokeDashoffset !== targetOffset.toFixed(1)) arc.style.strokeDashoffset = targetOffset.toFixed(1);
    const prog = Math.min(1, (now - start) / 680);
    if (num) num.textContent = String(Math.round(score * (1 - Math.pow(1 - prog, 3))));
    gaugeRaf = prog < 1 ? requestAnimationFrame(tick) : 0;
  };
  gaugeRaf = requestAnimationFrame(tick);
}

export function initReader() {
  readerEl = document.getElementById('reader-modal');
  if (!readerEl || readerEl.dataset.readerInit) return;
  readerEl.dataset.readerInit = '1';
  document.getElementById('btn-close-reader')?.addEventListener('click', closeReader);
  document.getElementById('btn-reader-continue')?.addEventListener('click', closeReader);
  bindBackdropClose(readerEl, closeReader);
}

export function openPostReader(post, options = {}) {
  if (!readerEl) initReader();
  clearTimers();
  lastPost = post;
  const animate = options.animate !== false;
  const ev = post.eval || {}, score = ev.score ?? post.score ?? 0;
  const stObj = post.styleId ? STYLES.find((x) => x.id === post.styleId) : null;
  const styleLabel = stObj ? stObj.label : post.styleLabel;
  const viralLbl = ev.viralId ? t(`world.viralTiers.${ev.viralId}`) : ev.viralLabel;
  const baseCombo = ev.comboCode ? t(`world.combo.${ev.comboCode}`) : ev.comboLabel;
  const comboLbl = ev.comboCode ? (ev.comboRepeat ? t('world.combo.fatigueSuffix', { label: baseCombo }) : baseCombo) : ev.comboLabel;

  document.getElementById('reader-author').textContent = post.author;
  document.getElementById('reader-role').textContent = `${post.role} · ${styleLabel}`;
  renderGauge(document.getElementById('reader-gauge-slot'), score, animate);

  const credChip = typeof ev.credDelta === 'number' && ev.credDelta !== 0
    ? `<span class="status-chip ${ev.credDelta > 0 ? 'chip-good' : 'chip-warn'}">${t('ui.reader.credChip', { sign: ev.credDelta > 0 ? '+' : '', delta: ev.credDelta })}</span>` : '';
  const bugTxt = ev.bugsMissed === 1 ? t('ui.reader.bugOne') : t('ui.reader.bugMany', { count: ev.bugsMissed });
  document.getElementById('reader-badges').innerHTML = [
    viralLbl && `<span class="score-pill">${viralLbl}</span>`,
    comboLbl && `<span class="status-chip ${ev.comboCode === 'great' ? 'chip-good' : ev.comboCode === 'bad' ? 'chip-warn' : 'chip-new'}">${t('ui.reader.comboChip', { label: comboLbl })}</span>`,
    ev.trendMatch && `<span class="status-chip chip-trend">${t('ui.reader.trendChip')}</span>`,
    ev.hookMatch && `<span class="status-chip chip-new">${t('ui.reader.hookChip')}</span>`,
    ev.algoStreak > 0 && `<span class="status-chip chip-trend">${t('ui.feed.streakPill', { count: ev.algoStreak })}</span>`,
    ev.patchNote && `<span class="status-chip chip-patch">📡 ${ev.patchNote}</span>`,
    ev.doctrineNote && `<span class="status-chip chip-new">${ev.doctrineNote}</span>`,
    ev.draftQualityBonus > 0 && `<span class="status-chip chip-patch">${t('ui.reader.prodChip', { val: ev.draftQualityBonus })}</span>`,
    ev.draftHypePct > 0 && `<span class="status-chip chip-warn">${t('ui.reader.hypeChip', { val: ev.draftHypePct })}</span>`,
    credChip,
    ev.bugsMissed > 0 && `<span class="status-chip chip-warn" title="${t('ui.reader.bugsTitle', { penalty: ev.bugsMissed * 3 })}">${bugTxt}</span>`,
  ].filter(Boolean).join('');

  const outcomesEl = document.getElementById('reader-outcomes');
  if (outcomesEl) {
    const banners = [
      post.clashResult && `<div class="outcome-banner ${post.clashResult.won ? 'clash' : 'warn'}">${post.clashResult.text}</div>`,
      post.contractResult && `<div class="outcome-banner good">${post.contractResult.text}</div>`,
      ev.shadowbanned && `<div class="outcome-banner warn">${t('ui.reader.shadowbanActive')}</div>`,
      ev.shadowbanCleared && `<div class="outcome-banner good">${t('ui.reader.shadowbanCleared')}</div>`,
    ].filter(Boolean);
    outcomesEl.classList.toggle('hidden', !banners.length);
    outcomesEl.innerHTML = banners.join('');
  }

  const hintsBox = document.getElementById('reader-hints'), hints = buildHints(post);
  if (hints.length) {
    hintsBox.classList.remove('hidden');
    hintsBox.innerHTML = hints.map((h) => `<span class="hint-chip ${h.ideal ? 'ideal' : ''}">${h.text}</span>`).join('');
  } else if (ev.sliderHint) {
    hintsBox.classList.remove('hidden');
    hintsBox.innerHTML = `<span class="hint-chip ${ev.sliderHint.includes('🎯') ? 'ideal' : ''}">${ev.sliderHint}</span>`;
  } else hintsBox.classList.add('hidden');

  const revBox = document.getElementById('reader-reviews'), reviews = ev.reviews || [];
  revBox.innerHTML = reviews.map((r, idx) => {
    const s = Number(r.score10) || 5, cls = s >= 7.5 ? 'score-hi' : s >= 5 ? 'score-mid' : 'score-lo';
    return `<div class="review-card ${animate ? '' : 'revealed'}"><img class="judge-avatar" src="${PORTRAITS[idx % 4]}" alt="${r.name}" /><div class="review-body"><div class="review-top"><span>${r.name}</span><span class="review-score ${cls}">${r.score10}/10</span></div><div class="muted">${r.quote}</div></div></div>`;
  }).join('');

  if (animate) {
    revBox.querySelectorAll('.review-card').forEach((card, i) => {
      const s = Number(reviews[i]?.score10) || 5;
      revealTimers.push(setTimeout(() => {
        card.classList.add('revealed');
        if (audio.playJudgeReveal) audio.playJudgeReveal(s);
        else audio.playBubblePop?.(s >= 7.5 ? 'crit' : 'quality');
      }, 160 + i * 170));
    });
  }

  document.getElementById('reader-body').textContent = post.text;
  document.getElementById('reader-tags').textContent = (post.hashtags || []).join(' ');
  document.getElementById('reader-stats').textContent = t('ui.reader.statsLine', { likes: formatNum(post.likes), followers: formatNum(post.followersGain), money: formatNum(post.moneyGain) });
  document.getElementById('reader-comments').innerHTML = (post.comments || [])
    .map((c) => `<div class="npc-comment"><strong>${c.author}</strong> <span class="muted">· ${c.role}</span><p>${c.text}</p></div>`).join('');
  setModalOpen(readerEl, true);
}

export function refreshReader() { if (isReaderOpen() && lastPost) openPostReader(lastPost, { animate: false }); }
export function closeReader() { clearTimers(); setModalOpen(readerEl, false); }
export function isReaderOpen() { return Boolean(readerEl && !readerEl.classList.contains('hidden')); }
