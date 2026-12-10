# Règles du Projet & Gouvernance (Économie de Contexte)

## 1. Stack Technique
- Langage : JavaScript ES6+ (Modules natifs `import/export`), HTML5, CSS3.
- Rendu : HTML5 Canvas 2D (zéro framework lourd, zéro bundler sauf demande explicite).
- Audio : Web Audio API procédurale uniquement (aucun fichier `.mp3`/`.wav`).

## 2. Contraintes d'Architecture & Tokens
- **Taille maximale :** Aucun fichier JS ne doit dépasser **150 lignes**. Si un fichier grandit, divise-le immédiatement.
- **Lecture ciblée :** Ne lis jamais tout le projet. Lis uniquement `ARCHITECTURE.md`, `ROADMAP.md` et le fichier précis que tu dois modifier.
- **Réponses concises :** Ne réécris jamais un fichier complet dans le chat. Applique des modifications ciblées et limite tes explications à 2 lignes maximum.

## 3. Protocole d'Autonomie (Boucle de travail)
Lorsque tu développes le jeu :
1. Consulte `ROADMAP.md` et prends la prochaine tâche non cochée `[ ]`.
2. Implémente uniquement cette tâche en respectant les skills du dossier `.agent/skills/`.
3. Lance le jeu et vérifie l'absence d'erreurs console (via le skill `game-loop-tester`).
4. Coche la tâche `[x]` dans `ROADMAP.md` et mets à jour `ARCHITECTURE.md` (nouveaux fichiers/fonctions).
5. Propose un `/compact` avant d'attaquer la tâche suivante.