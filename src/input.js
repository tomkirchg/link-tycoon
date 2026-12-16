import { unlockAudio, toggleMute, toggleMusic, updateMusicContext } from './audio.js';
import { closeComposer, isModalOpen } from './composerUi.js';
import { closeReader, isReaderOpen } from './juryRevealUi.js';
import { confirmStage, isStageModalOpen } from './stageModalUi.js';
import { closeNotebook, isNotebookOpen } from './notebookUi.js';
import { closeShop, isShopOpen } from './shopUi.js';
import { isEventOpen } from './eventsUi.js';
import { closeTrophies, isEndgameModalOpen } from './victoryUi.js';
import { closeConfirmModal, isConfirmModalOpen, updateHud } from './hud.js';
import { flushSave } from './storage.js';

export function bindGlobalInputs(state, canvas, handlers) {
  let resizeRaf = 0;
  canvas.addEventListener('click', handlers.onCanvasClick);

  window.addEventListener('keydown', (e) => {
    unlockAudio();
    if (isEventOpen()) return;
    if (isStageModalOpen()) {
      if (e.key === 'Enter') { e.preventDefault(); confirmStage(); }
      return;
    }
    if (e.key === 'Escape') {
      closeComposer(); closeReader(); closeNotebook(); closeShop(); closeTrophies(); closeConfirmModal();
      return;
    }
    if (isConfirmModalOpen() || isModalOpen() || isReaderOpen() || isNotebookOpen() || isShopOpen() || isEndgameModalOpen()) return;
    if (e.code === 'Space') { e.preventDefault(); handlers.onWrite(); }
    else if (e.key === 'c' || e.key === 'C') handlers.onCoffee();
    else if (e.key === 'm' || e.key === 'M') { toggleMute(); updateHud(state); }
    else if (e.key === 'b' || e.key === 'B' || e.key === 'n' || e.key === 'N') {
      toggleMusic();
      updateMusicContext(state.rankIndex, Boolean(state.activeDraft), state.algoStreak || 0);
      updateHud(state);
    }
  });

  window.addEventListener('resize', () => {
    if (resizeRaf) cancelAnimationFrame(resizeRaf);
    resizeRaf = requestAnimationFrame(handlers.onResize);
  });

  window.addEventListener('pagehide', () => flushSave(state));
  document.addEventListener('visibilitychange', () => { if (document.hidden) flushSave(state); });
}
