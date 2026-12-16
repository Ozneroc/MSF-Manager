/**
 * Teams and characters the community recommends for each game mode, from the research in
 * `reports/Squadre e personaggi MSF novembre.md` and the searches of 10 December 2026. Team
 * names match `known-meta.ts` where the team is there; otherwise the team is the best five of
 * the in-game trait with that name. The Trials (legendary unlock events that come back) are
 * `other` entries; the official list is the "Epic Campaigns & Trials" menu of
 * https://marvelstrikeforce.com/en/maps (10.12.2026). Edit only when the facts change.
 */
export interface ModeTeams {
  id: string;
  /**
   * Where it applies: Dark Dimension levels (by number), raids, the Breaker event, or a
   * challenge of its own shown apart (`title`).
   */
  scope:
    { kind: 'dd'; levels: number[] } | { kind: 'raid' } | { kind: 'breaker' } | { kind: 'other' };
  /** Heading for `other`, and the line's label elsewhere (Italian, translated by the page). */
  title: string;
  /** Teams the challenge itself demands on some missions (shown first, marked as required). */
  required?: string[];
  /** Recommended teams. */
  teams: string[];
  characters?: string[];
  /** Italian, translated by the page. */
  note?: string;
  /** What each mission asks, one line each (Italian, translated by the page). */
  missions?: string[];
  /** OFF = official post, 3P = community site, STIMA = estimate. */
  confidence: 'OFF' | '3P' | 'STIMA';
  source: string;
  /** When the sources were written, as far as known. */
  asOf: string;
}

const REPORT = 'reports/Squadre e personaggi MSF novembre.md';

export const MODE_TEAMS: ModeTeams[] = [
  {
    id: 'dd-all',
    scope: { kind: 'dd', levels: [5, 6, 7, 8, 9] },
    title: 'Dark Dimension',
    teams: [],
    characters: ['Omega Red'],
    note: 'La Dark Dimension non chiede team precisi: i nodi sono divisi in sezioni per tratto (Global, Cosmic, City, Legendary…) e conviene sviluppare personaggi singoli che reggono da soli. Omega Red è indicato come il miglior Global Legendary.',
    confidence: '3P',
    source: 'https://www.marvel.church/heroes-for-dark-dimension/',
    asOf: '2024–2026',
  },
  {
    id: 'dd5',
    scope: { kind: 'dd', levels: [5] },
    title: 'DD5',
    teams: [],
    characters: ['Dormammu', 'Rogue', 'Red Hulk', 'Morgan Le Fay', 'Doctor Doom'],
    note: 'Sezioni Global, Cosmic, City e Legendary; a un G16 mancano più spesso 5 Legendary e 5 Cosmic a GT16.',
    confidence: '3P',
    source: REPORT,
    asOf: '2024–2025',
  },
  {
    id: 'dd6',
    scope: { kind: 'dd', levels: [6] },
    title: 'DD6',
    teams: [],
    characters: [
      'Apocalypse',
      'Lady Deathstrike',
      'Morgan Le Fay',
      'Phoenix',
      'Sharon Carter',
      'Ultron',
      'Kang',
      'Nimrod',
      'Omega Sentinel',
    ],
    note: 'Sezione Horseman / Legendary: Apocalypse, Lady Deathstrike, Morgan Le Fay, Phoenix. Sharon Carter sul Global; Ultron con molte stelle rosse. Nimrod e Omega Sentinel come migliori investimenti per i nodi Global di DD6 e DD7.',
    confidence: '3P',
    source: 'https://mmoculture.com/tips-guides/marvel-strike-force-dd6-dd7-guide/',
    asOf: 'settembre 2026',
  },
  {
    id: 'dd7',
    scope: { kind: 'dd', levels: [7] },
    title: 'DD7',
    teams: [],
    characters: [
      'Apocalypse',
      'Super Skrull',
      'Mephisto',
      'Ultimus',
      'Ghost Rider',
      'Nimrod',
      'Omega Sentinel',
    ],
    note: 'Requisiti di tratto sospesi fino a metà gennaio 2027: per ora conta il gear (GT19).',
    confidence: '3P',
    source: REPORT,
    asOf: 'ottobre 2026',
  },
  {
    id: 'dd8',
    scope: { kind: 'dd', levels: [8] },
    title: 'DD8',
    teams: ['Spider-Society'],
    note: 'Nemici con molta salute: almeno un guaritore per sezione; Spider-Society se la cava anche senza. L’ultima sezione «Cosmic or Legendary» è la più difficile.',
    confidence: '3P',
    source: 'https://www.marvel.church/characters-for-dark-dimension-viii/',
    asOf: '2025',
  },
  {
    id: 'raid',
    scope: { kind: 'raid' },
    title: 'Raid',
    teams: ['Amazing Avengers', 'Iron Raiders', 'Insidious Six', 'Immortal Weapon'],
    note: 'Da D8 servono gli Amazing Avengers a viola L3; per D8+ conviene contare su cinque team, investendo in Insidious Six, Immortal Weapon e Amazing Avengers.',
    confidence: '3P',
    source: REPORT,
    asOf: 'settembre–novembre 2026',
  },
  {
    id: 'breaker',
    scope: { kind: 'breaker' },
    title: 'Breaker: Sabretooth',
    teams: ['Iron Raiders', 'A.I. Avengers'],
    note: 'Hard e Omega chiedono Iron Raiders e A.I. Avengers, più altri tratti.',
    confidence: 'OFF',
    source: 'https://marvelstrikeforce.com/en/updates/blog-update-10-27-26',
    asOf: 'ottobre 2026',
  },
  {
    id: 'trial-old-man-logan',
    scope: { kind: 'other' },
    title: 'Old Man Logan Trials',
    required: ['Out of Time', 'Cabal'],
    teams: ['Spider-Society'],
    characters: [
      'Emma Frost',
      'Loki',
      'Black Knight',
      'Cosmic Ghost Rider',
      'Super Skrull',
      'Gladiator',
      'Gorr',
      'Thanos (Endgame)',
      'Ultimus',
      'Lady Deathstrike',
    ],
    note: 'Evento a tempo che torna periodicamente, dal livello 50. Old Man Logan si sblocca a 4★ completando 8 missioni a difficoltà 8; le difficoltà 11–12, 13–14 e 15 chiedono i team richiesti a 5★, 6★ e 7★. Da maggio 2026 Out of Time accetta anche i Mutant Global, Cabal, Emma Frost e Loki anche i Villain Global.',
    missions: [
      'Missione 1: libera',
      'Missione 2: Out of Time (Black Knight, Captain America, Captain Carter, Cosmic Ghost Rider, Starbrand)',
      'Missioni 3 e 7: Cosmic Bio — Super Skrull, Gladiator, Gorr, Black Bolt, Mister Fantastic, Void Knight',
      'Missioni 4 e 8: Hero Skill — Spider-Society, oppure Black Knight, Kestrel, Ronin, Mockingbird',
      'Missioni 5 e 9: Villain — Gladiator, Thanos (Endgame), Gorr, Ultimus, Sentinel, Lady Deathstrike, Kang',
      'Missione 6: Cabal + Emma Frost + Loki',
      'Missione 10: misto dei team delle missioni 2 e 6 (Cabal con Black Knight e Cosmic Ghost Rider)',
    ],
    confidence: 'OFF',
    source: 'https://marvelstrikeforce.com/en/updates/new-player-guide-to-the-old-man-logan-trials',
    asOf: '2024–2026',
  },
  {
    id: 'trial-shadow-king',
    scope: { kind: 'other' },
    title: 'Shadow King Trials',
    required: ['Illuminati', 'Annihilators', 'Mercs for Money'],
    teams: ['Orcus', 'Cabal', 'Undying'],
    characters: [
      'Captain Britain',
      'Apocalypse',
      'Agatha Harkness',
      'Nightcrawler',
      'Thanos',
      'V',
      'Lady Deathstrike',
      'Red Hulk',
      'Old Man Logan',
    ],
    note: 'Evento a tempo che torna periodicamente, 15 difficoltà. Illuminati e Annihilators servono in più missioni; dalla difficoltà 11 a 5★ (Captain Britain senza requisito di stelle), dalla 13 quasi al massimo. Da maggio 2026 Annihilators accetta anche i Villain Mystic, Illuminati e Captain Britain anche gli Eroi Bio, Undying anche i Villain Bio.',
    missions: [
      'Missione 1: libera (prepara le ultimate di Nightcrawler, Deathpool, Old Man Logan)',
      'Missione 6: Annihilators',
      'Due missioni Global Villain: Orcus, oppure Cabal con Apocalypse e Agatha Harkness',
      'Due missioni Brawler (non Mythic): Nightcrawler, Thanos e V; poi Lady Deathstrike, Blade, Moon Knight, Vulture, Black Cat, Red Hulk',
      'Missioni Mercenary o Undying: Mercs for Money (Old Man Logan, Deadpool, Pandapool) oppure Undying',
      'Altre missioni: Illuminati (con Captain Britain) e Annihilators, usati più volte',
    ],
    confidence: '3P',
    source: 'https://theriagames.com/marvel-strike-force/guides/shadow-king-trials',
    asOf: '2025–2026',
  },
  {
    id: 'trial-green-goblin',
    scope: { kind: 'other' },
    title: 'Green Goblin (Classic) Trials',
    required: ['New Avengers', 'Rebirth'],
    teams: [],
    note: 'Evento a tempo che torna periodicamente, dal livello 50, 10 missioni e difficoltà 1–10. Dalla difficoltà 5 le missioni 2, 6 e 10 chiedono almeno 5 personaggi tra New Avengers e Rebirth; dalla difficoltà 8 servono i due team completi (10 personaggi). Gli altri nodi non sono descritti nelle fonti trovate. Scopely ha annunciato requisiti più larghi anche per questa Trial.',
    missions: [
      'Missioni 2, 6, 10 (difficoltà 5+): New Avengers o Rebirth',
      'Difficoltà 8+: entrambi i team completi',
    ],
    confidence: 'OFF',
    source: 'https://marvelstrikeforce.com/en/updates/blog-update-11-10-23',
    asOf: '2023',
  },
  {
    id: 'trial-black-cat',
    scope: { kind: 'other' },
    title: 'Black Cat Trials',
    required: ['Knowhere', 'Sinister Six'],
    teams: ['Darkhold'],
    characters: [
      'Morgan Le Fay',
      'Doctor Doom',
      'Doctor Strange (Heartless)',
      'Agatha Harkness',
      'Dormammu',
      'Black Widow',
      'Scarlet Witch',
      'Omega Red',
      'Red Hulk',
      'Valkyrie',
      'Deadpool',
    ],
    note: 'Evento a tempo che torna periodicamente, 10 missioni e 10 difficoltà. Dalla difficoltà 5 le missioni 2, 6 e 10 chiedono Knowhere o Sinister Six. Morgan Le Fay e Doctor Doom servono in più missioni: attenzione ai tempi di ricarica.',
    missions: [
      'Missione 1: libera (carica le ultimate di Red Hulk e Valkyrie)',
      'Missioni 2, 6, 10: Knowhere (punta su Nova) o Sinister Six',
      'Missioni 3 e 7: Mystic Villain — Morgan Le Fay, Doctor Strange (Heartless), Agatha Harkness, Doctor Doom, Dormammu',
      'Missioni 4 e 8: Global Controller — Doctor Doom, Black Widow, Scarlet Witch, Omega Red, Magneto',
      'Missioni 5 e 9: Brawler — Red Hulk, Valkyrie, Vulture, Deadpool, Super Skrull',
    ],
    confidence: '3P',
    source: 'https://theriagames.com/marvel-strike-force/guides/blackcat-trials',
    asOf: '2025',
  },
  {
    id: 'trial-nova',
    scope: { kind: 'other' },
    title: 'Nova Trials',
    required: ['Masters of Evil', 'X-Factor'],
    teams: ['New Warriors', 'Gamma', 'Rebirth', 'Eternals'],
    characters: ['Quicksilver', 'Red Hulk', 'Ikaris', 'Sersi', 'Deathpool'],
    note: 'Evento a tempo che torna periodicamente, 10 missioni. Dalla difficoltà 5 le missioni 2, 6 e 10 chiedono a scelta Masters of Evil, Quicksilver o X-Factor. Scopely ha annunciato requisiti più larghi anche per questa Trial.',
    missions: [
      'Missione 1: libera (carica Deathpool o l’ultimate di Red Hulk)',
      'Missioni 2, 6, 10 (difficoltà 5+): Masters of Evil, Quicksilver o X-Factor',
      'Missioni City Hero: New Warriors',
      'Missioni Global Bio: Gamma (Red Hulk) o Rebirth',
      'Missioni Cosmic: Eternals (Ikaris, Sersi)',
    ],
    confidence: 'OFF',
    source: 'https://marvelstrikeforce.com/en/updates/blog-update-5-12-23',
    asOf: '2023–2025',
  },
  {
    id: 'horsemen',
    scope: { kind: 'other' },
    title: 'Saghe di Apocalypse — i quattro Cavalieri',
    teams: ['Darkhold', 'Unlimited X-Men', 'Gamma', 'Death Seed'],
    characters: ['Spider-Weaver', 'Deathpool', 'Kestrel'],
    note: 'Le saghe dei Cavalieri (Pestilence, War, Famine, Death) chiedono G13 a difficoltà 1, G15 a difficoltà 2 e G17 a difficoltà 3; per Apocalypse servono i quattro Cavalieri a 5★ o più. Fonti vecchie: verifica i requisiti nella pagina della saga nel gioco.',
    confidence: '3P',
    source: 'https://www.marvel.church/msf-sagas/',
    asOf: '2022–2023',
  },
];
