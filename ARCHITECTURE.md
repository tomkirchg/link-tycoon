# ARCHITECTURE — Synergy Tycoon (CorpoNet)

Jeu Tycoon HTML5 Canvas 2D + ES6 Modules natifs (zéro dépendance, zéro bundler, audio Web Audio API 100 % procédural, artworks illustrés locaux dans `assets/art/`, limite stricte de 150 lignes par fichier JS).

## Fichiers Racine & Styles

- `index.html` : Point d'entrée racine chargeant les feuilles de style, le Canvas 2D, la barre de statut CorpoNet, le dock d'actions et les 9 modales accessibles.
- `style.css` : Design système sombre translucide adaptatif par rang (variables dynamiques `--bg`/`--chrome`/`--panel`/`--modal`/`--accent`/`--accent-glow`, HUD/dock givrés, vignette d'intégration Canvas, chiffres `tabular-nums`, scrollbars sombres, toasts, responsive).
- `styles/feed.css` : Styles verre sombre givré du fil CorpoNet, cartes de posts vérifiées, rubans de score, sparkline SVG, bandeaux Tendance/Patch/Rival/Contrat et transitions fluides par rang.
- `styles/modals.css` : Cadre unifié de modales verre sombre à en-tête/pied figés, compositeur par cartes, console de mixage, révélation du jury avec portraits, boutique, carnet et couronnement NG+.
- `assets/art/` : 8 décors de bureaux illustrés (`offices/rank0..7.jpg`), 4 portraits satiriques de jurés (`judges/{growth,algo,drh,ex}.jpg`) et blason héraldique (`emblem_corponet.jpg`).

## Boucle Principale & Entrées

- `src/main.js` : Initialise le jeu, orchestre la boucle `requestAnimationFrame` (`dt <= 0.05s`) et relie état, rendu, audio, événements et sauvegarde différée. Exports : aucun (point d'entrée).
- `src/input.js` : Attache les raccourcis clavier (`Espace`, `C`, `M`, `N`/`B`, `Échap`, `Entrée`), le resize débouclé par rAF et le flush de sauvegarde sur `pagehide`/`visibilitychange`. Exports : `bindGlobalInputs`.

## État, Économie & Sauvegarde

- `src/state.js` : État global (8 rangs avec loyer, crédibilité/shadowban, surdose caféine, grève sur découvert, historique abonnés, doctrines NG+). Exports : `RANKS`, `createInitialState`, `getCurrentRank`, `getNextRank`, `getCoffeeCost`, `getWeeklyNet`, `syncRank`, `advanceWeek`, `drinkCoffee`.
- `src/storage.js` : Sauvegarde versionnée (`SAVE_VERSION = 2`), migration, assainissement strict, backup roulant, verrou `saveLocked` anti-résurrection sur Reset/NG+. Exports : `SAVE_VERSION`, `migrateSave`, `sanitizeState`, `saveGame`, `scheduleSave`, `flushSave`, `loadGame`, `clearSave`, `startNewGamePlus`.
- `src/shop.js` : Achats d'équipements, recrutement, licenciement (`fireMember`, remboursement 25 %) et recalcul des bonus/salaires/doctrines. Exports : `recalcBonuses`, `buyUpgrade`, `hireMember`, `fireMember`.
- `src/rivals.js` : 7 boss rivaux nommés localisés avec conditions de duel (`twistLabel`, `checkTwist`), déclenchement à 75 % et résolution de clash. Exports : `RIVALS`, `localizeRival`, `getCurrentRival`, `checkRivalClashTrigger`, `resolveRivalClash`.
- `src/contracts.js` : Contrats sponsors localisés débloqués par crédibilité (≥ 55) avec récompenses scalées, validation sur publication et refus propre. Exports : `getContractSponsor`, `getContractRequirement`, `maybeSpawnContract`, `checkContractCompletion`, `declineContract`.

## Création, Rédaction & Scoring

- `src/postGenerator.js` : Assemble dynamiquement un post CorpoNet sans répétition immédiate. Exports : `generatePost`.
- `src/scoring.js` : Moteur de scoring basé sur la déduction (formats Hot Take / Standard / Méga-Thread, Stage 3 Polish vs CTA, Shadowban, Patch Algo, Doctrines, bugs manqués). Exports : `evaluatePost`.
- `src/scoringFeedback.js` : Paliers viraux, 4 avis de jurés, indices directionnels fusionnés (`⬆️`/`⬇️`/`🎯`), effets Patch/Doctrine, stats succès et Carnet. Exports : `getViralTier`, `buildReviews`, `buildSliderHints`, `evaluatePatchEffect`, `evaluateDoctrineEffect`, `recordDiscovery`, `recordPostStats`.
- `src/postDraft.js` : Rédaction temporisée en 1 ou 3 étapes façon Game Dev Tycoon, Mode Crunch, bulles spatialisées, grève équipe et expiration des bugs. Exports : `getDraftProgress`, `startDraft`, `applyStageSliders`, `toggleDraftCrunch`, `boostDraft`, `tickDraft`.
- `src/draftTargets.js` : Cibles interactives cliquables durant la rédaction (orbes rouges Bugs/Typos et orbes dorées Étincelles avec combo Flow ×3 et fenêtre de grâce). Exports : `tickDraftTargets`, `hitDraftTarget`, `expireStageBugs`.
- `src/postController.js` : Finalise un post (scoring, contrats, clashs, vague virale), plafonne le fil à 18 posts et ouvre la révélation du jury après 850 ms (annulable). Exports : `finalizePost`, `tickViralWave`, `cancelPendingReader`.

## Rendu Canvas 2D, Éclairage & Effets

- `src/canvas.js` : Orchestrateur de rendu 2D en couches (décor, équipe arrière, héros/bureau, équipe avant, éclairage, particules, Draft HUD, overlays FX et badge de bureau). Exports : `resizeCanvas`, `renderScene`, `getMugAnchor`, `triggerRankUpFx`.
- `src/artLoader.js` : Précharge les 8 décors illustrés, les 4 portraits de jurés et le blason CorpoNet avec recadrage aspect-fill sans allocation. Exports : `getOfficeArt`, `getEmblemArt`, `getCoverTransform`, `drawCoverImage`.
- `src/officeDecor.js` : Affiche les décors illustrés avec fondu enchaîné entre rangs et surcouches animées calibrées (pluie, néon, skyline clippée, lustre, Terre orbitale). Exports : `drawOfficeEnvironment`.
- `src/officeProps.js` : Repli procédural complet des 8 bureaux si les artworks sont encore en chargement. Exports : `drawProceduralOffice`, `drawRankProps`.
- `src/avatarRenderer.js` : Dessine le bureau 3/4 en perspective, le fauteuil, les jambes/chaussures et le héros cel-shaded expressif avec bras articulés, micro-AO et tenues évolutives. Exports : `drawAvatarAndDesk`, `getDeskWidth`, `getMugAnchor`.
- `src/deskPropsRenderer.js` : Dessine les 8 équipements achetés sans collision avec micro-AO et cache bitmask. Exports : `getOwnedMask`, `drawFloorRinglight`, `drawDeskUpgrades`.
- `src/teamRenderer.js` : Positionne les 8 employés au sol avec mini-bureaux 3/4, chaises, ombres AO et tri de profondeur Y (`0.78×` arrière / `0.98×` avant). Exports : `getTeamSlotCoords`, `drawBackTeam`, `drawFrontTeam`.
- `src/teamArchetypes.js` : Silhouettes cel-shaded distinctes des 8 profils avec rim-lighting adaptatif (incluant rack serveur fixe `botfarm` et ballon yoga `cho`). Exports : `drawBotFarm`, `drawChoBallAndLegs`, `drawArchetypeUpper`, `drawArchetypeArmsAndProp`.
- `src/lighting.js` : Ombres de contact elliptiques cachées, rayons lumineux de fenêtre, particules de poussière, lueur d'écran et vignette cinématique réactive. Exports : `drawAtmosphericLighting`, `drawDeskContactShadows`, `drawDeskDynamicGlow`, `drawCinematicVignette`.
- `src/particles.js` : Moteur de particules à pools pré-alloués et curseurs circulaires (sprites HiDPI, pièces/étoiles vectorielles, ondes de choc, vapeur café bicolore haute visibilité). Exports : `createParticleSystem`, `spawnBurst`, `spawnFloatText`, `spawnDevBubble`, `triggerShake`, `spawnSteam`, `spawnShockwave`, `updateParticles`, `drawParticles`.
- `src/draftHud.js` : HUD de rédaction givré sur Canvas avec barre scintillante, badges Qualité/Hype/Flow dynamiques et sous-pilule d'aide haute lisibilité. Exports : `drawDraftHud`.
- `src/fxOverlay.js` : Rendu haute visibilité des cibles Bugs/Étincelles et cérémonie théâtrale de montée de rang (voile, rayons dorés, blason élastique, confettis 3D). Exports : `triggerRankUpFx`, `drawFxOverlay`.

## Audio Procédural Web Audio API

- `src/audioCore.js` : Graphe de bus (`sfxBus`/`musicBus` → `masterGain` → `DynamicsCompressor`), buffers de bruit cachés, `duckMusic`, persistance mute et cycle `visibilitychange`. Exports : `getAudioGraph`, `getNoiseBuffers`, `unlockAudio`, `duckMusic`, `toggleMute`, `isMuted`, `toggleMusic`, `isMusicMuted`, `onAudioStateChange`, `initAudioLifecycle`.
- `src/audioSfx.js` : 16 bruitages procéduraux spatialisés (clavier mécanique, espresso, pops/bugs/étincelles stéréo, ticks console, révélation jury, fanfares) avec sécurité anti-blocage de voix. Exports : `playClick`, `playHover`, `playType`, `playCoffee`, `playBubblePop`, `playBugSquash`, `playSparkHit`, `playSliderTick`, `playJudgeReveal`, `playViral`, `playCash`, `playLevelUp`, `playFlop`, `playAchievement`, `playVictoryFanfare`, `playClash`.
- `src/audioMusic.js` : Bande-son adaptative procédurale (lo-fi → indie synth → synthwave orbital) évoluant selon le rang et la rédaction active. Exports : `setMusicContext`, `setMusicActive`, `isMusicRunning`.
- `src/audio.js` : Façade publique acyclique réexportant le cœur audio, les 16 SFX et le contrôle musical. Exports : `getAudioGraph`, `unlockAudio`, `toggleMute`, `isMuted`, `toggleMusic`, `isMusicMuted`, `updateMusicContext` + les 16 SFX.

## Internationalisation (`i18n` & `locales/`)

- `src/i18n.js` : Moteur i18n natif préchargeant les 9 namespaces JSON (`fr`/`en`) avec repli `fr`, interpolation `{var}`, synchronisation DOM (`data-i18n*`), événements de changement et persistance `localStorage`. Exports : `getLang`, `getSupportedLangs`, `tRaw`, `t`, `applyDomTranslations`, `onLangChange`, `setLang`, `toggleLang`, `initI18n`.
- `locales/fr/*.json` : Source française externalisée découpée en 9 fichiers thématiques (`ui.json`, `world.json`, `shop.json`, `posts_options.json`, `posts_bodies_1.json`, `posts_bodies_2.json`, `posts_endings.json`, `events.json`, `npc.json`).
- `locales/en/*.json` : Miroir prêt à traduire en anglais (structure identique à `locales/fr/`).
- `TRANSLATION_GUIDE.md` : Manuel pas à pas non-technique dédié à l'agent traducteur FR → EN (règles JSON, variables `{...}`, glossaire satirique et checklist des 9 fichiers).

## Interface Utilisateur (UI/UX)

- `src/uiTheme.js` : Palettes sombres translucides adaptées à chacun des 8 bureaux illustrés et police unifiée Canvas/DOM. Exports : `UI_FONT_FAMILY`, `getRankTheme`, `applyRankTheme`.
- `src/uiJuice.js` : Formatage numérique, compteurs odomètre, popups `+Δ`, sparkline SVG à ligne médiane, gestion modale accessible avec focus (`setModalOpen`) et cartes du fil localisées. Exports : `formatNum`, `buildVerifiedSvg`, `animateCounter`, `spawnStatDelta`, `renderSparkline`, `setModalOpen`, `buildFeedCard`, `bindBackdropClose`.
- `src/worldStripUi.js` : Onboarding interactif et bandeaux monde (Tendance, Patch Algo, Doctrine/Bonus, Rival/Clash, Contrat sponsor, Sparkline) synchronisés sur la langue active. Exports : `resetWorldStripCache`, `updateOnboarding`, `syncWorldStrip`.
- `src/hud.js` : Synchronisation DOM sans thrashing du HUD supérieur, sélecteur de langue FR/EN, badges du dock, reconstruction du fil (`rebuildFeed`), modale de confirmation in-theme et refus de contrat. Exports : `formatNum`, `resetHudCache`, `initHud`, `updateHud`, `prependFeedPost`, `rebuildFeed`, `showToast`, `openConfirmModal`, `closeConfirmModal`, `isConfirmModalOpen`.
- `src/composerUi.js` : Compositeur visuel par cartes localisé avec rafraîchissement dynamique (`refreshComposer`). Exports : `initComposer`, `openComposer`, `refreshComposer`, `closeComposer`, `isModalOpen`, `openPostReader`, `closeReader`.
- `src/stageModalUi.js` : Console de mixage 3 étapes localisée avec flèches de déduction, broches dorées, barre tir à la corde Stage 3 et Mode Crunch. Exports : `initStageModal`, `confirmStage`, `openStageModal`, `refreshStageModal`, `closeStageModal`, `isStageModalOpen`.
- `src/juryRevealUi.js` : Modale de verdict localisée façon Game Dev Tycoon avec jauge animée, portraits de jurés et rafraîchissement à chaud. Exports : `initReader`, `openPostReader`, `refreshReader`, `closeReader`, `isReaderOpen`.
- `src/notebookUi.js` : Carnet de Recettes filtrable localisé avec mini-barres visuelles et bouton Réutiliser en 1 clic. Exports : `initNotebook`, `openNotebook`, `refreshNotebook`, `closeNotebook`, `isNotebookOpen`.
- `src/shopUi.js` : Boutique & Équipe à onglets localisée avec badges d'accessibilité, salaires/crédibilité, licenciement et garde-fou découvert. Exports : `initShopUi`, `openShop`, `refreshShop`, `closeShop`, `isShopOpen`.
- `src/eventsUi.js` : Modale d'événements urgents CorpoNet localisée avec choix vérifiés (`canAfford`), tags FR/EN et mise à jour de tendance. Exports : `initEventsUi`, `isEventOpen`, `refreshEventModal`, `updateWeeklyTrend`, `maybeTriggerEvent`.
- `src/victoryUi.js` : 14 succès de carrière, modale Trophées (avec sélecteur FR/EN intégré) et cérémonie de couronnement Roi du Monde avec doctrines NG+. Exports : `ACHIEVEMENTS`, `initVictoryUi`, `checkAchievements`, `openVictoryModal`, `openTrophiesModal`, `refreshEndgameModals`, `closeTrophies`, `isEndgameModalOpen`.

## Données Satiriques (`src/data/`)

- `src/data/postOptions.js` : 3 formats de post, 16 sujets, 16 accroches, 6 styles, curseurs et 3 étapes adossés à `i18n.js` par getters dynamiques. Exports : `POST_FORMATS`, `getPostFormat`, `TOPICS`, `HOOKS`, `STYLES`, `SLIDERS`, `getStageStepNames`, `DRAFT_STAGES`.
- `src/data/doctrines.js` : Source unique de vérité des 3 doctrines Prestige NG+ (textes via `i18n.js`). Exports : `DOCTRINES`, `getDoctrine`, `normalizeDoctrineId`.
- `src/data/synergies.js` : Matrice cachée Sujet × Style × Curseurs, bonus d'accroches et 4 jurés localisés. Exports : `TOPIC_SYNERGY`, `HOOK_STYLE_BONUS`, `JUDGES`.
- `src/data/shopItems.js` : 8 équipements et 8 spécialistes recrutables avec salaires, crédibilité et textes dynamiques `i18n.js`. Exports : `UPGRADES`, `TEAM_MEMBERS`.
- `src/data/events.js` : 8 Patchs Algo, 16 événements aléatoires bornés et 5 suites différées adossés à `locales/*/events.json`. Exports : `ALGO_PATCHES`, `getTrendLabel`, `getAlgoPatch`, `pickWeeklyTrend`, `pickAlgoPatch`, `resolveFollowUp`, `RANDOM_EVENTS`.

## Distribution & Kit itch.io

- `game-release.zip` : Archive web prête à déployer sur itch.io (`index.html` à la racine, styles, `src/`, `assets/`, `locales/`, sans aucun fichier de développement ni `itchio/`).
- `itchio/` : Kit promotionnel cohérent avec la direction artistique du jeu : jaquette (`cover_630x500.png`), bannière (`banner_960x360.png`), fond de page (`background_1920x1080.jpg`), 5 captures 1280×720 (`screenshots/`), 2 GIFs de gameplay optimisés < 2 Mo (`gifs/`) et fiche bilingue FR/EN prête à publier (`PAGE_ITCHIO.md`).

