# ROADMAP — Synergy Tycoon (CorpoNet)

Objectif : Créer un jeu de gestion Tycoon satirique (~1h de boucle de gameplay) où le joueur part d'un simple étudiant pour devenir Roi du Monde en trouvant les meilleures combinaisons de posts corpo/IA sur le réseau fictif **CorpoNet**.

- [x] **Étape 1 : Fondation, Boucle Canvas 2D & Bureau Évolutif**
  - Créer `index.html`, `style.css` et les modules de base (`main.js`, `state.js`, `canvas.js`, `particles.js`, `audio.js`, `hud.js`).
  - Boucle `requestAnimationFrame` indépendante du framerate (`deltaTime <= 0.05s`), scène Canvas 2D procédurale animée (bureau étudiant, avatar qui tape, tasse de café, particules), audio Web Audio procédural et HUD fonctionnel avec action rapide de test.

- [x] **Étape 2 : Studio de Création de Posts & Bibliothèque Satirique**
  - Implémenter le compositeur de posts (Sujet, Accroche, Ton/Style, 4 curseurs de dosage façon Game Dev Tycoon).
  - Créer une large bibliothèque modulaire de fragments corpo/IA/humble-brag, hashtags et commentaires NPC pour afficher chaque post complet et lisible dans le fil **CorpoNet**.

- [x] **Étape 3 : Moteur de Scoring, Synergies Cachées & Carnet de Recettes**
  - Calculer le score (note /100 + 4 avis de jurés satiriques), la portée virale et les revenus selon la matrice de synergies Sujet × Style × Curseurs.
  - Enregistrer les combinaisons découvertes dans un Carnet d'Analytics et animer la viralité en temps réel sur le Canvas (flots de réactions, screen shake, sons).

- [x] **Étape 4 : Progression (Étudiant → Roi du Monde), Boutique & Équipe**
  - Ajouter les 8 paliers de carrière avec transformation visuelle du décor Canvas (chambre étudiante → open space → penthouse → trône mondial).
  - Implémenter la boutique (matériel, IA, offres de monétisation) et le recrutement d'employés animés dans le bureau (stagiaire, ghostwriter, bot farm, directeur synergie).

- [ ] **Étape 5 : Tendances, Événements Aléatoires & Sauvegarde (~1h)**
  - Ajouter les tendances hebdomadaires de l'algorithme, les événements/dilemmes satiriques (bad buzz, podcast, partenariat douteux) et la gestion d'énergie/café.
  - Intégrer la sauvegarde/chargement `localStorage` et calibrer la courbe de progression pour ~1 heure de jeu.

- [ ] **Étape 6 : Fin de Partie "Roi du Monde", Polish & Audit Final**
  - Implémenter l'écran de victoire "Roi du Monde", le bilan de carrière, les succès et le mode Infini.
  - Peaufiner le game feel (audio, animations, équilibrage) et vérifier l'absence totale d'erreurs console.
