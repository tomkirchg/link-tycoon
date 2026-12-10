---
name: context-guard
description: Appliquer systématiquement avant et après toute création ou modification de code pour garantir une consommation minimale de tokens et une architecture propre.
---

# Garde-fou de Contexte

1. **Vérification de taille :** Avant d'écrire dans un fichier, vérifie sa longueur. S'il dépasse 150 lignes, extrais une responsabilité dans un nouveau module ES6 (ex: `utils.js`, `collision.js`, `ui.js`).
2. **Zéro dépendance externe :** N'installe aucun package `npm` et n'ajoute aucun CDN externe sans accord explicite.
3. **Mémoire externe :** Après chaque modification structurelle, mets à jour `ARCHITECTURE.md` avec le format strict suivant :
   - `nom_du_fichier.js` : Rôle en 1 phrase + liste des fonctions exportées.
4. **Nettoyage :** Supprime immédiatement le code mort, les `console.log` de debug et les commentaires inutiles.