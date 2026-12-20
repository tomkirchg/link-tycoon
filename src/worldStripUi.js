import { getCurrentRival } from './rivals.js';
import { getContractSponsor, getContractRequirement } from './contracts.js';
import { getDoctrine } from './data/doctrines.js';
import { getTrendLabel, getAlgoPatch } from './data/events.js';
import { formatNum, renderSparkline } from './uiJuice.js';
import { t, getLang } from './i18n.js';

let onboardingCache = '', onboardingStateRef = null;

export function resetWorldStripCache() {
  onboardingCache = '';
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
  const key = `${getLang()}-${clicks}-${d1}-${d2}-${d3}`;
  if (key === onboardingCache) return;
  onboardingCache = key; box.classList.remove('hidden');
  box.innerHTML = `<div class="onboarding-head-row"><span class="onboarding-head">${t('ui.onboarding.title')}</span><button type="button" class="onboarding-dismiss" title="${t('ui.onboarding.dismissTitle')}" aria-label="${t('ui.onboarding.dismissAria')}">✕</button></div><div class="onboarding-step ${d1 ? 'done' : ''}">${d1 ? '✅' : '①'} ${t('ui.onboarding.step1', { count: d1 ? 3 : clicks })}</div><div class="onboarding-step ${d2 ? 'done' : ''}">${d2 ? '✅' : '②'} ${t('ui.onboarding.step2')}</div><div class="onboarding-step ${d3 ? 'done' : ''}">${d3 ? '✅' : '③'} ${t('ui.onboarding.step3')}</div>`;
}

export function syncWorldStrip(els, cache, state, rank, next) {
  const lang = getLang();
  const tr = state.activeTrend, tKey = tr ? `${lang}-${tr.topicId}-${tr.weeksLeft}-${state.algoStreak}` : '';
  if (tKey && tKey !== cache.tKey && els['trend-banner']) {
    cache.tKey = tKey;
    const streak = state.algoStreak > 0 ? `<span class="streak-pill">${t('ui.feed.streakPill', { count: state.algoStreak })}</span>` : '';
    els['trend-banner'].innerHTML = `${t('ui.feed.trendBanner', { weeks: tr.weeksLeft, label: getTrendLabel(tr) })}${streak}`;
  }
  const p = getAlgoPatch(state.activePatch), pKey = p ? `${lang}-${p.id}-${p.weeksLeft || ''}` : 'none';
  if (pKey !== cache.pKey && els['patch-pill']) {
    cache.pKey = pKey;
    els['patch-pill'].classList.toggle('hidden', !p);
    if (p) els['patch-pill'].innerHTML = `<div class="patch-head"><span>📡 ${p.name || p.label}</span><span class="muted">${t('ui.feed.weeksShort', { weeks: p.weeksLeft || 1 })}</span></div><div class="patch-fx-row">${p.buffText ? `<span class="patch-buff">▲ ${p.buffText}</span>` : ''}${p.nerfText ? `<span class="patch-nerf">▼ ${p.nerfText}</span>` : ''}</div>`;
  }
  const mod = state.nextPostMod, doc = getDoctrine(state.doctrine);
  const modLbl = mod ? (mod.modKey ? t(mod.modKey) : mod.label) : '';
  const mdKey = `${lang}-${modLbl}-${doc?.id || ''}`;
  if (mdKey !== cache.mdKey && els['mod-doctrine-strip']) {
    cache.mdKey = mdKey;
    els['mod-doctrine-strip'].classList.toggle('hidden', !mod && !doc);
    els['mod-doctrine-strip'].innerHTML = [mod && `<span class="mod-pill">${t('ui.feed.nextPostMod', { label: modLbl })}</span>`, doc && `<span class="doctrine-pill" title="${doc.desc}">${doc.icon} ${doc.name}</span>`].filter(Boolean).join('');
  }
  const cl = state.activeClash, riv = getCurrentRival(state), threshold = next ? Math.floor(next.minFollowers * 0.75) : 0;
  const pct = threshold > 0 ? Math.min(100, Math.round(((state.followers || 0) / threshold) * 100)) : 100;
  const rKey = riv ? `${lang}-${riv.id}-${Boolean(cl)}-${Boolean(riv.defeated)}-${cl ? cl.attempts || 0 : pct}` : 'none';
  if (rKey !== cache.rKey && els['rival-card']) {
    cache.rKey = rKey; els['rival-card'].classList.toggle('hidden', !riv);
    els['rival-card'].classList.toggle('clash-active', Boolean(cl)); els['rival-card'].classList.toggle('rival-defeated', Boolean(!cl && riv?.defeated));
    if (riv) {
      const twist = riv.twistLabel || t('ui.feed.clashScoreFallback', { score: riv.targetScore });
      const badge = cl ? `<span class="clash-badge">${t('ui.feed.clashActiveBadge', { twist })}</span>` : riv.defeated ? t('ui.feed.rivalDefeated') : t('ui.feed.rivalLocked', { threshold: formatNum(threshold), pct });
      const bar = !cl && !riv.defeated && threshold > 0 ? `<div class="world-mini-bar"><div style="width:${pct}%"></div></div>` : '';
      els['rival-card'].innerHTML = `<div class="world-mini-head"><span>${riv.icon || '⚔️'} ${riv.name}</span><span class="num">${badge}</span></div><div class="muted">${cl ? (riv.taunt || riv.title) : `${riv.title} (+${formatNum(riv.bonusFollowers)} 👥)`}</div>${bar}`;
    }
  }
  const c = state.activeContract, cKey = c ? `${lang}-${c.id}-${c.weeksLeft || 0}` : 'none';
  if (cKey !== cache.cKey && els['contract-card']) {
    cache.cKey = cKey; els['contract-card'].classList.toggle('hidden', !c);
    if (c) {
      const sp = getContractSponsor(c), req = getContractRequirement(c) || t('ui.feed.activeContractFallback');
      const reward = t('ui.hud.currency', { amount: formatNum(c.rewardCash ?? c.reward ?? 0) });
      els['contract-card'].innerHTML = `<div class="world-mini-head"><span>${c.icon || '🤝'} ${sp} (${t('ui.feed.weeksShort', { weeks: c.weeksLeft })})</span><span class="contract-right num"><span>+${reward}</span><button type="button" class="btn-decline-contract" data-decline-contract="1" title="${t('ui.feed.declineContractTitle')}">${t('ui.feed.declineContractBtn')}</button></span></div><div class="muted">${req}</div>`;
    }
  }
  const hist = state.followerHistory?.length >= 2 ? state.followerHistory : cache.history, sKey = `${rank.id}-${hist[hist.length - 1]}-${hist.length}`;
  if (sKey !== cache.sKey && els['sparkline-slot']) { cache.sKey = sKey; els['sparkline-slot'].innerHTML = renderSparkline(hist, cache.themeAccent || rank.accent); }
}
