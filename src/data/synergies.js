export const TOPIC_SYNERGY = {
  echec: { great: ['humble', 'story'], bad: ['listicle'], ideal: { emotion: 70, buzzwords: 35, cringe: 55, emojis: 40 } },
  cafe: { great: ['provoc', 'listicle'], bad: ['humble'], ideal: { emotion: 20, buzzwords: 55, cringe: 75, emojis: 50 } },
  ia: { great: ['ai_gen', 'corpo'], bad: ['story'], ideal: { emotion: 15, buzzwords: 70, cringe: 30, emojis: 85 } },
  recrutement: { great: ['story', 'humble'], bad: ['provoc'], ideal: { emotion: 75, buzzwords: 40, cringe: 50, emojis: 35 } },
  bebe: { great: ['story', 'ai_gen'], bad: ['corpo'], ideal: { emotion: 65, buzzwords: 45, cringe: 35, emojis: 55 } },
  teletravail: { great: ['provoc', 'corpo'], bad: ['humble'], ideal: { emotion: 25, buzzwords: 65, cringe: 50, emojis: 60 } },
  marathon: { great: ['story', 'humble'], bad: ['ai_gen'], ideal: { emotion: 60, buzzwords: 45, cringe: 70, emojis: 45 } },
  boulanger: { great: ['story', 'humble'], bad: ['corpo'], ideal: { emotion: 80, buzzwords: 30, cringe: 45, emojis: 45 } },
  demission: { great: ['story', 'provoc'], bad: ['ai_gen'], ideal: { emotion: 60, buzzwords: 30, cringe: 70, emojis: 40 } },
  mariage: { great: ['story', 'listicle'], bad: ['corpo'], ideal: { emotion: 65, buzzwords: 50, cringe: 55, emojis: 50 } },
  licenciement: { great: ['corpo', 'humble'], bad: ['listicle'], ideal: { emotion: 65, buzzwords: 65, cringe: 50, emojis: 20 } },
  burnout: { great: ['humble', 'story'], bad: ['provoc'], ideal: { emotion: 80, buzzwords: 35, cringe: 40, emojis: 45 } },
  freelance: { great: ['provoc', 'listicle'], bad: ['humble'], ideal: { emotion: 20, buzzwords: 55, cringe: 75, emojis: 55 } },
  avion: { great: ['humble', 'provoc'], bad: ['listicle'], ideal: { emotion: 20, buzzwords: 45, cringe: 90, emojis: 45 } },
  bali: { great: ['humble', 'ai_gen'], bad: ['corpo'], ideal: { emotion: 35, buzzwords: 45, cringe: 80, emojis: 75 } },
  million: { great: ['listicle', 'ai_gen'], bad: ['humble'], ideal: { emotion: 15, buzzwords: 55, cringe: 60, emojis: 70 } },
};

export const HOOK_STYLE_BONUS = {
  unpopular: 'provoc',
  stop: 'listicle',
  refused: 'corpo',
  cry: 'humble',
  secret: 'listicle',
  ai_intro: 'ai_gen',
  metro: 'story',
  quit: 'story',
  b2b_learn: 'listicle',
  fire_best: 'story',
  school_lie: 'provoc',
  hesitate: 'humble',
  error_100: 'listicle',
  elevator: 'corpo',
  enemies: 'provoc',
  no_client: 'humble',
};

export const JUDGES = [
  {
    name: 'Gourou Growth',
    high: 'Masterclass absolue ! Mon tunnel de vente en pleure de joie.',
    mid: 'Bon potentiel de conversion, ajoute un PDF gratuit la prochaine fois.',
    low: 'Zéro scalabilité. On dirait un post écrit par un humain normal.',
  },
  {
    name: 'Algo CorpoNet',
    high: 'Temps de lecture optimal ! Je propulse ça dans 100% des fils.',
    mid: 'Engagement correct, mais ça manque un peu de sauts de ligne.',
    low: 'Shadowban immédiat. Trop peu de buzzwords détectés.',
  },
  {
    name: 'DRH Magazine',
    high: 'Quelle résilience ! On veut en faire un séminaire de 3 jours.',
    mid: 'Très bienveillant, nos stagiaires ont liké par obligation.',
    low: 'Un peu trop honnête pour notre culture d’entreprise.',
  },
  {
    name: 'Ex-Collègue',
    high: 'Je suis dégoûté… même mon patron vient de te reposter.',
    mid: 'Toujours aussi gênant, mais les gens adorent visiblement.',
    low: 'Haha quel flop monumental, j’ai fait une capture d’écran !',
  },
];
