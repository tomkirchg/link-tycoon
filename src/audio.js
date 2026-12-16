import { onAudioStateChange, initAudioLifecycle } from './audioCore.js';
import { setMusicActive, setMusicContext, isMusicRunning } from './audioMusic.js';

export {
  getAudioGraph, getNoiseBuffers, isMuted, isMusicMuted,
  unlockAudio, toggleMute, toggleMusic, duckMusic,
} from './audioCore.js';

export {
  playClick, playHover, playType, playCoffee, playBubblePop, playBugSquash,
  playSparkHit, playSliderTick, playJudgeReveal, playViral, playCash,
  playLevelUp, playFlop, playAchievement, playVictoryFanfare, playClash,
} from './audioSfx.js';

export { setMusicActive, setMusicContext, isMusicRunning };
export function updateMusicContext(rankIndex, isDrafting, streak) {
  setMusicContext(rankIndex, isDrafting, streak);
}

onAudioStateChange(setMusicActive);
initAudioLifecycle();
