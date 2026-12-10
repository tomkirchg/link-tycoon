import { TOPICS, STYLES } from './data/postOptions.js';
import { playClick } from './audio.js';

let modalEl = null;

function labelOf(list, id) {
  const item = list.find((x) => x.id === id);
  return item ? `${item.icon} ${item.label}` : id;
}

export function initNotebook() {
  modalEl = document.getElementById('notebook-modal');
  document.getElementById('btn-close-notebook').addEventListener('click', closeNotebook);
}

export function openNotebook(state) {
  playClick();
  const map = state.discoveredCombos || {};
  const entries = Object.values(map).sort((a, b) => b.bestScore - a.bestScore);
  const totalCombos = TOPICS.length * STYLES.length;

  document.getElementById('notebook-summary').textContent =
    `Combos découverts : ${entries.length} / ${totalCombos} · Record : ${state.bestPostScore || 0}/100`;

  const listEl = document.getElementById('notebook-list');
  if (entries.length === 0) {
    listEl.innerHTML = `<p class="muted">Publie des posts avec différents Sujets, Styles et Curseurs pour révéler les meilleures combinaisons secrètes !</p>`;
  } else {
    listEl.innerHTML = entries
      .map((e) => {
        const badgeClass = e.comboCode === 'great' ? 'tag-great' : e.comboCode === 'bad' ? 'tag-bad' : 'tag-ok';
        const s = e.bestSliders;
        return `<div class="combo-row">
          <div class="combo-top">
            <strong>${labelOf(TOPICS, e.topicId)} × ${labelOf(STYLES, e.styleId)}</strong>
            <span class="combo-badge ${badgeClass}">${e.comboLabel} · ${e.bestScore}/100</span>
          </div>
          <div class="muted">Meilleur dosage : 💧${s.emotion}% · 📊${s.buzzwords}% · 🦚${s.cringe}% · 🚀${s.emojis}% ${e.goodSliders ? '🎯' : ''}</div>
        </div>`;
      })
      .join('');
  }
  modalEl.classList.remove('hidden');
}

export function closeNotebook() {
  if (modalEl) modalEl.classList.add('hidden');
}

export function isNotebookOpen() {
  return Boolean(modalEl && !modalEl.classList.contains('hidden'));
}
