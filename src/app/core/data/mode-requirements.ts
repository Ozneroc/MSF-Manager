/**
 * Character requirements of the game modes, tier by tier, from `docs/knowledge-base.md`
 * («Requisiti delle modalità»). Facts as of 6 December 2026; edit only when the game changes
 * them. ISO-8 levels use the API's cumulative scale: green L1–5 = 1–5, blue L1–5 = 6–10,
 * purple L1–5 = 11–15, orange L1 = 16 (`fortifier,12` = purple L2, see the API spec).
 */
import { CharacterFilter } from '../models';

export interface ModeTier {
  id: string;
  /** Mode, the group heading. */
  mode: string;
  /** Tier name shown in the row. */
  name: string;
  /** Different characters needed that meet the minimums. */
  count: number;
  min: {
    level?: number;
    gearTier?: number;
    yellow?: number;
    red?: number;
    diamonds?: number;
    /** Cumulative ISO-8 class level (see above). */
    iso?: number;
  };
  /** The character must have one of these traits (in-game names). */
  anyTraits?: string[];
  /** Shown under the requirement (Italian, translated by the page). */
  note?: string;
  /**
   * Requirements read from the API: a character counts when it matches one filter (traits
   * and minimums); `min` and `anyTraits` are then not used.
   */
  filters?: CharacterFilter[];
  /** Readable requirement from the API, shown in place of `min` and `anyTraits`. */
  text?: string;
  /** OFF = official post, 3P = community site, STIMA = estimate, API = game data. */
  confidence: 'OFF' | '3P' | 'STIMA' | 'API';
  source: string;
}

const KB = 'docs/knowledge-base.md';
const BREAKER = 'https://marvelstrikeforce.com/en/updates/blog-update-10-27-26';

export const MODE_TIERS: ModeTier[] = [
  // Dark Dimension: five characters per mission; the totals are estimates for a full run.
  {
    id: 'dd5',
    mode: 'Dark Dimension',
    name: 'DD5',
    count: 20,
    min: { gearTier: 16 },
    note: '5 personaggi per missione; per completarla servono circa 20 personaggi diversi.',
    confidence: 'STIMA',
    source: KB,
  },
  {
    id: 'dd7',
    mode: 'Dark Dimension',
    name: 'DD7',
    count: 5,
    min: { gearTier: 19 },
    note: 'Requisiti di tratto sospesi fino a metà gennaio 2027; il numero totale di personaggi non è noto.',
    confidence: '3P',
    source: KB,
  },
  {
    id: 'dd8',
    mode: 'Dark Dimension',
    name: 'DD8',
    count: 25,
    min: { iso: 13 },
    note: 'ISO-8 viola L3 su ogni personaggio; per completarla servono circa 25 personaggi.',
    confidence: 'STIMA',
    source: KB,
  },
  {
    id: 'dd9',
    mode: 'Dark Dimension',
    name: 'DD9',
    count: 5,
    min: { gearTier: 21 },
    note: 'G21 in ogni missione; il numero totale di personaggi non è noto.',
    confidence: '3P',
    source: KB,
  },

  // Raid: the ISO-8 floor per difficulty, for one team of five.
  ...(
    [
      ['raid-d3', 'D3', 3, 'ISO verde L3'],
      ['raid-d4', 'D4', 5, 'ISO verde L5'],
      ['raid-d5', 'D5', 8, 'ISO blu L3'],
      ['raid-d6', 'D6', 10, 'ISO blu L5'],
      ['raid-d7', 'D7', 11, 'ISO viola L1'],
    ] as const
  ).map(([id, name, iso]): ModeTier => ({
    id,
    mode: 'Raid',
    name,
    count: 5,
    min: { iso },
    note: 'Più i tratti dei cinque team da raid più recenti.',
    confidence: '3P',
    source: KB,
  })),
  {
    id: 'raid-d8',
    mode: 'Raid',
    name: 'D8–D10',
    count: 5,
    min: { iso: 13 },
    anyTraits: ['Amazing Avengers'],
    note: 'ISO viola L3; Amazing Avengers obbligatori.',
    confidence: '3P',
    source: KB,
  },

  // Trepidation Boss Raid: one team per node (official).
  ...(
    [
      ['boss-1', 'Nodo 1', 'Insidious Six'],
      ['boss-2', 'Nodo 2', 'Immortal Weapons'],
      ['boss-3', 'Nodo 3', 'Champions'],
      ['boss-4', 'Nodo 4', 'Amazing Avengers'],
      ['boss-5', 'Nodo 5', 'Iron Raiders'],
    ] as const
  ).map(([id, name, team]): ModeTier => ({
    id,
    mode: 'Trepidation Boss Raid',
    name,
    count: 5,
    min: {},
    anyTraits: [team],
    confidence: 'OFF',
    source: KB,
  })),

  // Breaker event: Sabretooth (from 2 November 2026).
  {
    id: 'breaker-beginner',
    mode: 'Breaker: Sabretooth',
    name: 'Beginner',
    count: 5,
    min: { level: 50, yellow: 5, red: 3 },
    note: 'Livello 50–60 secondo il post; i siti della community dicono «da 65».',
    confidence: 'OFF',
    source: BREAKER,
  },
  {
    id: 'breaker-normal',
    mode: 'Breaker: Sabretooth',
    name: 'Normal',
    count: 5,
    min: { level: 80, red: 7, gearTier: 18, iso: 10 },
    confidence: 'OFF',
    source: BREAKER,
  },
  {
    id: 'breaker-hard',
    mode: 'Breaker: Sabretooth',
    name: 'Hard',
    count: 5,
    min: { level: 105, diamonds: 2, gearTier: 19, iso: 14 },
    anyTraits: ['Iron Raiders', 'A.I. Avengers'],
    note: 'Richiesti Iron Raiders e A.I. Avengers; ISO viola L4 (la community dice L3).',
    confidence: 'OFF',
    source: BREAKER,
  },
  {
    id: 'breaker-omega',
    mode: 'Breaker: Sabretooth',
    name: 'Omega',
    count: 5,
    min: { level: 110, diamonds: 4, gearTier: 21, iso: 16 },
    confidence: 'OFF',
    source: BREAKER,
  },
];
