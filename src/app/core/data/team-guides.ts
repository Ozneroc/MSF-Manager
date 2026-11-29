/**
 * Team knowledge base — how each team works, its line-up, roles, ISO-8, what it beats and its
 * limits, with sources and dates. The app shows it as "Poradnik drużyny" and uses `positions`
 * and `lineup` to line squads up. Filled from official MSF posts (read on the site, 29.11.2026)
 * and earlier research reports (search snippets of fan sites, marked 3P). marvel.church forbids
 * AI agents in its robots.txt, so its pages are not fetched — only search snippets are used.
 *
 * Add a team when a post or guide says something concrete; mark each source's confidence.
 */
export type GuideRole = 'Protector' | 'Brawler' | 'Blaster' | 'Controller' | 'Support';

export interface GuideSource {
  label: string;
  url: string;
  /** ISO date of the post or of the research. */
  date: string;
  /** OFF = official post, 3P = fan site (search snippet), YT = video title, SZAC. = inference. */
  confidence: string;
}

export interface TeamGuide {
  /** Team name as in `known-meta.ts` or the game's trait name. */
  team: string;
  /** Other names: trait ids ("SavageLand"), short names. */
  aliases?: string[];
  members: string[];
  roles?: Record<string, GuideRole>;
  /** Where the team is played (UI text). */
  modes: string[];
  /** How it works, in short (UI text). */
  how: string[];
  /** Slots left to right (1 = corner) when a source gives them; "A|B" alternatives allowed. */
  positions?: string[];
  /** Line-up advice in words. */
  lineup?: string;
  iso?: Record<string, string>;
  /** What it beats or was built against. */
  beats?: string[];
  /** Limits and traps. */
  weak?: string[];
  /** Where its characters come from (dated). */
  unlock?: string[];
  sources: GuideSource[];
  /** ISO date the entry was last checked. */
  checked: string;
}

export const TEAM_GUIDES_AS_OF = '29 listopada 2026';

const CHURCH = 'https://www.marvel.church';
const BLOG = 'https://marvelstrikeforce.com/en/updates';
/** Research of 4.11.2026 (search snippets of fan sites). */
const REPORT = '2026-11-04';
const church = (page: string, label: string): GuideSource => ({
  label: `marvel.church: ${label}`,
  url: `${CHURCH}/${page}/`,
  date: REPORT,
  confidence: '3P',
});

/** Guides built from the research reports (fan sites, 3P) — official facts are added on top. */
const FROM_REPORTS: TeamGuide[] = [
  {
    team: 'Symbiote Six',
    aliases: ['Symbiote'],
    members: ['Quicksilver (Symbiote)', 'Riot', 'Toxin', 'Venom', 'Knull'],
    roles: { Riot: 'Protector' },
    modes: ['Arena', 'Crucible', 'Wojna'],
    how: [
      'Speed i Focus symbiontów nie spadają od negatywnych efektów.',
      'Riot jako Protector: Taunt, przejmuje negatywy, leczy; Quicksilver (Symbiote) to silnik: Speed Bar, leczenie, rozkład obrażeń.',
      'W Arenie i Crucible gra 3–4 symbionty + 1–2 plug-and-play (Professor Xavier, Annihilus albo Knull); na Arenie wystarczy 2 sojuszników z drużyny.',
      'Od wersji 10.8 (17.11) poprawiono błąd: pasywka Quicksilvera (Symbiote) leczyła za dużo (OFF).',
    ],
    beats: ['obrona etapu 1 w Crucible S25 (z Professorem Xavierem)'],
    weak: [
      'manipulacja Speed Barem działa (spowolnienie nie)',
      'na tę obronę: najpierw Riot, potem Quicksilver (Symbiote), potem Toxin',
      'Savage Land zaprojektowano przeciw wersji z Knullem (OFF)',
    ],
    sources: [
      church('symbiote-six', 'Symbiote Six'),
      {
        label: 'Version 10.8 Release Notes',
        url: `${BLOG}/blog-update-11-17-26-2`,
        date: '2026-11-17',
        confidence: 'OFF',
      },
    ],
    checked: '2026-11-29',
  },
  {
    team: 'Fantastic Four (MCU)',
    aliases: ['FantasticFourMCU'],
    members: [
      'Franklin Richards',
      'Invisible Woman (MCU)',
      'Mister Fantastic (MCU)',
      'Human Torch',
      'The Thing',
    ],
    modes: ['Arena', 'Crucible', 'Wojna'],
    how: [
      'Trzon to Franklin Richards, Invisible Woman (MCU) i Mister Fantastic (MCU); The Thing i Human Torch często zostają poza składem.',
      'Dokładki: Professor Xavier, Nightcrawler, Odin, Quasar, Emma Frost albo Mephisto — dzięki pasywce Franklina ruszają dużo szybciej.',
      'W Wojnie The Thing ma +75% Speed Bar i rusza pierwszy.',
      'Crucible S25, etap 6: najlepiej + Sentry + Blue Marvel, opcjonalnie + Captain Britain + Nightcrawler.',
    ],
    lineup:
      'Franklin rusza pierwszy, Invisible Woman (MCU) druga (gdy wróg zablokuje Speed Bar: najpierw Invisible Woman, The Thing ostatni).',
    iso: { 'Franklin Richards': 'Skirmisher', 'Invisible Woman (MCU)': 'Striker' },
    weak: [
      'na tę obronę: najpierw Franklin (np. Secret Defenders — Special Black Cat go stunuje)',
      'Invisible Woman (MCU) na 1–3 Diamentach radzi sobie z wrogim Xavierem dopiero przy 6–7 Red Stars',
    ],
    sources: [
      church('fantastic-four-mcu', 'Fantastic Four (MCU)'),
      church('cosmic-crucible-the-best-defensive-setup', 'Crucible S25'),
    ],
    checked: REPORT,
  },
  {
    team: 'Annihilators',
    aliases: ['Annihilator'],
    members: ['Gorr', 'Ultimus', 'Silver Surfer', 'Thanos (Endgame)', 'Gladiator'],
    modes: ['Arena', 'Wojna'],
    how: [
      'Gladiator i Thanos (Endgame) są obowiązkowi; gracze endgame wymieniają Silver Surfera lub Ultimusa na postacie Mythic.',
      'Często z Knullem albo Mephisto jako piątym.',
    ],
    positions: ['Gorr', 'Thanos (Endgame)', 'Silver Surfer', 'Ultimus', 'Gladiator'],
    lineup:
      'marvel.church: Gorr w rogu, Silver Surfer w środku, Thanos (Endgame) między nimi, Ultimus obok Gladiatora (gdy Surfer ma więcej Health niż Ultimus, on staje obok Gladiatora). Theria od lewej: Gladiator – Ultimus – Silver Surfer – Thanos (Endgame) – Gorr.',
    weak: [
      'wersję z Knullem biją Brimstone i Undying, z Mephisto — Fantastic Four (MCU); na Mephisto działa Odin',
    ],
    sources: [church('annihilators', 'Annihilators')],
    checked: REPORT,
  },
  {
    team: 'Brimstone',
    members: [
      'Daimon Hellstrom',
      'Hellcat',
      'Living Mummy',
      'Strange (Heartless)',
      'Elsa Bloodstone',
    ],
    modes: ['Wojna — atak i obrona'],
    how: [
      'Wrogowie nie napełnią sobie Speed Bara ani nie obniżą go Brimstone.',
      'Najbardziej uniwersalny atak dla gracza bez endgame’u; dokładki: Odin, Oath, Kang, Cable, Professor Xavier, Apocalypse.',
    ],
    lineup: 'Daimon Hellstrom zawsze rusza pierwszy — otwórz jego Ultimate.',
    beats: [
      'Hellfire Club ▲▲▲, Accursed ▲▲▲',
      'z Xavierem Winter Guard ▲▲▲ (z Apocalypse ▲▲)',
      'z Oath/Kangiem/Cable Timeless Eternals (najpierw Gilgamesh)',
    ],
    weak: [
      'nie blokuje obniżania statystyki Speed — Emma Frost (−10% Speed) to główna odpowiedź',
      'na Shadow Conclave ▼▼ (potrzebuje dużej przewagi)',
      'jako obronę biją go Nightreavers, West Coast Avengers i Shadow Conclave (OFF)',
    ],
    sources: [
      church('brimstone', 'Brimstone'),
      church('defense-team-counters', 'AW Team Counters'),
    ],
    checked: REPORT,
  },
  {
    team: 'Winter Guard',
    aliases: ['WinterGuard', 'Winterguard'],
    members: ['Ursa Major'],
    modes: ['Wojna', 'Crucible (obrona budżetowa)'],
    how: [
      'Do pierwszej tury Ursy Majora drużyna ma +50% Damage Reduction i Resistance, a przeciwnicy nie mogą dostać Immunity, Defense Up ani Possessed.',
      'Crucible S25: obrona budżetowa etapów 4 i 6.',
      'Od 27.11 Time Heist (skok na poziom 105) daje drużynę Winter Guard na poziomie 100 (OFF).',
    ],
    weak: [
      'trzy oficjalne drużyny zbudowano przeciw niej: West Coast Avengers, Nightreavers, Shadow Conclave (OFF)',
      'na tę obronę: przetrwaj okno do pierwszej tury Ursy Majora',
    ],
    sources: [
      church('winter-guard', 'Winter Guard'),
      {
        label: 'Deck the Danger Room (Time Heist)',
        url: `${BLOG}/blog-update-11-27-26`,
        date: '2026-11-26',
        confidence: 'OFF',
      },
    ],
    checked: '2026-11-29',
  },
  {
    team: 'Shadow Conclave',
    aliases: ['ShadowConclave'],
    members: ['Sylvie', 'Thanos', 'High Evolutionary', 'Executioner', 'Malekith'],
    modes: ['Wojna', 'Crucible (obrona budżetowa)'],
    how: [
      'Oficjalnie zbudowana do bicia Winter Guard i Brimstone.',
      'Crucible S25: obrona budżetowa etapu 4.',
    ],
    beats: ['Winter Guard (OFF)', 'Brimstone (OFF; Brimstone na nią ▼▼)'],
    weak: ['celują w nią West Coast Avengers i Nightreavers (OFF)'],
    sources: [
      {
        label: 'Powers Gather in Shadow',
        url: `${BLOG}/powers-gather-in-shadow`,
        date: REPORT,
        confidence: 'OFF',
      },
      church('shadow-conclave', 'Shadow Conclave'),
    ],
    checked: REPORT,
  },
  {
    team: 'Hellfire Club',
    aliases: ['HellfireClub'],
    members: ['Sebastian Shaw', 'Emma Frost', 'Azazel', 'Madelyne Pryor', 'Rachel Summers'],
    modes: ['Wojna — obrona'],
    how: ['Odeszła z rajdu Trepidation (17.09, OFF); nadal opcja obrony w Wojnie.'],
    weak: [
      'wiele ataków bije ją ▲▲▲: Brimstone, Undying, Secret Warriors, Secret Defenders, Illuminati',
      'na tę obronę: zastunuj Sebastiana Shawa (np. Specialem Black Cat)',
    ],
    sources: [
      church('alliance-war-defense-list', 'AW Defense'),
      {
        label: 'Trepidation Boss Raid',
        url: `${BLOG}/blog-update-9-17-26`,
        date: '2026-09-17',
        confidence: 'OFF',
      },
    ],
    checked: REPORT,
  },
  {
    team: 'Undying',
    members: [
      'Hela',
      'Scarlet Witch (Zombie)',
      'Kestrel (Zombie)',
      'Iron Man (Zombie)',
      'Juggernaut (Zombie)',
    ],
    modes: ['Wojna'],
    how: ['Event The Hunger (co roku w październiku) ma 8 progów z 2, 4 lub 5 postaciami Undying.'],
    beats: ['Hellfire Club ▲▲▲', 'Accursed ▲▲▲', 'Annihilators z Knullem'],
    weak: [
      'Astral + Blue Marvel ▲▲▲',
      'Professor Xavier i Brimstone blokują Undying Speed Up na starcie',
    ],
    sources: [church('undying', 'Undying')],
    checked: REPORT,
  },
  {
    team: 'Accursed',
    members: ['Juggernaut', 'Hellverine', 'Satana', 'The Hood', 'Baron Mordo'],
    modes: ['Crucible', 'Wojna'],
    how: ['Crucible S25, etap 2: optymalnie Accursed + Odin (zamiast Baron Mordo).'],
    weak: ['Undying, Brimstone i Secret Warriors biją ją ▲▲▲'],
    sources: [church('accursed', 'Accursed')],
    checked: REPORT,
  },
  {
    team: 'Exalted X-Men',
    aliases: ['ExaltedXMen'],
    members: ['Storm (Mighty)', 'Angel', 'Morph', 'Wolverine', 'Jubilee'],
    modes: ['Crucible'],
    how: [
      'Crucible S25, etap 4: najlepiej z Annihilusem lub Quasarem zamiast Jubilee albo Wolverine’a.',
      'Z Odinem zamiast Wolverine’a najwyżej oceniana kontra na Symbiote Six (+ Xavier) ▲▲▲.',
      'Od 10.8 (17.11) naprawiono pasywkę Angela przy Plates (OFF).',
    ],
    sources: [
      church('cosmic-crucible-counters', 'Crucible counters'),
      {
        label: 'Version 10.8 Release Notes',
        url: `${BLOG}/blog-update-11-17-26-2`,
        date: '2026-11-17',
        confidence: 'OFF',
      },
    ],
    checked: '2026-11-29',
  },
  {
    team: 'Dread',
    members: ['Scorpion (Breaker)', 'Mister Negative', 'Bullseye', 'Electro', 'Rhino'],
    modes: ['Crucible — tylko atak'],
    how: ['Tylko atak: Scorpion (Breaker) nie ma premii obronnych.'],
    beats: ['Immortal Weapon + Void Knight ▲▲▲', 'New Mutants ▲▲'],
    sources: [church('dread', 'Dread')],
    checked: REPORT,
  },
  {
    team: 'Secret Warriors',
    aliases: ['SecretWarrior'],
    members: ['Yo-Yo', 'Domino', 'Phantom Rider', 'Quake', 'Negasonic Teenage Warhead'],
    modes: ['Wojna — atak'],
    how: [
      'Tylko atak — w obronie traci premie.',
      'Od 27.11 Time Heist (skok na poziom 60) daje drużynę Secret Warriors (OFF).',
    ],
    beats: ['Hellfire Club ▲▲▲', 'Accursed ▲▲▲'],
    sources: [
      church('secret-warrior', 'Secret Warriors'),
      {
        label: 'Deck the Danger Room (Time Heist)',
        url: `${BLOG}/blog-update-11-27-26`,
        date: '2026-11-26',
        confidence: 'OFF',
      },
    ],
    checked: '2026-11-29',
  },
];

export const TEAM_GUIDES: TeamGuide[] = [...FROM_REPORTS];
