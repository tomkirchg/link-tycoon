# ARCHITECTURE — Synergy Tycoon

Jeu Tycoon HTML5 Canvas 2D + ES6 Modules natifs (zéro dépendance, zéro fichier média externe, limite stricte de 150 lignes par fichier JS).

## Fichiers Actuels

- `index.html` : Point d'entrée racine chargeant la feuille de style, le Canvas 2D et le module ES6 principal.
- `style.css` : Styles de l'interface HUD, des panneaux satiriques CorpoNet et de la mise en page responsive.
- `src/main.js` : Initialise le jeu, orchestre la boucle `requestAnimationFrame` (`deltaTime <= 0.05s`) et relie entrées, rendu et HUD. Exports : aucun (point d'entrée).
- `src/state.js` : Gère l'état global du joueur (rang, abonnés, argent, énergie, semaine, historique) et les constantes de paliers. Exports : `RANKS`, `createInitialState`, `getCurrentRank`, `getNextRank`, `syncRank`, `advanceWeek`, `drinkCoffee`.
- `src/canvas.js` : Dessine la scène procédurale du bureau évolutif et l'avatar animé sur le Canvas 2D. Exports : `resizeCanvas`, `renderScene`.
- `src/particles.js` : Gère le système de particules visuelles (réactions, vapeur de café, texte flottant) et le screen shake. Exports : `createParticleSystem`, `spawnBurst`, `spawnFloatText`, `triggerShake`, `spawnSteam`, `updateParticles`, `drawParticles`.
- `src/audio.js` : Synthétise les bruitages procéduraux via Web Audio API sans fichier audio externe. Exports : `playClick`, `playType`, `playViral`, `playCash`, `playLevelUp`, `toggleMute`, `isMuted`.
- `src/hud.js` : Synchronise le DOM du HUD supérieur, les toasts et le fil CorpoNet avec l'état du jeu. Exports : `formatNum`, `initHud`, `updateHud`, `prependFeedPost`, `showToast`.
