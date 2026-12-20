# Guide de Traduction FR → EN — Synergy Tycoon (CorpoNet)

> **À l'attention de l'agent traducteur :** Ce document est ton manuel complet. Tu n'as **pas besoin de savoir programmer**. Toute la technique est déjà prête et branchée : ton unique mission est de traduire en anglais les **9 fichiers de texte** situés dans le dossier `locales/en/`.

---

## 1. Ta Mission (en 30 secondes)

- Le jeu possède deux dossiers de langues :
  - `locales/fr/` → **Texte original en français. NE JAMAIS MODIFIER CE DOSSIER.**
  - `locales/en/` → **Copie exacte à traduire en anglais.** C'est le **SEUL** dossier que tu dois éditer.
- **Ne touche JAMAIS** aux fichiers `.js`, `.html`, `.css` ni aux dossiers `src/`, `styles/` ou `assets/`.
- Travaille **un fichier à la fois**, dans l'ordre de la checklist (Section 4), pour éviter toute erreur ou oubli.

---

## 2. Les 7 Règles d'Or (À respecter impérativement)

Les fichiers dans `locales/en/` sont au format **JSON** : ce sont de simples listes de paires `"clé": "texte"`. Si tu respectes ces 7 règles, le jeu fonctionnera sans aucune erreur.

### Règle 1 — Traduis UNIQUEMENT le texte à droite des deux-points `:`
Ne traduis **jamais** le mot à gauche du `:` (c'est l'identifiant secret utilisé par le jeu).

- ✅ **BON :**
  ```json
  "btnEndless": "♾️ Endless Mode"
  ```
- ❌ **INTERDIT (casse le jeu) :**
  ```json
  "boutonInfini": "♾️ Endless Mode"
  ```

### Règle 2 — Ne modifie JAMAIS les mots entre accolades `{...}`
Les blocs comme `{title}`, `{amount}`, `{count}`, `{name}`, `{score}`, `{weeks}`, `{cost}`, `{label}` sont remplacés automatiquement par le jeu (un chiffre, un nom, etc.).
- Ne traduis **jamais** le mot à l'intérieur des accolades.
- Tu peux déplacer le bloc `{...}` dans la phrase anglaise pour qu'elle sonne naturel.

- ✅ **BON :**
  ```json
  "promotion": "Promotion: {title}!",
  "nextRankFormat": "Tier {num} ({followers} 👥)"
  ```
- ❌ **INTERDIT :**
  ```json
  "promotion": "Promotion: {titre}!",
  "nextRankFormat": "Tier {numero} ({abonnes} 👥)"
  ```

### Règle 3 — Attention aux guillemets `"` à l'intérieur d'une phrase !
En JSON, chaque texte commence et finit par un guillemet droit `"`. Si tu mets un autre guillemet droit `"` au milieu d'une phrase, **tout le fichier casse**.
- **Astuce simple :** à l'intérieur de tes phrases anglaises, utilise des guillemets courbes `“...”` ou des apostrophes simples `'...'` (ou `\"` si nécessaire).

- ✅ **BON :**
  ```json
  "taunt": "“You post from a dorm room? I'm already scaling water bottles on TikTok.”"
  ```
- ❌ **INTERDIT (casse le fichier) :**
  ```json
  "taunt": ""You post from a dorm room?" he laughed."
  ```

### Règle 4 — Ne supprime jamais la structure du fichier
- Garde exactement le même nombre de lignes/entrées dans les listes `[ ... ]`.
- Ne supprime jamais une virgule `,` à la fin d'une ligne (et n'ajoute pas de virgule après le dernier élément avant `}` ou `]`).
- Garde les `\n` intacts dans les textes de posts (ils servent à faire des retours à la ligne).
- Dans `ui.json`, la clé `dock.writeDefault` contient `<small>(Espace)</small>` : garde les balises `<small>` et `</small>`, traduis uniquement le mot à l'intérieur → `<small>(Space)</small>`.

### Règle 5 — Garde TOUS les emojis
Garde les emojis (`🔥`, `🎯`, `⚡`, `💶`, `👥`, `🛡️`, `🐛`, `👑`, `✨`, `⬆️`, `⬇️`, etc.) dans chaque texte. Certains servent d'indicateurs visuels dans l'interface.

### Règle 6 — Spécial `locales/en/events.json` : garde les parenthèses d'effets !
Dans `events.json`, chaque choix d'événement se termine par ses effets entre parenthèses, séparés par des virgules :
```json
"label": "😭 Apology Selfie (-15 ⚡, +fol., -4 cred.)"
```
- **Garde TOUJOURS** les effets dans une paire de parenthèses `(...)` à la fin du texte, séparés par des virgules `,`. Le jeu découpe automatiquement cette parenthèse pour afficher des badges colorés !
- Pour les effets risqués ou à suite (`risque`, `suite`, `suite virale`, `Risque fiscal`), utilise les mots anglais `risk`, `follow-up` ou `⚠️` pour que le badge reste rouge/orange.

### Règle 7 — Reste court sur les boutons et le Canvas !
Dans `locales/en/ui.json` (`dock`, `canvas`, `hud`, `composer`, `stage`) et `posts_options.json`, les textes s'affichent dans des petits boutons ou des bulles dessinées sur l'écran. Fais des traductions **courtes et percutantes** (longueur similaire ou plus courte que le français) pour éviter tout débordement visuel.

---

## 3. Ton, Humour & Glossaire Cohérent

### Le ton du jeu
*Synergy Tycoon* est une **satire mordante de LinkedIn**, de la "Startup Nation", des gourous du mindset qui se lèvent à 4h du matin, du corporate bullshit, du humble-brag larmoyant et du slop généré par IA.
- **Ne traduis pas mot à mot :** adapte les blagues et les références françaises pour qu'un joueur anglophone (US/UK) rie autant que le joueur français !
- Utilise le vrai vocabulaire parodique de LinkedIn en anglais (*thought leadership, hustle culture, grindset, synergy, circle back, disruptive, humble-brag, cold outreach, high-ticket closer, value-add, 10x mindset, agree?*).

### Adaptations culturelles recommandées
| Référence française | Adaptation anglaise conseillée |
|---|---|
| Chambre CROUS (9m²) | Cramped College Dorm (9m²) / Tiny Dorm Room |
| CDI / Salariat | 9-to-5 Corporate Job / Day Job |
| Tickets resto | Meal Vouchers / Free Office Snacks |
| Babyfoot | Office Ping-Pong Table / Foosball Table |
| RER B | 2-Hour Subway Commute |
| URSSAF | The IRS / Taxman |
| HEC / École de commerce | Harvard MBA / Business School |
| Parking Carrefour | Walmart Parking Lot |
| La Défense | Wall Street / Canary Wharf |
| Gare SNCF | Airport Bookstore |
| TJM (Taux Journalier Moyen) | Day Rate |
| Dubaï-Sur-Seine | Dubai-on-Thames / Penthouse Dubai-Style |
| B2B / KPI / OKR / ROI / SaaS | Garder identique (déjà anglais !) |

### Glossaire obligatoire (à utiliser partout de façon uniforme)
| Français | Anglais uniforme à utiliser |
|---|---|
| `Synergy Tycoon` / `CorpoNet` | **Ne pas traduire** (`Synergy Tycoon` / `CorpoNet`) |
| `Alex Synergie` | `Alex Synergy` |
| `Rang` / `Palier` | `Rank` / `Tier` |
| `Abonnés` / `ab.` | `Followers` / `fol.` |
| `Crédibilité` / `Créd.` / `créd.` | `Credibility` / `Cred.` / `cred.` |
| `Semaine` / `S{week}` / `sem.` / `/sem` | `Week` / `W{week}` / `wk` / `/wk` |
| `Portée` | `Reach` |
| `Tendance` | `Trend` / `Trending` |
| `Série` | `Streak` |
| `Shadowban` | `Shadowban` |
| `Mode Crunch` | `Crunch Mode` |
| `Carnet de Recettes` | `Recipe Book` / `Playbook` |
| `Humble-Brag / Égo` (et `Égo`) | `Humble-Brag / Ego` (et `Ego`) |
| `Hot Take` / `Méga-Thread` | `Hot Take` / `Mega-Thread` |
| `€` (devise) | **Choisis une règle unique** : garde `€` partout (le plus simple et 100% sûr), OU passe tout en `$` de façon uniforme dans `ui.json`, `world.json`, `shop.json`, `events.json`, `posts_*.json` et `npc.json`. |

---

## 4. Plan de Travail Fichier par Fichier (9 fichiers)

Traduis les fichiers **un par un dans cet ordre** et coche chaque case `[x]` une fois le fichier terminé :

- [ ] **1. `locales/en/ui.json`** *(~220 lignes — Interface, HUD, boutons, modales, toasts, textes Canvas)*
  - Attention aux textes courts dans `dock`, `canvas`, `hud` et `stage`.
  - Dans `dock.writeDefault`, garde `<small>(Space)</small>`.
  - Dans `hud.currencySuffix`, garde l'espace si tu gardes ` €` (ou vide/adapté si tu changes de format).
  - Dans `reader.bugOne` / `reader.bugMany`, conserve `{count}`.
- [ ] **2. `locales/en/world.json`** *(~190 lignes — Rangs, Doctrines NG+, 7 Rivaux, Contrats sponsors, 14 Succès, 4 Jurés, Paliers viraux)*
  - Traduis les noms parodiques des rivaux et sponsors pour qu'ils soient drôles en anglais (ex. *Léo DropShip*, *Chloé Café-Lait* → *Chloe Oat-Latte*, *Jean-Elon Synergie* → *Elon-John Synergy*).
  - Conserve tous les `{name}`, `{score}`, `{target}`, `{stolen}`, `{cash}`, `{minScore}`, `{icon}`, `{label}`, `{maxCringe}`, `{sponsor}`, `{cred}`, `{hint}`, `{twist}`.
- [ ] **3. `locales/en/shop.json`** *(~105 lignes — 8 Équipements, 8 Employés, messages d'erreur)*
  - Garde les stats chiffrées exactes dans `effect` (`+5`, `×1.25`, `-35 €/wk`, `55%`, etc.) et traduis les libellés (`Tolérance` → `Tolerance`, `Portée` → `Reach`, `Revenus` → `Revenue`, `ab./sem` → `fol./wk`).
- [ ] **4. `locales/en/posts_options.json`** *(~145 lignes — 3 Formats, 16 Sujets, 6 Styles, 16 Accroches, Curseurs, 3 Étapes de rédaction)*
  - Garde les libellés de `topics`, `styles`, `hooks.*.label` et `stageStepNames` (3 mots courts, ex. `["Story", "Style", "Algo"]`) très concis pour qu'ils tiennent dans les cartes du Studio !
- [ ] **5. `locales/en/events.json`** *(~200 lignes — 8 Patchs Algo, 5 Suites différées, 16 Événements aléatoires)*
  - **Rappel Règle 6 :** garde bien les effets entre parenthèses `(...)` à la fin de chaque `label`, et utilise `risk` / `follow-up` pour les conséquences risquées.
  - Garde les `noteBuff` / `noteNerf` ultra-courts (ex. `AI Hunt -12`, `Human +8`).
- [ ] **6. `locales/en/npc.json`** *(~115 lignes — 22 Commentateurs satiriques CorpoNet)*
  - Traduis `author` (adapte les prénoms si souhaité), `role` et `text`.
  - Conserve les 22 entrées dans la liste `"comments": [ ... ]`.
- [ ] **7. `locales/en/posts_bodies_1.json`** *(~90 lignes — 48 corps de posts sur les 8 premiers sujets + 24 intros par style)*
  - Garde exactement 6 textes par sujet et 4 textes par style.
  - Conserve les `\n` dans `styleIntros.story` (le style « 1 phrase par ligne » !).
- [ ] **8. `locales/en/posts_bodies_2.json`** *(~75 lignes — 48 corps de posts sur les 8 sujets suivants + 6 fausses citations + 4 leçons B2B)*
  - Garde exactement 6 textes par sujet, 6 `fakeQuotes` et 4 `b2bLessons` (avec leurs `\n` et emojis `1️⃣ 2️⃣ 3️⃣`).
- [ ] **9. `locales/en/posts_endings.json`** *(~105 lignes — 24 conclusions, 10 buzzword bursts, 10 P.S. humble-brag, 10 touches émotionnelles, hashtags)*
  - Traduis aussi les hashtags en anglais (`#Resilience`, `#5AMClub`, `#FutureOfWork`, etc.) en gardant le `#` collé sans espace !

---

## 5. Vérification Finale (Avant de Rendre Ton Travail)

Une fois les 9 fichiers de `locales/en/` traduits :

1. **Vérifie qu'aucun texte français ne reste** dans `locales/en/` (sauf les noms propres volontaires comme `CorpoNet`).
2. **Vérifie qu'aucune clé JSON n'a été renommée** : compare les clés de chaque fichier `locales/en/<fichier>.json` avec celles de `locales/fr/<fichier>.json` (elles doivent être 100 % identiques).
3. **Vérifie qu'aucune `{variable}` n'a été traduite ou supprimée.**
4. **Vérifie que chaque fichier JSON est valide** (pas de guillemet droit `"` non échappé au milieu d'une phrase, pas de virgule manquante ou en trop).
5. **Test dans le jeu** (si tu peux ouvrir le navigateur) : clique sur **`EN`** en haut à droite du HUD — toute l'interface, les boutons, la boutique, les recettes, le studio de posts et les nouveaux posts publiés doivent s'afficher instantanément en anglais sans recharger la page !
6. Coche `[x]` sur l'**Étape 8** dans `ROADMAP.md` une fois la traduction complète et vérifiée.
