const RANK_THEMES = [
  {
    bg: '#0e141c', chrome: 'rgba(15, 22, 33, 0.86)', panel: 'rgba(13, 19, 29, 0.88)',
    modal: 'rgba(15, 22, 33, 0.95)', canvasPill: 'rgba(14, 21, 32, 0.86)',
    accent: '#60a5fa', glow: '#fb923c', ctaStart: '#3b82f6', ctaEnd: '#1d4ed8', ctaInk: '#ffffff',
  },
  {
    bg: '#13171b', chrome: 'rgba(21, 26, 31, 0.86)', panel: 'rgba(18, 22, 27, 0.88)',
    modal: 'rgba(20, 25, 30, 0.95)', canvasPill: 'rgba(19, 24, 29, 0.86)',
    accent: '#38bdf8', glow: '#7dd3fc', ctaStart: '#0ea5e9', ctaEnd: '#0369a1', ctaInk: '#ffffff',
  },
  {
    bg: '#171310', chrome: 'rgba(27, 21, 17, 0.86)', panel: 'rgba(23, 18, 14, 0.88)',
    modal: 'rgba(25, 20, 16, 0.95)', canvasPill: 'rgba(24, 19, 15, 0.86)',
    accent: '#818cf8', glow: '#f59e0b', ctaStart: '#6366f1', ctaEnd: '#4338ca', ctaInk: '#ffffff',
  },
  {
    bg: '#0f1320', chrome: 'rgba(17, 22, 36, 0.86)', panel: 'rgba(14, 18, 31, 0.88)',
    modal: 'rgba(16, 21, 35, 0.95)', canvasPill: 'rgba(15, 20, 34, 0.86)',
    accent: '#a78bfa', glow: '#38bdf8', ctaStart: '#8b5cf6', ctaEnd: '#6d28d9', ctaInk: '#ffffff',
  },
  {
    bg: '#1a1118', chrome: 'rgba(30, 19, 27, 0.86)', panel: 'rgba(25, 16, 23, 0.88)',
    modal: 'rgba(28, 18, 25, 0.95)', canvasPill: 'rgba(27, 17, 24, 0.86)',
    accent: '#f472b6', glow: '#fb923c', ctaStart: '#ec4899', ctaEnd: '#be185d', ctaInk: '#ffffff',
  },
  {
    bg: '#0c1118', chrome: 'rgba(14, 20, 29, 0.88)', panel: 'rgba(12, 17, 25, 0.90)',
    modal: 'rgba(14, 20, 29, 0.95)', canvasPill: 'rgba(13, 19, 28, 0.88)',
    accent: '#fbbf24', glow: '#38bdf8', ctaStart: '#f59e0b', ctaEnd: '#d97706', ctaInk: '#0f172a',
  },
  {
    bg: '#1a1210', chrome: 'rgba(30, 20, 17, 0.88)', panel: 'rgba(25, 16, 14, 0.90)',
    modal: 'rgba(28, 19, 16, 0.95)', canvasPill: 'rgba(27, 18, 15, 0.88)',
    accent: '#facc15', glow: '#f97316', ctaStart: '#eab308', ctaEnd: '#ca8a04', ctaInk: '#0f172a',
  },
  {
    bg: '#090e1a', chrome: 'rgba(12, 18, 32, 0.88)', panel: 'rgba(10, 15, 28, 0.90)',
    modal: 'rgba(12, 18, 32, 0.96)', canvasPill: 'rgba(11, 16, 30, 0.88)',
    accent: '#fbbf24', glow: '#38bdf8', ctaStart: '#fbbf24', ctaEnd: '#d97706', ctaInk: '#0f172a',
  },
];

export const UI_FONT_FAMILY = '"Inter", "SF Pro Text", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';

export function getRankTheme(rankId = 0) {
  const idx = Math.max(0, Math.min(RANK_THEMES.length - 1, Number(rankId) || 0));
  return RANK_THEMES[idx];
}

export function applyRankTheme(rankId = 0) {
  const t = getRankTheme(rankId);
  const root = document.documentElement;
  root.dataset.rank = String(Math.max(0, Math.min(RANK_THEMES.length - 1, Number(rankId) || 0)));
  root.style.setProperty('--bg', t.bg);
  root.style.setProperty('--chrome', t.chrome);
  root.style.setProperty('--panel', t.panel);
  root.style.setProperty('--modal', t.modal);
  root.style.setProperty('--accent', t.accent);
  root.style.setProperty('--accent-glow', t.glow);
  root.style.setProperty('--cta-start', t.ctaStart);
  root.style.setProperty('--cta-end', t.ctaEnd);
  root.style.setProperty('--cta-ink', t.ctaInk);
  return t;
}
