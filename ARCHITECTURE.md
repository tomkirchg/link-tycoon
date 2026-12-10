# ARCHITECTURE — Synergy Tycoon

Jeu Tycoon HTML5 Canvas 2D + ES6 Modules natifs (zéro dépendance, zéro fichier média externe, limite stricte de 150 lignes par fichier JS).

## Fichiers Actuels

- `index.html` : Point d'entrée racine chargeant la feuille de style, le Canvas 2D et le module ES6 principal.
- `style.css` : Styles de l'interface HUD, des panneaux satiriques CorpoNet et de la mise en page responsive.
- `src/main.js` : Initialise le jeu, orchestre la boucle `requestAnimationFrame` (`deltaTime <= 0.05s`) et relie entrées, rendu et HUD. Exports : aucun (point d'entrée).
- `src/state.js` : Gère l'état global du joueur (rang, abonnés, argent, énergie, semaine, historique) et les constantes de paliers. Exports : `RANKS`, `createInitialState`, `getCurrentRank`, `getNextRank`, `syncRank`, `advanceWeek`, `drinkCoffee`.
- `src/canvas.js` : Dessine la scène procédurale du bureau évolutif et l'avatar animé sur le Canvas 2D. Exports : `resizeCanvas`, `renderScene`.
- `src/particles.js` : Système de particules optimisé (cache sprites offscreen, plafonds stricts, swap-remove O(1), bulles de rédaction GDT, screen shake). Exports : `createParticleSystem`, `spawnBurst`, `spawnFloatText`, `spawnDevBubble`, `triggerShake`, `spawnSteam`, `updateParticles`, `drawParticles`.
- `src/audio.js` : Synthétise les bruitages procéduraux via Web Audio API sans fichier audio externe. Exports : `playClick`, `playType`, `playBubblePop`, `playViral`, `playCash`, `playLevelUp`, `playFlop`, `playAchievement`, `playVictoryFanfare`, `toggleMute`, `isMuted`.
- `src/hud.js` : Synchronise le DOM du HUD supérieur (sans spoiler les prochains rangs), le thème d'accentuation, les toasts et le fil CorpoNet. Exports : `formatNum`, `initHud`, `updateHud`, `prependFeedPost`, `showToast`.
- `src/data/postOptions.js` : Définit 16 sujets, 16 accroches, 6 styles éditoriaux, curseurs et les 3 étapes de rédaction. Exports : `TOPICS`, `HOOKS`, `STYLES`, `SLIDERS`, `SLIDER_BUDGET`, `DRAFT_STAGES`.
- `src/data/postBodies.js` : Stocke 48 récits satiriques (8 premiers sujets) et 24 intros variées par style. Exports : `TOPIC_BODIES`, `STYLE_INTROS`.
- `src/data/postBodiesExtra.js` : Stocke 48 récits satiriques supplémentaires (8 sujets additionnels), fausses citations philosophiques et leçons B2B. Exports : `TOPIC_BODIES_EXTRA`, `FAKE_QUOTES`, `B2B_LESSONS`.
- `src/data/postEndings.js` : Fournit 24 conclusions par style, 10 bursts de buzzwords, 10 P.S. humble-brag, 10 touches émotionnelles et les hashtags des 16 sujets. Exports : `STYLE_OUTROS`, `BUZZWORD_BURSTS`, `CRINGE_PS`, `EMOTION_BEATS`, `HASHTAGS`.
- `src/data/npcComments.js` : Bibliothèque de 22 archétypes satiriques de commentateurs CorpoNet. Exports : `NPC_COMMENTS`.
- `src/postGenerator.js` : Assemble dynamiquement un post CorpoNet sans répétition immédiate à partir de millions de combinaisons possibles. Exports : `generatePost`.
- `src/composerUi.js` : Gère la modale de concept (Sujet, Accroche, Style, aperçu combos, explorateur de combos inédits) et la modale de lecture. Exports : `initComposer`, `openComposer`, `closeComposer`, `isModalOpen`, `openPostReader`, `closeReader`.
- `src/stageModalUi.js` : Gère la modale compacte des 3 étapes de curseurs façon Game Dev Tycoon (2 curseurs par étape + chargement recette). Exports : `initStageModal`, `confirmStage`, `openStageModal`, `closeStageModal`, `isStageModalOpen`.
- `src/data/synergies.js` : Définit la matrice cachée de synergies Sujet × Style × Curseurs, les bonus d'accroche et les 4 jurés satiriques. Exports : `TOPIC_SYNERGY`, `HOOK_STYLE_BONUS`, `JUDGES`.
- `src/scoring.js` : Évalue chaque post (/100, viralité, fatigue algo, série, bonus rédaction/équipe, avis du jury, gains) et enregistre les combos découverts. Exports : `evaluatePost`.
- `src/postDraft.js` : Gère la rédaction temporisée en 3 étapes façon Game Dev Tycoon (bulles Qualité/Hype, pause par étape). Exports : `getTeamSlots`, `getDraftProgress`, `startDraft`, `applyStageSliders`, `boostDraft`, `tickDraft`.
- `src/draftHud.js` : Dessine le HUD de progression 3 segments et les compteurs Qualité/Hype sur le Canvas. Exports : `drawDraftHud`.
- `src/postController.js` : Finalise la publication d'un post rédigé et gère les vagues de particules virales. Exports : `finalizePost`, `tickViralWave`.
- `src/notebookUi.js` : Affiche la modale Carnet de Recettes & Analytics listant les combinaisons découvertes. Exports : `initNotebook`, `openNotebook`, `closeNotebook`, `isNotebookOpen`.
- `src/data/shopItems.js` : Liste les équipements/business à acheter et les membres d'équipe recrutables (avec spécialités de rédaction). Exports : `UPGRADES`, `TEAM_MEMBERS`.
- `src/shop.js` : Gère les achats, recrutements et le recalcul idempotent de tous les bonus du joueur. Exports : `recalcBonuses`, `buyUpgrade`, `hireMember`.
- `src/shopUi.js` : Gère la modale Boutique & Équipe à deux onglets. Exports : `initShopUi`, `openShop`, `closeShop`, `isShopOpen`.
- `src/officeDecor.js` : Dessine les 8 ambiances architecturales distinctes (fenêtres, vistas météo/villes/espace) et les employés animés. Exports : `drawOfficeEnvironment`, `drawTeamMembers`.
- `src/officeProps.js` : Dessine les accessoires et mobiliers emblématiques propres à chacun des 8 rangs. Exports : `drawRankProps`.
- `src/data/events.js` : Fournit la rotation des tendances hebdomadaires et les dilemmes satiriques aléatoires. Exports : `pickWeeklyTrend`, `RANDOM_EVENTS`.
- `src/eventsUi.js` : Gère le changement de tendance et la modale interactive d'événements aléatoires. Exports : `initEventsUi`, `isEventOpen`, `updateWeeklyTrend`, `maybeTriggerEvent`.
- `src/storage.js` : Gère la sauvegarde automatique, le chargement, la réinitialisation et la Nouvelle Partie+ via `localStorage`. Exports : `saveGame`, `loadGame`, `clearSave`, `startNewGamePlus`.
- `src/victoryUi.js` : Gère les 8 succès de carrière (rangs futurs masqués avant déblocage), la modale Succès et la cérémonie de victoire. Exports : `ACHIEVEMENTS`, `initVictoryUi`, `checkAchievements`, `openVictoryModal`, `openTrophiesModal`, `closeTrophies`, `isEndgameModalOpen`.
