const SUPPORTED_LANGS = ['fr', 'en'];
const STORAGE_KEY = 'synergy_tycoon_lang';
const NAMESPACES = [
  'ui', 'world', 'shop', 'posts_options',
  'posts_bodies_1', 'posts_bodies_2', 'posts_endings', 'events', 'npc',
];

const bundles = {};
const listeners = new Set();
let currentLang = 'fr';

function readSavedLang() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && SUPPORTED_LANGS.includes(saved)) return saved;
  } catch { /* ignore storage errors */ }
  return 'fr';
}

async function loadNamespace(lang, ns) {
  const res = await fetch(`./locales/${lang}/${ns}.json`);
  if (!res.ok) throw new Error(`HTTP ${res.status} for locales/${lang}/${ns}.json`);
  return res.json();
}

async function loadBundle(lang) {
  if (bundles[lang]) return bundles[lang];
  const entries = await Promise.all(
    NAMESPACES.map(async (ns) => {
      try {
        return [ns, await loadNamespace(lang, ns)];
      } catch (err) {
        console.warn(`[i18n] Failed to load ${lang}/${ns}.json`, err);
        return [ns, {}];
      }
    })
  );
  bundles[lang] = Object.fromEntries(entries);
  return bundles[lang];
}

function resolvePath(obj, path) {
  if (!obj || !path) return undefined;
  const parts = path.split('.');
  let cur = obj;
  for (let i = 0; i < parts.length; i++) {
    if (cur == null || typeof cur !== 'object') return undefined;
    cur = cur[parts[i]];
  }
  return cur;
}

export function getLang() {
  return currentLang;
}

export function getSupportedLangs() {
  return SUPPORTED_LANGS;
}

export function tRaw(path) {
  const val = resolvePath(bundles[currentLang], path);
  if (val !== undefined) return val;
  return resolvePath(bundles.fr, path);
}

export function t(path, params = null) {
  const raw = tRaw(path);
  let str = typeof raw === 'string' ? raw : path;
  if (params && typeof params === 'object') {
    str = str.replace(/\{(\w+)\}/g, (match, key) => (params[key] !== undefined ? String(params[key]) : match));
  }
  return str;
}

export function applyDomTranslations(root = document) {
  if (!root) return;
  if (root === document) {
    document.documentElement.lang = currentLang;
    document.title = t('ui.meta.title');
  }
  root.querySelectorAll('[data-i18n]').forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });
  root.querySelectorAll('[data-i18n-html]').forEach((el) => {
    el.innerHTML = t(el.dataset.i18nHtml);
  });
  root.querySelectorAll('[data-i18n-title]').forEach((el) => {
    el.title = t(el.dataset.i18nTitle);
  });
  root.querySelectorAll('[data-i18n-aria]').forEach((el) => {
    el.setAttribute('aria-label', t(el.dataset.i18nAria));
  });
  root.querySelectorAll('[data-i18n-alt]').forEach((el) => {
    el.setAttribute('alt', t(el.dataset.i18nAlt));
  });
  root.querySelectorAll('[data-lang-btn]').forEach((btn) => {
    const active = btn.dataset.langBtn === currentLang;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-pressed', active ? 'true' : 'false');
  });
}

export function onLangChange(cb) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

export async function setLang(lang) {
  if (!SUPPORTED_LANGS.includes(lang)) return currentLang;
  await loadBundle(lang);
  const changed = lang !== currentLang;
  currentLang = lang;
  try { localStorage.setItem(STORAGE_KEY, lang); } catch { /* ignore */ }
  applyDomTranslations();
  if (changed) listeners.forEach((cb) => cb(currentLang));
  return currentLang;
}

export function toggleLang() {
  return setLang(currentLang === 'fr' ? 'en' : 'fr');
}

export async function initI18n() {
  currentLang = readSavedLang();
  await Promise.all(SUPPORTED_LANGS.map((lang) => loadBundle(lang)));
  applyDomTranslations();
  return currentLang;
}
