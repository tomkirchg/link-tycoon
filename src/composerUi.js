import { TOPICS, HOOKS, STYLES } from './data/postOptions.js';
import { playClick } from './audio.js';

let modalEl = null;
let readerEl = null;
let onPublishCb = null;
let stateRef = null;

function updateComboInsight() {
  const hintEl = document.getElementById('composer-combo-hint');
  if (!hintEl || !stateRef) return;
  const key = `${document.getElementById('sel-topic').value}__${document.getElementById('sel-style').value}`;
  const rec = (stateRef.discoveredCombos || {})[key];
  const recent = (stateRef.recentCombos || []).includes(key);
  if (rec) {
    hintEl.textContent = `📓 Connu : ${rec.comboLabel} (Record ${rec.bestScore}/100)${recent ? ' · ⚠️ Fatigue Algo' : ''}`;
  } else {
    hintEl.textContent = '🧪 Combinaison inédite — tu ajusteras le dosage en 3 étapes !';
  }
}

function pickUndiscoveredCombo(state) {
  playClick();
  const avail = TOPICS.filter((t) => t.minRank <= state.rankIndex);
  const discovered = state.discoveredCombos || {};
  const recent = new Set(state.recentCombos || []);
  const all = avail.flatMap((t) => STYLES.map((s) => ({ t: t.id, s: s.id })));
  const fresh = all.filter((p) => !discovered[`${p.t}__${p.s}`]);
  const pool = fresh.length ? fresh : all.filter((p) => !recent.has(`${p.t}__${p.s}`));
  const pick = pool[Math.floor(Math.random() * pool.length)] || all[0];
  document.getElementById('sel-topic').value = pick.t;
  document.getElementById('sel-style').value = pick.s;
  updateComboInsight();
}

export function initComposer(onPublish) {
  onPublishCb = onPublish;
  modalEl = document.getElementById('composer-modal');
  readerEl = document.getElementById('reader-modal');
  document.getElementById('sel-hook').innerHTML = HOOKS.map((h) => `<option value="${h.id}">${h.label}</option>`).join('');
  document.getElementById('sel-style').innerHTML = STYLES.map((s) => `<option value="${s.id}">${s.icon} ${s.label}</option>`).join('');
  document.getElementById('sel-topic').addEventListener('change', updateComboInsight);
  document.getElementById('sel-style').addEventListener('change', updateComboInsight);
  document.getElementById('btn-close-composer').addEventListener('click', closeComposer);
  document.getElementById('btn-close-reader').addEventListener('click', closeReader);
  document.getElementById('btn-publish-post').addEventListener('click', () => {
    const cfg = {
      topicId: document.getElementById('sel-topic').value,
      hookId: document.getElementById('sel-hook').value,
      styleId: document.getElementById('sel-style').value,
    };
    closeComposer();
    if (onPublishCb) onPublishCb(cfg);
  });
}

export function openComposer(state) {
  stateRef = state;
  const topicSel = document.getElementById('sel-topic');
  const prev = topicSel.value;
  topicSel.innerHTML = TOPICS.map((t) => {
    const locked = t.minRank > state.rankIndex;
    const isTrend = state.activeTrend && state.activeTrend.topicId === t.id;
    return `<option value="${t.id}" ${locked ? 'disabled' : ''}>${t.icon} ${t.label}${isTrend ? ' 📈' : ''}${locked ? ` (Rang ${t.minRank + 1})` : ''}</option>`;
  }).join('');
  if (prev && !topicSel.querySelector(`option[value="${prev}"]`)?.disabled) topicSel.value = prev;
  const hintEl = document.getElementById('composer-trend-hint');
  if (hintEl && state.activeTrend) {
    hintEl.textContent = `📈 Tendance CorpoNet : ${state.activeTrend.label} (+45% portée, +8 score)`;
  }
  document.getElementById('btn-random-post').onclick = () => pickUndiscoveredCombo(state);
  updateComboInsight();
  modalEl.classList.remove('hidden');
}

export function closeComposer() { if (modalEl) modalEl.classList.add('hidden'); }
export function closeReader() { if (readerEl) readerEl.classList.add('hidden'); }
export function isModalOpen() {
  return (modalEl && !modalEl.classList.contains('hidden')) || (readerEl && !readerEl.classList.contains('hidden'));
}

export function openPostReader(post) {
  document.getElementById('reader-author').textContent = post.author;
  document.getElementById('reader-role').textContent = `${post.role} · ${post.styleLabel}`;
  const ev = post.eval;
  const extra = ev
    ? `${ev.draftQualityBonus ? ` · 💡+${ev.draftQualityBonus} Prod` : ''}${ev.draftHypePct ? ` · 🔥+${ev.draftHypePct}% Hype` : ''}${ev.algoStreak > 0 ? ` · ⚡Série ×${ev.algoStreak}` : ''}`
    : '';
  document.getElementById('reader-score-banner').innerHTML = ev
    ? `<span>${ev.viralLabel} · ${ev.comboLabel} · ${ev.sliderHint}${ev.hookMatch ? ' · Hook ⚡' : ''}${ev.trendMatch ? ' · Tendance 📈' : ''}${extra}</span><span class="score-pill">${ev.score}/100</span>`
    : '';
  document.getElementById('reader-body').textContent = post.text;
  document.getElementById('reader-tags').textContent = post.hashtags.join(' ');
  document.getElementById('reader-stats').textContent =
    `👍 ${post.likes} réactions · 👥 +${post.followersGain} abonnés · 💶 +${post.moneyGain} €`;
  document.getElementById('reader-reviews').innerHTML = (ev?.reviews || [])
    .map((r) => `<div class="review-card"><div class="review-top"><span>${r.name}</span><span class="review-score">${r.score10}/10</span></div><div class="muted">${r.quote}</div></div>`)
    .join('');
  document.getElementById('reader-comments').innerHTML = post.comments
    .map((c) => `<div class="npc-comment"><strong>${c.author}</strong> <span class="muted">· ${c.role}</span><p>${c.text}</p></div>`)
    .join('');
  readerEl.classList.remove('hidden');
}
