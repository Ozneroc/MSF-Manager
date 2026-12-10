/**
 * Teams and characters the community recommends for each game mode, from the research in
 * `reports/Squadre e personaggi MSF novembre.md` and the searches of 10 December 2026. Team
 * names match `known-meta.ts` where the team is there; otherwise the team is the best five of
 * the in-game trait with that name. Edit only when the facts change.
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
  teams: string[];
  characters?: string[];
  /** Italian, translated by the page. */
  note?: string;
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
