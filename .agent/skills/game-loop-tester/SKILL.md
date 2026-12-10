---
name: game-loop-tester
description: Exécuter après chaque fonctionnalité implémentée pour valider le fonctionnement du jeu avant de cocher une étape dans ROADMAP.md.
---

# Validation Rapide de Boucle de Jeu

Avant de déclarer une étape terminée, vérifie ces 4 points critiques :

1. **Indépendance du framerate :** Le mouvement et la physique utilisent obligatoirement `deltaTime` (plafonné à `0.05s` max pour éviter les sauts lors d'un changement d'onglet).
2. **Cycle de vie :** Tous les écouteurs clavier/souris sont attachés proprement et les entités détruites sont retirées des tableaux pour éviter les fuites mémoire.
3. **Test d'exécution :** Ouvre la page dans le navigateur intégré d'Antigravity, simule une interaction de base et vérifie que la console ne remonte **aucune erreur JS**.
4. **État jouable :** Le jeu doit toujours rester compilable et jouable à la fin de chaque étape (pas de code laissé à moitié écrit).