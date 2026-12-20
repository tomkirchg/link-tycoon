# ROADMAP — Synergy Tycoon (CorpoNet)

Objectif : Créer un jeu de gestion Tycoon satirique (~1h de boucle de gameplay) où le joueur part d'un simple étudiant pour devenir Roi du Monde en trouvant les meilleures combinaisons de posts corpo/IA sur le réseau fictif **CorpoNet**.

* [x] **Étape 1 : Fondation, Boucle Canvas 2D & Bureau Évolutif**
* Créer `index.html`, `style.css` et les modules de base (`main.js`, `state.js`, `canvas.js`, `particles.js`, `audio.js`, `hud.js`).
* Boucle `requestAnimationFrame` indépendante du framerate (`deltaTime <= 0.05s`), scène Canvas 2D procédurale animée (bureau étudiant, avatar qui tape, tasse de café, particules), audio Web Audio procédural et HUD fonctionnel avec action rapide de test.


* [x] **Étape 2 : Studio de Création de Posts & Bibliothèque Satirique**
* Implémenter le compositeur de posts (Sujet, Accroche, Ton/Style, 4 curseurs de dosage façon Game Dev Tycoon).
* Créer une large bibliothèque modulaire de fragments corpo/IA/humble-brag, hashtags et commentaires NPC pour afficher chaque post complet et lisible dans le fil **CorpoNet**.


* [x] **Étape 3 : Moteur de Scoring, Synergies Cachées & Carnet de Recettes**
* Calculer le score (note /100 + 4 avis de jurés satiriques), la portée virale et les revenus selon la matrice de synergies Sujet × Style × Curseurs.
* Enregistrer les combinaisons découvertes dans un Carnet d'Analytics et animer la viralité en temps réel sur le Canvas (flots de réactions, screen shake, sons).


* [x] **Étape 4 : Progression (Étudiant → Roi du Monde), Boutique & Équipe**
* Ajouter les 8 paliers de carrière avec transformation visuelle du décor Canvas (chambre étudiante → open space → penthouse → trône mondial).
* Implémenter la boutique (matériel, IA, offres de monétisation) et le recrutement d'employés animés dans le bureau (stagiaire, ghostwriter, bot farm, directeur synergie).


* [x] **Étape 5 : Tendances, Événements Aléatoires & Sauvegarde (~1h)**
* Ajouter les tendances hebdomadaires de l'algorithme, les événements/dilemmes satiriques (bad buzz, podcast, partenariat douteux) et la gestion d'énergie/café.
* Intégrer la sauvegarde/chargement `localStorage` et calibrer la courbe de progression pour ~1 heure de jeu.


* [x] **Étape 6 : Fin de Partie "Roi du Monde", Polish & Audit Final**
* Implémenter l'écran de victoire "Roi du Monde", le bilan de carrière, les succès et le mode Infini.
* Peaufiner le game feel (audio, animations, équilibrage) et vérifier l'absence totale d'erreurs console.


* [x] **Étape 7 : Refonte UI & Intégration Immersive**
* Harmoniser l'interface avec l'esthétique de l'arrière-plan Canvas (supprimer les fonds blancs trop contrastés au profit de panneaux sombres/translucides, de teintes adaptées à l'ambiance du bureau et de bordures subtiles).
* Renforcer l'immersion visuelle en unifiant la palette de couleurs, la typographie et les transitions entre le HUD, le fil **CorpoNet** et la scène animée.


* [ ] **Étape 8 : Traduction Anglaise & Sélecteur de Langue (FR / EN)** *(Système i18n, sélecteur FR/EN & `TRANSLATION_GUIDE.md` prêts — reste à traduire `locales/en/*.json`)*
* [x] Externaliser les textes dans un système i18n (`src/i18n.js`, `locales/fr/*.json`, `locales/en/*.json`) et ajouter un sélecteur de langue FR / EN immédiatement accessible dans le HUD et le menu, avec mise à jour dynamique sans rechargement et mémorisation dans `localStorage`.
* [ ] Traduire les 9 fichiers de `locales/en/*.json` en anglais en suivant `TRANSLATION_GUIDE.md` (conserver le ton parodique).


* [ ] **Étape 9 : Préparation & Éléments de la Page itch.io**
* Générer les visuels promotionnels requis par itch.io (jaquette 630×500, bannière, fond de page, captures d'écran et GIFs de gameplay). Les visuels doivent être impérativement en accord total avec l'esthétique du reste du jeu.
* Rédiger la présentation bilingue (FR/EN) de la page (pitch, fonctionnalités clés, tags, crédits) et préparer l'archive web prête à être hébergée.