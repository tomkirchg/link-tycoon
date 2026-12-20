import { STYLES } from './data/postOptions.js';
import { t } from './i18n.js';

const animState = new Map(), prevFocus = new WeakMap();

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
        if (e.shiftKey && document.activeElement === n[0]) { e.preventDefault(); n[n.length - 1].focus(); } else if (!e.shiftKey && document.activeElement === n[0]) { e.preventDefault(); n[0].focus(); }
      });
    }
    try { window.getSelection?.()?.removeAllRanges(); } catch {}
    (el.querySelector('.btn-primary:not(:disabled)') || el.querySelector('.icon-btn:not(:disabled),button:not(:disabled)'))?.focus({ preventScroll: true });
  } else {
    el.removeAttribute('role'); el.removeAttribute('aria-modal');
    const back = !wasHidden ? prevFocus.get(el) : null; prevFocus.delete(el); if (back?.isConnected) back.focus({ preventScroll: true });
  }
}

export function animateCounter(el, key, target, fmt, force = false) {
  if (!el) return;
  const prev = animState.get(key);
  if (!prev || force) { animState.set(key, { val: target, target, raf: 0 }); el.textContent = fmt(target); return; }
  if (prev.target === target) return;
  if (prev.raf) cancelAnimationFrame(prev.raf);
  const startVal = prev.val, startTime = performance.now();
  prev.target = target;
  const step = (now) => {
    const prog = Math.min(1, (now - startTime) / 280);
    prev.val = startVal + (target - startVal) * (1 - Math.pow(1 - prog, 3));
    el.textContent = fmt(prev.val);
    if (prog < 1) prev.raf = requestAnimationFrame(step);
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

export function buildFeedCard(post, onRead) {
  const card = document.createElement('article'), tier = post.eval?.viralId || (post.score >= 90 ? 'legendary' : post.score >= 76 ? 'mega' : post.score >= 58 ? 'viral' : post.score >= 40 ? 'ok' : 'flop');
  const styleObj = post.styleId ? STYLES.find((x) => x.id === post.styleId) : null;
  const styleLabel = styleObj ? styleObj.label : post.styleLabel;
  const viralLabel = post.eval?.viralId ? t(`world.viralTiers.${post.eval.viralId}`) : post.eval?.viralLabel;
  card.className = 'post-card clickable new-slide';
  card.innerHTML = `<div class="post-ribbon tier-${tier}"></div><div class="post-meta"><div class="avatar-dot">AS</div><div><div class="post-author-row"><strong>${post.author}</strong>${buildVerifiedSvg(13)}<span class="muted">${t('ui.feed.connectionBadge')}</span></div><div class="muted">${post.role} · ${styleLabel}</div></div></div>${post.eval ? `<div class="post-score-row"><span class="feed-score-pill tier-${tier}">${post.eval.score}/100 · ${viralLabel}</span></div>` : ''}<p class="post-preview"></p><span class="post-read-more">${t('ui.feed.readMore')}</span><div class="post-footer-bar num"><span class="reaction-cluster"><span class="reaction-dot">👍</span><span class="reaction-dot">💡</span><span class="reaction-dot">👏</span><span class="reaction-count">${formatNum(post.likes)}</span></span><span>${t('ui.feed.cardFooter', { followers: formatNum(post.followersGain), money: formatNum(post.moneyGain) })}</span></div>`;
  card.querySelector('.post-preview').textContent = post.preview;
  card.addEventListener('click', () => onRead?.(post, { animate: false }));
  return card;
}

export function bindBackdropClose(el, onClose) {
  if (!el || el.dataset.backdropBound) return;
  el.dataset.backdropBound = '1'; el.addEventListener('mousedown', (e) => { if (e.target === el) onClose(); });
}
