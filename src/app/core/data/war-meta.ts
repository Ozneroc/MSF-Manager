/**
 * Alliance War knowledge the app plans with: which defenses to expect, how to beat them (with
 * the community punch-up rating) and how the War teams are doing now. Hand-maintained from
 * `reports/Squadre e personaggi MSF novembre.md` (4 November 2026, counters from marvel.church's
 * undated counter pages — some may predate the 13.10 and 27.10 reworks) and the official posts
 * up to 7 November 2026. Research came from search snippets; the pages were not reachable.
 *
 * Team names refer to `KNOWN_META`; `members` slots use the same "A|B" syntax.
 */
export const WAR_META_AS_OF = '29 novembre 2026';

/** What is known about the War season now running (shown above the War plan). */
export const WAR_SEASON_NOTE =
  "Stagione «Savage Showdown» (dall'8/11): in difesa +20% alle statistiche principali per Iron Raiders ed Eternals (stanza); globalmente i West Coast Avengers nel loro turno convertono Offense Down. Menace: quando Sabretooth (Breaker) ha 3 alleati Menace, Blue Marvel (dopo l'Ultimate) e Xavier (dopo lo Special) nemici ricevono 2 Exhausted, i Menace Revive Once, Xavier non può usare Mind Control, e i nemici con Exhausted non rimuovono effetti negativi né riducono la Max Health. Barracks: tutti partono con Offense Up. War Tech: tier 1–2 più economici (500 War Tokens), Wasp (Janet) tra i premi.";

/** Community punch-up: how much stronger the attacker may be outmatched (▲) or must be (▼). */
export type Punch = '▲▲▲' | '▲▲' | '▲' | '⊜' | '▼' | '▼▼' | '▼▼▼';

export const PUNCH_LABELS: Record<Punch, string> = {
  '▲▲▲': 'vince anche con circa il 20% di forza in meno',
  '▲▲': 'vince con circa il 10% in meno',
  '▲': 'vince con circa il 5% in meno',
  '⊜': 'serve forza pari',
  '▼': 'serve circa il 10% di vantaggio',
  '▼▼': 'serve un grande vantaggio',
  '▼▼▼': 'solo con un vantaggio enorme',
};

export interface WarCounter {
  /** As the sources write it, e.g. "Brimstone + Oath". */
  label: string;
  /** Known team (`KNOWN_META` name) it is built on… */
  team?: string;
  /** …or the strongest five with a trait… */
  trait?: string;
  /** …or an exact line-up. */
  members?: string[];
  /** Characters added to the team (they replace its least useful members). */
  plus?: string[];
  /** Team members to leave out ("senza Riot"). */
  minus?: string[];
  punch?: Punch;
  /** OFF = official post, 3P = fan site, STIMA = inference. */
  confidence: string;
  note?: string;
}

export interface WarDefense {
  /** The defense (`KNOWN_META` name). */
  team: string;
  /** Who to take down first, or what to watch out for. */
  focus?: string;
  counters: WarCounter[];
  source: string;
}

/** How a War team is doing now. */
export type WarTrend = 'new' | 'holds' | 'fading';

export const TREND_LABELS: Record<WarTrend, string> = {
  new: 'nuovo, non verificato',
  holds: 'funziona ancora',
  fading: 'in calo',
};

export interface WarTeamStatus {
  trend: WarTrend;
  note: string;
  confidence: string;
}

const CHURCH = 'https://www.marvel.church';
const BLOG = 'https://marvelstrikeforce.com/en/updates';

/** Per `KNOWN_META` team name. Only teams the sources say something current about. */
export const WAR_TEAM_STATUS: Record<string, WarTeamStatus> = {
  'Timeless Eternals': {
    trend: 'holds',
    note: 'Ancora la difesa più recente, e la stagione Savage Showdown dà agli Eternals in difesa +20% alle statistiche principali; Gilgamesh respinge Offense Up, Speed Up, Deathproof e Barrier, quindi sulla carta regge anche contro Menace.',
    confidence: 'OFF/3P, STIMA',
  },
  Brimstone: {
    trend: 'holds',
    note: "L'attacco più citato (▲▲▲ su Hellfire Club e Accursed) e il più versatile per chi non ha l'endgame; su Shadow Conclave più debole (▼▼).",
    confidence: '3P, STIMA',
  },
  'Symbiote Six': {
    trend: 'holds',
    note: 'Difesa e attacco; con Knull è il bersaglio del nuovo Savage Land.',
    confidence: '3P/OFF',
  },
  'West Coast Avengers': {
    trend: 'holds',
    note: "La regola globale del 21/09 (Offense Down convertito nel turno) è ancora senza fine annunciata; il pass #3 Wasp (Janet) l'ha rafforzato anche contro Brimstone.",
    confidence: 'OFF',
  },
  Menace: {
    trend: 'new',
    note: "Dal 2/11, Sabretooth sbloccabile dall'11/11; in attacco +3000% Resistance (3P); regola dell'8/11 fino a fine capitolo. Nessun risultato di battaglia.",
    confidence: 'OFF/3P',
  },
  'Savage Land': {
    trend: 'new',
    note: 'Team completo ottenibile gratis dal 20/11 (Mutant Hunger: Ka-Zar e Sauron a 1★, Mighty Tower: Cyclops, Pocket Dimension con shard di X-23); mira a Symbiote Six con Knull; secondo 3P i bonus valgono anche in difesa. Nessun risultato di battaglia.',
    confidence: 'OFF/3P',
  },
  Nightreavers: {
    trend: 'new',
    note: 'Dal 13/10; senza Dracula (torna nel 2027) più debole; in difesa perde gran parte dei bonus.',
    confidence: 'OFF',
  },
  'Hellfire Club': {
    trend: 'fading',
    note: "Uscito dai raid (17/09); ancora un'opzione di difesa, ma molti attacchi lo battono ▲▲▲.",
    confidence: 'OFF/3P',
  },
};

export const WAR_DEFENSES: WarDefense[] = [
  {
    team: 'Timeless Eternals',
    focus:
      'Prima Gilgamesh (unica fonte di Eternal Saga). I counter non funzionano con i Barracks nemici attivi.',
    counters: [
      { label: 'Brimstone + Oath', team: 'Brimstone', plus: ['Oath|Kang|Cable'], confidence: '3P' },
      {
        label: 'Symbiote Six + Oath (senza Riot)',
        team: 'Symbiote Six',
        plus: ['Oath'],
        minus: ['Riot'],
        confidence: '3P',
        note: 'Lo Special di Toxin stordisce Gilgamesh.',
      },
      {
        label: 'Storm (Mighty) + Quasar + Old Man Logan + Odin + Oath',
        members: ['Storm (Mighty)', 'Quasar', 'Old Man Logan', 'Odin', 'Oath'],
        confidence: '3P',
      },
      {
        label: 'Illuminati + Odin + Sentry',
        trait: 'Illuminati',
        plus: ['Odin', 'Sentry'],
        confidence: '3P',
        note: 'Ultimate di Captain Britain su Gilgamesh.',
      },
      {
        label: 'Savage Land',
        team: 'Savage Land',
        confidence: 'STIMA',
        note: "Ipotesi: Cyclops (Mighty) blocca Speed Up, e Eternal Saga non protegge dalla Speed Bar. Nessuno l'ha verificato.",
      },
    ],
    source: `${CHURCH}/defense-team-counters/`,
  },
  {
    team: 'Symbiote Six',
    focus:
      'Ordine: Riot → Quicksilver (Symbiote) → Toxin. Il rallentamento non funziona, la Speed Bar sì.',
    counters: [
      {
        label: 'Winter Guard + Professor Xavier',
        team: 'Winter Guard',
        plus: ['Professor Xavier'],
        confidence: '3P',
        note: 'La più quotata.',
      },
      {
        label: 'Quasar + Old Man Logan + Odin + Oath + Storm',
        members: ['Quasar', 'Old Man Logan', 'Odin', 'Oath', 'Storm (Mighty)|Storm'],
        confidence: '3P',
        note: 'Special di Old Man Logan su Riot.',
      },
      { label: 'Brimstone + Odin', team: 'Brimstone', plus: ['Odin'], confidence: '3P' },
      { label: 'Shadow Conclave', team: 'Shadow Conclave', confidence: '3P' },
      {
        label: 'Savage Land',
        team: 'Savage Land',
        confidence: 'OFF',
        note: 'Progettato contro Symbiote Six con Knull (intento degli sviluppatori, non risultati di battaglia).',
      },
    ],
    source: `${CHURCH}/symbiote-six/`,
  },
  {
    team: 'Winter Guard',
    focus: 'Sopravvivi fino al primo turno di Ursa Major (fino ad allora −50% danni e immunità).',
    counters: [
      {
        label: 'Brimstone + Professor Xavier',
        team: 'Brimstone',
        plus: ['Professor Xavier'],
        punch: '▲▲▲',
        confidence: '3P',
      },
      {
        label: 'Brimstone + Apocalypse',
        team: 'Brimstone',
        plus: ['Apocalypse'],
        punch: '▲▲',
        confidence: '3P',
      },
      {
        label: 'Xavier + Quasar + Blade + Oath + Agatha Harkness',
        members: ['Professor Xavier', 'Quasar', 'Blade', 'Oath', 'Agatha Harkness'],
        confidence: '3P',
      },
      { label: 'West Coast Avengers', team: 'West Coast Avengers', confidence: 'OFF' },
      { label: 'Nightreavers', team: 'Nightreavers', confidence: 'OFF' },
      { label: 'Shadow Conclave', team: 'Shadow Conclave', confidence: 'OFF' },
    ],
    source: `${CHURCH}/winter-guard/`,
  },
  {
    team: 'Brimstone',
    focus:
      'Brimstone non blocca la riduzione di Speed — Emma Frost (−10% Speed a tutto il team) aiuta.',
    counters: [
      { label: 'Winter Guard', team: 'Winter Guard', punch: '▲▲', confidence: '3P' },
      { label: 'Nightreavers', team: 'Nightreavers', confidence: 'OFF' },
      {
        label: 'West Coast Avengers',
        team: 'West Coast Avengers',
        confidence: 'OFF',
        note: 'Wasp (Janet) dopo il pass #3.',
      },
      { label: 'Shadow Conclave', team: 'Shadow Conclave', confidence: 'OFF' },
    ],
    source: `${CHURCH}/brimstone/`,
  },
  {
    team: 'Shadow Conclave',
    counters: [
      { label: 'West Coast Avengers', team: 'West Coast Avengers', confidence: 'OFF' },
      { label: 'Nightreavers', team: 'Nightreavers', confidence: 'OFF' },
      { label: 'Brimstone', team: 'Brimstone', punch: '▼▼', confidence: '3P' },
      { label: 'Winter Guard', team: 'Winter Guard', punch: '▼▼▼', confidence: '3P' },
    ],
    source: `${CHURCH}/shadow-conclave/`,
  },
  {
    team: 'Hellfire Club',
    focus: 'Stordisci Sebastian Shaw (es. con lo Special di Black Cat).',
    counters: [
      { label: 'Brimstone', team: 'Brimstone', punch: '▲▲▲', confidence: '3P' },
      { label: 'Undying', team: 'Undying', punch: '▲▲▲', confidence: '3P' },
      { label: 'Secret Warriors', team: 'Secret Warriors', punch: '▲▲▲', confidence: '3P' },
      { label: 'Secret Defenders', team: 'Secret Defenders', punch: '▲▲▲', confidence: '3P' },
      { label: 'Illuminati', trait: 'Illuminati', punch: '▲▲▲', confidence: '3P' },
    ],
    source: `${CHURCH}/alliance-war-defense-list/`,
  },
  {
    team: 'Accursed',
    counters: [
      { label: 'Undying', team: 'Undying', punch: '▲▲▲', confidence: '3P' },
      { label: 'Brimstone', team: 'Brimstone', punch: '▲▲▲', confidence: '3P' },
      { label: 'Secret Warriors', team: 'Secret Warriors', punch: '▲▲▲', confidence: '3P' },
    ],
    source: `${CHURCH}/accursed/`,
  },
  {
    team: 'Absolute A-Force',
    counters: [
      { label: 'Absolute A-Force (specchio)', team: 'Absolute A-Force', confidence: '3P' },
      { label: 'Gamma + Mephisto', trait: 'Gamma', plus: ['Mephisto'], confidence: '3P' },
      {
        label: 'Brimstone',
        team: 'Brimstone',
        confidence: '3P',
        note: 'Stun, Ability Block e disturbo dei Charge.',
      },
      { label: 'Liberty', trait: 'Liberty', confidence: '3P' },
      {
        label: 'Astral',
        team: 'Astral',
        punch: '▼',
        confidence: '3P',
        note: '«Needs a solid roster».',
      },
    ],
    source: `${CHURCH}/absolute-a-force/`,
  },
  {
    team: 'Undying',
    focus: "Xavier e Brimstone bloccano lo Speed Up degli Undying all'inizio.",
    counters: [
      {
        label: 'Astral + Blue Marvel',
        team: 'Astral',
        plus: ['Blue Marvel'],
        punch: '▲▲▲',
        confidence: '3P',
      },
    ],
    source: `${CHURCH}/undying/`,
  },
  {
    team: 'Annihilators',
    focus: 'Con Knull o Mephisto come quinto — contro Mephisto funziona Odin + quattro qualsiasi.',
    counters: [
      {
        label: 'Brimstone (contro la versione con Knull)',
        team: 'Brimstone',
        confidence: '3P',
      },
      {
        label: 'Undying (contro la versione con Knull)',
        team: 'Undying',
        confidence: '3P',
      },
      {
        label: 'Fantastic Four (MCU) (contro la versione con Mephisto)',
        team: 'Fantastic Four (MCU)',
        confidence: '3P',
      },
    ],
    source: `${CHURCH}/arena-alliance-offense-blitz-list/`,
  },
  {
    team: 'Fantastic Four (MCU)',
    focus: 'Prima Franklin Richards.',
    counters: [
      {
        label: 'Secret Defenders',
        team: 'Secret Defenders',
        confidence: '3P',
        note: 'Lo Special di Black Cat stordisce Franklin.',
      },
    ],
    source: `${CHURCH}/fantastic-four-mcu/`,
  },
];
