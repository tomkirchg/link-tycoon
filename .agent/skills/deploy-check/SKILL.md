---
name: deploy-check
description: Exécuter lorsque l'utilisateur demande de préparer, packager, zipper ou déployer le jeu en ligne (Itch.io, Netlify, GitHub Pages).
---

# Vérification et Empaquetage de Déploiement

Suis strictement ces 3 étapes dans l'ordre avant toute mise en ligne :

## 1. Audit Technique (Chemins & Propreté)
- Vérifie que le point d'entrée à la racine s'appelle exactement `index.html`.
- Scanne tous les imports JS et balises HTML pour garantir que tous les chemins sont relatifs (ex: `./player.js` et jamais `/Users/...` ou `C:\...`).
- Vérifie qu'aucun fichier inutile de développement (`GEMINI.md`, `ARCHITECTURE.md`, `ROADMAP.md`, `.agent/`) n'est référencé dans le code du jeu.
- Ajoute les balises `<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">` dans `index.html` si absentes (compatibilité mobile).

## 2. Préparation du Package (selon la cible)

### Si la cible est Itch.io ou Netlify (Archive ZIP) :
- Crée une archive `game-release.zip` à la racine contenant **uniquement** les fichiers nécessaires à l'exécution (`index.html`, fichiers `.js`, fichiers `.css`, dossier `assets/` éventuel).
- **Exclusion stricte :** N'inclus jamais `.git/`, `.agent/`, `GEMINI.md`, `ARCHITECTURE.md`, `ROADMAP.md` ou les fichiers cachés (`.DS_Store`) dans le zip.
- Vérifie que `index.html` se trouve bien à la racine de l'archive (pas dans un sous-dossier).

### Si la cible est GitHub Pages :
- Crée ou mets à jour un fichier `.gitignore` à la racine pour exclure `.agent/`, `ROADMAP.md`, `*.zip` et `.DS_Store`.
- Initialise Git si nécessaire (`git init`), ajoute les fichiers (`git add .`), fais un commit propre (`git commit -m "Release: ready for deploy"`) et pousse vers le dépôt distant fourni par l'utilisateur.

## 3. Rapport Final
- Confirme en 2 lignes maximum que le package est prêt et rappelle l'URL ou le fichier généré (`game-release.zip`).