# ARCHITECTURE — Synergy Tycoon

Jeu Tycoon HTML5 Canvas 2D + ES6 Modules natifs (zéro dépendance, zéro fichier média externe, limite stricte de 150 lignes par fichier JS).

## Fichiers Actuels

- `index.html` : Point d'entrée racine chargeant la feuille de style, le Canvas 2D et le module ES6 principal.
- `style.css` : Styles de l'interface HUD, des panneaux satiriques CorpoNet et de la mise en page responsive.
- `src/main.js` : Initialise le jeu, orchestre la boucle `requestAnimationFrame` (`deltaTime <= 0.05s`) et relie entrées, rendu et HUD. Exports : aucun (point d'entrée).
- `src/state.js` : Gère l'état global du joueur (rang, abonnés, argent, énergie, semaine, historique) et les constantes de paliers. Exports : `RANKS`, `createInitialState`, `getCurrentRank`, `getNextRank`, `syncRank`, `advanceWeek`, `drinkCoffee`.
- `src/canvas.js` : Dessine la scène procédurale du bureau évolutif et l'avatar animé sur le Canvas 2D. Exports : `resizeCanvas`, `renderScene`.
- `src/particles.js` : Gère le système de particules visuelles (réactions, vapeur de café, texte flottant) et le screen shake. Exports : `createParticleSystem`, `spawnBurst`, `spawnFloatText`, `triggerShake`, `spawnSteam`, `updateParticles`, `drawParticles`.
- `src/audio.js` : Synthétise les bruitages procéduraux via Web Audio API sans fichier audio externe. Exports : `playClick`, `playType`, `playViral`, `playCash`, `playLevelUp`, `playFlop`, `playAchievement`, `playVictoryFanfare`, `toggleMute`, `isMuted`.
- `src/hud.js` : Synchronise le DOM du HUD supérieur, les toasts et le fil CorpoNet avec l'état du jeu. Exports : `formatNum`, `initHud`, `updateHud`, `prependFeedPost`, `showToast`.
- `src/data/postOptions.js` : Définit les sujets, accroches, styles éditoriaux et curseurs disponibles dans le studio. Exports : `TOPICS`, `HOOKS`, `STYLES`, `SLIDERS`, `SLIDER_BUDGET`.
- `src/data/postBodies.js` : Stocke la bibliothèque de récits satiriques par sujet et les intros par style. Exports : `TOPIC_BODIES`, `STYLE_INTROS`.
- `src/data/postEndings.js` : Fournit les conclusions, buzzwords, P.S. humble-brag, hashtags et commentaires NPC. Exports : `STYLE_OUTROS`, `BUZZWORD_BURSTS`, `CRINGE_PS`, `EMOTION_BEATS`, `HASHTAGS`, `NPC_COMMENTS`.
- `src/postGenerator.js` : Assemble dynamiquement un post CorpoNet complet et lisible à partir de la combinaison choisie. Exports : `generatePost`.
- `src/composerUi.js` : Gère la modale du studio de rédaction (sélections + curseurs) et la modale de lecture complète d'un post. Exports : `initComposer`, `openComposer`, `closeComposer`, `isModalOpen`, `openPostReader`, `closeReader`.
- `src/data/synergies.js` : Définit la matrice cachée de synergies Sujet × Style × Curseurs, les bonus d'accroche et les 4 jurés satiriques. Exports : `TOPIC_SYNERGY`, `HOOK_STYLE_BONUS`, `JUDGES`.
- `src/scoring.js` : Évalue chaque post (/100, viralité, avis du jury, gains) et enregistre les combos découverts. Exports : `evaluatePost`.
- `src/postController.js` : Orchestre la publication d'un post et les vagues de particules virales sur le Canvas. Exports : `publishPost`, `tickViralWave`.
- `src/notebookUi.js` : Affiche la modale Carnet de Recettes & Analytics listant les combinaisons découvertes. Exports : `initNotebook`, `openNotebook`, `closeNotebook`, `isNotebookOpen`.
- `src/data/shopItems.js` : Liste les équipements/business à acheter et les membres d'équipe recrutables. Exports : `UPGRADES`, `TEAM_MEMBERS`.
- `src/shop.js` : Gère les achats, recrutements et le recalcul idempotent de tous les bonus du joueur. Exports : `recalcBonuses`, `buyUpgrade`, `hireMember`.
- `src/shopUi.js` : Gère la modale Boutique & Équipe à deux onglets. Exports : `initShopUi`, `openShop`, `closeShop`, `isShopOpen`.
- `src/officeDecor.js` : Dessine les 8 décors évolutifs de bureau (chambre CROUS → trône orbital) et les employés animés. Exports : `drawOfficeEnvironment`, `drawTeamMembers`.
- `src/data/events.js` : Fournit la rotation des tendances hebdomadaires et les dilemmes satiriques aléatoires. Exports : `pickWeeklyTrend`, `RANDOM_EVENTS`.
- `src/eventsUi.js` : Gère le changement de tendance et la modale interactive d'événements aléatoires. Exports : `initEventsUi`, `isEventOpen`, `updateWeeklyTrend`, `maybeTriggerEvent`.
- `src/storage.js` : Gère la sauvegarde automatique, le chargement, la réinitialisation et la Nouvelle Partie+ via `localStorage`. Exports : `saveGame`, `loadGame`, `clearSave`, `startNewGamePlus`.
- `src/victoryUi.js` : Gère les 8 succès de carrière, la modale Succès et la cérémonie de victoire Roi du Monde (Mode Infini / NG+). Exports : `ACHIEVEMENTS`, `initVictoryUi`, `checkAchievements`, `openVictoryModal`, `openTrophiesModal`, `closeTrophies`, `isEndgameModalOpen`.
