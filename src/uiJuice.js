import { getCurrentRival } from './rivals.js';
import { getDoctrine } from './data/doctrines.js';

const animState = new Map(), prevFocus = new WeakMap();
let onboardingCache = '', onboardingStateRef = null;

export function formatNum(n) {
  const num = Number(n) || 0, sign = num < 0 ? '-' : '', abs = Math.abs(num);
  return abs >= 1_000_000 ? `${sign}${(abs / 1_000_000).toFixed(2)}M` : abs >= 1_000 ? `${sign}${(abs / 1_000).toFixed(1)}k` : `${sign}${Math.floor(abs)}`;
}

export function buildVerifiedSvg(size = 13) {
  return `<svg class="verified-svg" viewBox="0 0 20 20" width="${size}" height="${size}" aria-hidden="true"><circle cx="10" cy="10" r="9" fill="var(--cta-start)"/><path d="M6.2 10.2L8.8 12.8L14 7.5" stroke="var(--cta-ink)" stroke-width="2.1" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}

export function setModalOpen(el, open) {
  if (!el) return;
  const wasHidden = el.classList.contains('hidden');
  if (open && wasHidden && document.activeElement instanceof HTMLElement) prevFocus.set(el, document.activeElement);
  el.classList.toggle('hidden', !open); el.hidden = !open;
  el.setAttribute('aria-hidden', open ? 'false' : 'true');
  if (open) {
    el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
    if (!el.dataset.trapBound) {
      el.dataset.trapBound = '1';
      el.addEventListener('keydown', (e) => {
        if (e.key !== 'Tab' || el.classList.contains('hidden')) return;
        const n = [...el.querySelectorAll('button:not(:disabled),input:not(:disabled),[tabindex="0"]')].filter((x) => x.offsetParent !== null);
        if (!n.length) return;
        if (e.shiftKey && document.activeElement === n[0]) { e.preventDefault(); n[n.length - 1].focus(); } else if (!e.shiftKey && document.activeElement === n[n.length - 1]) { e.preventDefault(); n[0].focus(); }
      });
    }
    try { window.getSelection?.()?.removeAllRanges(); } catch {}
    (el.querySelector('.btn-primary:not(:disabled)') || el.querySelector('.icon-btn:not(:disabled),button:not(:disabled)'))?.focus({ preventScroll: true });
  } else {
    el.removeAttribute('role'); el.removeAttribute('aria-modal');
    const back = !wasHidden ? prevFocus.get(el) : null; prevFocus.delete(el); if (back?.isConnected) back.focus({ preventScroll: true });
  }
}

export function animateCounter(el, key, target, fmt) {
  if (!el) return;
  const prev = animState.get(key);
  if (!prev) { animState.set(key, { val: target, target, raf: 0 }); el.textContent = fmt(target); return; }
  if (prev.target === target) return;
  if (prev.raf) cancelAnimationFrame(prev.raf);
  const startVal = prev.val, startTime = performance.now();
  prev.target = target;
  const step = (now) => {
    const t = Math.min(1, (now - startTime) / 280);
    prev.val = startVal + (target - startVal) * (1 - Math.pow(1 - t, 3));
    el.textContent = fmt(prev.val);
    if (t < 1) prev.raf = requestAnimationFrame(step);
    else { prev.val = target; prev.raf = 0; el.textContent = fmt(target); }
  };
  prev.raf = requestAnimationFrame(step);
}

export function spawnStatDelta(el, delta, suffix = '') {
  const anchor = el && (el.closest('.stat-pop-anchor') || el.parentElement);
  if (!anchor || !delta) return;
  const pop = document.createElement('span');
  pop.className = `stat-delta-pop num ${delta > 0 ? 'pos' : 'neg'}`;
  pop.textContent = `${delta > 0 ? '+' : ''}${formatNum(delta)}${suffix}`;
  anchor.appendChild(pop); setTimeout(() => pop.remove(), 1060);
}

export function renderSparkline(history, accent = '#60a5fa') {
  const pts = history && history.length >= 2 ? history.slice(-12) : [0, 0];
  const min = Math.min(...pts), max = Math.max(...pts), flat = max === min, span = flat ? 1 : max - min;
  const coords = pts.map((v, i) => `${((i / (pts.length - 1)) * 66 + 2).toFixed(1)},${flat ? '9.0' : (15 - ((v - min) / span) * 12).toFixed(1)}`);
  const [lx, ly] = coords[coords.length - 1].split(',');
  return `<svg viewBox="0 0 70 18" preserveAspectRatio="none"><defs><linearGradient id="spkGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${accent}" stop-opacity="0.34"/><stop offset="100%" stop-color="${accent}" stop-opacity="0.02"/></linearGradient></defs><line x1="2" y1="9" x2="68" y2="9" stroke="rgba(148,163,184,0.28)" stroke-width="0.9" stroke-dasharray="2 2"/><polygon points="2,18 ${coords.join(' ')} 68,18" fill="url(#spkGrad)"/><polyline points="${coords.join(' ')}" fill="none" stroke="${accent}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${lx}" cy="${ly}" r="2.2" fill="${accent}"/></svg>`;
}

export function updateOnboarding(state) {
  const box = document.getElementById('onboarding-checklist');
  if (!box) return;
  onboardingStateRef = state;
  if (!box.dataset.dismissBound) {
    box.dataset.dismissBound = '1';
    box.addEventListener('click', (e) => {
      if (!e.target.closest('.onboarding-dismiss')) return;
      if (onboardingStateRef) onboardingStateRef.onboardingStep = 99;
      box.classList.add('hidden'); onboardingCache = 'hidden';
    });
  }
  const clicks = Math.min(3, Math.max(state.deskClicks || 0, state.followers >= 3 ? 3 : Math.floor(state.followers)));
  const d1 = clicks >= 3 || state.postsCount >= 1, d2 = (state.postsCount || 0) >= 1, d3 = (state.ownedUpgrades?.length || 0) + (state.hiredTeam?.length || 0) >= 1;
  if (state.onboardingStep >= 99 || (d1 && d2 && d3) || state.rankIndex >= 1) {
    if (onboardingCache !== 'hidden') { box.classList.add('hidden'); onboardingCache = 'hidden'; }
    return;
  }
  const key = `${clicks}-${d1}-${d2}-${d3}`;
  if (key === onboardingCache) return;
  onboardingCache = key; box.classList.remove('hidden');
  box.innerHTML = `<div class="onboarding-head-row"><span class="onboarding-head">🎯 Premiers pas CorpoNet</span><button type="button" class="onboarding-dismiss" title="Masquer" aria-label="Masquer le guide">✕</button></div><div class="onboarding-step ${d1 ? 'done' : ''}">${d1 ? '✅' : '①'} Clique ton bureau (${d1 ? 3 : clicks}/3)</div><div class="onboarding-step ${d2 ? 'done' : ''}">${d2 ? '✅' : '②'} Publie ton 1er post</div><div class="onboarding-step ${d3 ? 'done' : ''}">${d3 ? '✅' : '③'} Achète un upgrade ou recrute</div>`;
}

export function syncWorldStrip(els, cache, state, rank, next) {
  const t = state.activeTrend, tKey = t ? `${t.topicId}-${t.weeksLeft}-${state.algoStreak}` : '';
  if (tKey && tKey !== cache.tKey && els['trend-banner']) {
    cache.tKey = tKey;
    els['trend-banner'].innerHTML = `📈 Tendance (${t.weeksLeft} sem.) : ${t.label}${state.algoStreak > 0 ? `<span class="streak-pill">⚡ Série ×${state.algoStreak}</span>` : ''}`;
  }
  const p = state.activePatch, pKey = p ? `${p.id}-${p.weeksLeft || ''}` : 'none';
  if (pKey !== cache.pKey && els['patch-pill']) {
    cache.pKey = pKey;
    els['patch-pill'].classList.toggle('hidden', !p);
    if (p) els['patch-pill'].innerHTML = `<div class="patch-head"><span>📡 ${p.name || p.label}</span><span class="muted">${p.weeksLeft || 1}s</span></div><div class="patch-fx-row">${p.buffText ? `<span class="patch-buff">▲ ${p.buffText}</span>` : ''}${p.nerfText ? `<span class="patch-nerf">▼ ${p.nerfText}</span>` : ''}</div>`;
  }
  const mod = state.nextPostMod, doc = getDoctrine(state.doctrine), mdKey = `${mod?.label || ''}-${doc?.id || ''}`;
  if (mdKey !== cache.mdKey && els['mod-doctrine-strip']) {
    cache.mdKey = mdKey;
    els['mod-doctrine-strip'].classList.toggle('hidden', !mod && !doc);
    els['mod-doctrine-strip'].innerHTML = [mod && `<span class="mod-pill">⚡ Prochain post : ${mod.label}</span>`, doc && `<span class="doctrine-pill" title="${doc.desc}">${doc.icon} ${doc.name}</span>`].filter(Boolean).join('');
  }
  const cl = state.activeClash, riv = cl || getCurrentRival(state), threshold = next ? Math.floor(next.minFollowers * 0.75) : 0;
  const pct = threshold > 0 ? Math.min(100, Math.round(((state.followers || 0) / threshold) * 100)) : 100;
  const rKey = riv ? `${riv.id}-${Boolean(cl)}-${Boolean(riv.defeated)}-${cl ? cl.attempts || 0 : pct}` : 'none';
  if (rKey !== cache.rKey && els['rival-card']) {
    cache.rKey = rKey; els['rival-card'].classList.toggle('hidden', !riv);
    els['rival-card'].classList.toggle('clash-active', Boolean(cl)); els['rival-card'].classList.toggle('rival-defeated', Boolean(!cl && riv?.defeated));
    if (riv) {
      const badge = cl ? `<span class="clash-badge">⚔️ DUEL ACTIF · ${riv.twistLabel || `Score ≥ ${riv.targetScore}`}</span>` : riv.defeated ? '✅ Vaincu' : `🔒 Clash à ${formatNum(threshold)} 👥 · ${pct}%`;
      const bar = !cl && !riv.defeated && threshold > 0 ? `<div class="world-mini-bar"><div style="width:${pct}%"></div></div>` : '';
      els['rival-card'].innerHTML = `<div class="world-mini-head"><span>${riv.icon || '⚔️'} ${riv.name}</span><span class="num">${badge}</span></div><div class="muted">${cl ? (riv.taunt || riv.title) : `${riv.title} (+${formatNum(riv.bonusFollowers)} 👥)`}</div>${bar}`;
    }
  }
  const c = state.activeContract, cKey = c ? `${c.id}-${c.weeksLeft || 0}` : 'none';
  if (cKey !== cache.cKey && els['contract-card']) {
    cache.cKey = cKey; els['contract-card'].classList.toggle('hidden', !c);
    if (c) els['contract-card'].innerHTML = `<div class="world-mini-head"><span>${c.icon || '🤝'} ${c.sponsor || c.title} (${c.weeksLeft}s)</span><span class="contract-right num"><span>+${formatNum(c.rewardCash ?? c.reward ?? 0)} €</span><button type="button" class="btn-decline-contract" data-decline-contract="1" title="Refuser ce contrat">Refuser</button></span></div><div class="muted">${c.requirementText || c.desc || 'Contrat actif'}</div>`;
  }
  const hist = state.followerHistory?.length >= 2 ? state.followerHistory : cache.history, sKey = `${rank.id}-${hist[hist.length - 1]}-${hist.length}`;
  if (sKey !== cache.sKey && els['sparkline-slot']) { cache.sKey = sKey; els['sparkline-slot'].innerHTML = renderSparkline(hist, cache.themeAccent || rank.accent); }
}

export function buildFeedCard(post, onRead) {
  const card = document.createElement('article'), tier = post.eval?.viralId || (post.score >= 90 ? 'legendary' : post.score >= 76 ? 'mega' : post.score >= 58 ? 'viral' : post.score >= 40 ? 'ok' : 'flop');
  card.className = 'post-card clickable new-slide';
  card.innerHTML = `<div class="post-ribbon tier-${tier}"></div><div class="post-meta"><div class="avatar-dot">AS</div><div><div class="post-author-row"><strong>${post.author}</strong>${buildVerifiedSvg(13)}<span class="muted">• 1er · 🌐</span></div><div class="muted">${post.role} · ${post.styleLabel}</div></div></div>${post.eval ? `<div class="post-score-row"><span class="feed-score-pill tier-${tier}">${post.eval.score}/100 · ${post.eval.viralLabel}</span></div>` : ''}<p class="post-preview"></p><span class="post-read-more">Voir le verdict du jury →</span><div class="post-footer-bar num"><span class="reaction-cluster"><span class="reaction-dot">👍</span><span class="reaction-dot">💡</span><span class="reaction-dot">👏</span><span class="reaction-count">${formatNum(post.likes)}</span></span><span>👥 +${formatNum(post.followersGain)} · 💶 +${formatNum(post.moneyGain)} €</span></div>`;
  card.querySelector('.post-preview').textContent = post.preview;
  card.addEventListener('click', () => onRead?.(post, { animate: false }));
  return card;
}
export function bindBackdropClose(el, onClose) {
  if (!el || el.dataset.backdropBound) return;
  el.dataset.backdropBound = '1'; el.addEventListener('mousedown', (e) => { if (e.target === el) onClose(); });
}
