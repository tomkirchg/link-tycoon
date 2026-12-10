---
name: asset-generator
description: Utiliser dès qu'un élément visuel (sprite, décor, effet) ou sonore (bruitage, musique) est nécessaire dans le jeu.
---

# Générateur d'Assets Procéduraux (Zéro Fichier)

Ne crée et ne télécharge aucun fichier image (`.png`, `.jpg`) ou audio (`.mp3`, `.wav`). Génère tout par le code :

1. **Graphismes & Sprites :**
   - Utilise les primitives Canvas (`fillRect`, `arc`, `beginPath`, dégradés) ou génère des sprites pixel-art via des matrices de caractères mises en cache sur un `OffscreenCanvas` au démarrage.
   - Ajoute du "game feel" par le code : particules simples (tableaux d'objets `{x, y, vx, vy, alpha}`), flash blanc lors d'un impact, léger tremblement de caméra (*screen shake*).
2. **Audio (Web Audio API) :**
   - Crée un module `sound.js` utilisant `AudioContext`.
   - Génère les sons (saut, tir, explosion, pièce) en combinant un `OscillatorNode` (ondes `sine`, `square`, `sawtooth`) et un `GainNode` avec décroissance exponentielle rapide (`exponentialRampToValueAtTime`).