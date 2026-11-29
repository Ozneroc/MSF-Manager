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
  /**
   * Slots left to right (1 = corner) when a source gives them; "A|B" alternatives, "*" = slot
   * the source leaves open.
   */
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

const post = (slug: string, date: string, title: string): GuideSource => ({
  label: title,
  url: `${BLOG}/${slug}`,
  date,
  confidence: 'OFF',
});

/** Guides from the official posts (read 29.11.2026), with earlier 3P line-ups where they exist. */
const FROM_OFFICIAL: TeamGuide[] = [
  {
    team: 'Savage Land',
    aliases: ['SavageLand'],
    members: ['Sauron', 'Ka-Zar', 'Cyclops (Mighty)', 'Rogue', 'X-23'],
    roles: {
      Sauron: 'Controller',
      'Ka-Zar': 'Support',
      'Cyclops (Mighty)': 'Brawler',
      Rogue: 'Protector',
      'X-23': 'Brawler',
    },
    modes: ['Wojna — atak (premie Wojny)'],
    how: [
      'Najsilniejsze efekty włączają się w Wojnie przy 3 sojusznikach Savage Land; Rogue i X-23 dostały duże podbicie statystyk.',
      'Sauron: Dino Descent bije wszystkich (Disrupted, Trauma, Defense Down), skraca Immunity i Taunt o 3, Ability Block na Brawlerów; nie do uniknięcia ani zablokowania.',
      'Pasywka Saurona: wróg z Disrupted dostaje Bleed w swojej turze; w Wojnie z 3 SL wrogowie nie zmieniają Speed Bara, ich Assist Chance −100%, odporni na Trauma też ją dostają.',
      'Cyclops (Mighty): X-Cross rozsiewa negatywy (bez Stun i Heal Block) z celu na resztę wrogów; Optic Onslaught bije wszystkich, przedłuża efekty, 3 Bleed.',
      'Cyclops na start Wojny: +10% Speed Bar dla SL i strzał w najszybszego wrogiego Controllera; z 3 SL wrogowie bez Speed Up, dopóki on nie ruszy; SL nie dostaje Slow.',
      'Ka-Zar: zamienia negatywy sojuszników na pozytywy, Safeguard i Defense Up, leczy 3 najbardziej rannych; z 3 SL bez Bleed, póki ma Defense Up; wrogowie −100% szansy na Revive.',
    ],
    lineup: 'Rogue i X-23 obok siebie (osłaniają nowe postacie); Sauron rusza pierwszy (3P).',
    iso: { Sauron: 'Raider' },
    beats: [
      'topowe drużyny Wojny, które nie mają Annihilusa',
      'drużyny oparte na Bleed, w tym Symbiote Six z Knullem (Ka-Zar)',
    ],
    weak: [
      'wpis obiecuje wygrane tylko z drużynami bez Annihilusa',
      'kluczowe efekty wymagają Wojny i 3 sojuszników Savage Land',
      '3P: min. 3 Diamenty na X-23 i Rogue, maks. Basic Cyclopsa (Mighty) w Wojnie',
    ],
    unlock: [
      'Cyclops (Mighty): Mighty Tower od 13.11 (Omega 7★/7 RS + 2 Diamenty) albo oferty',
      'Sauron, Ka-Zar, Cyclops (Mighty): Mutant Hunger od 20.11 — 1★ za darmo',
      'Pocket Dimension od 20.11: Omega 50 shardów Ka-Zara i Saurona, 200 X-23',
    ],
    sources: [
      post('blog-update-10-28-26', '2026-10-28', 'Savage Land: Rule Alliance War'),
      post('blog-update-11-6-26', '2026-11-06', 'The Mighty Tactician'),
      post('blog-update-11-13-26', '2026-11-13', 'The Will of Doom'),
      church('savage-land', 'Savage Land'),
    ],
    checked: '2026-11-29',
  },
  {
    team: 'Menace',
    members: ['Sabretooth (Breaker)', 'Blob', 'Toad', 'Silver Samurai', 'Stryfe'],
    roles: {
      'Sabretooth (Breaker)': 'Controller',
      Toad: 'Controller',
      Blob: 'Protector',
      'Silver Samurai': 'Protector',
      Stryfe: 'Protector',
    },
    modes: ['Wojna — atak'],
    how: [
      'Sabretooth (Breaker) jest plug-and-play: żadna umiejętność nie zależy od drużyny — działa z Menace albo w dowolnym ataku w Wojnie.',
      'Ultimate: Corruption na Defense Up wszystkich wrogów (Safeguard nie chroni), 800% zamiast 400% przeciw Immunity; w Wojnie nie do uniknięcia.',
      'W ataku: Disrupted na wszystkich i Exhausted (stos za każdy udany atak, maks. 5); wróg z Exhausted nie nakłada Battlefield Effects, Ultimate zabiera mu 3 Special Energy.',
      'Stryfe: główne źródło Barrier; w ataku Special czyści negatywy i daje Speed Bar oraz energię Controllerom i Protectorom Menace.',
      'Silver Samurai zbiera Charged (do 10) na Barrier, Taunt i Revive Once; z Charged i Deflect Menace ma w ataku +3000% Resistance.',
      'Blob: w ataku Deflect i Defense Up dla Menace, Deathproof poniżej 50% Health; Toad: do 75% Dodge z Blobem.',
    ],
    lineup: 'Toad tylko z Blobem; nie łącz Sabretootha z Mephisto (traci Exhausted).',
    beats: [
      'obrony z Odinem, Mephisto i Retconem (Sabretooth)',
      'drużyny stackujące Deathproof (Toad) i Safeguard + Immunity',
      'reguła sezonu od 8.11: wrogi Blue Marvel i Xavier dostają 2 Exhausted',
    ],
    weak: [
      'z sojusznikiem, który sam nakłada Exhausted (np. Mephisto), Sabretooth traci efekty Exhausted',
      'większość mocy Toada wymaga Bloba',
      'przeróbka usunęła dawne premie Brotherhood, Weapon X i Marauders',
      'reguła przeciw Blue Marvelowi i Xavierowi tylko do końca rozdziału',
    ],
    unlock: ['Sabretooth (Breaker): Breaker Event od 2.11; kolejne runy dadzą więcej shardów'],
    sources: [
      post('blog-update-10-27-26', '2026-10-27', 'Sabretooth (Breaker): Corrupt War Defenses'),
      post('blog-update-11-05-26', '2026-11-05', 'New War Season and War Tech Updates'),
      church('menace', 'Menace'),
    ],
    checked: '2026-11-29',
  },
  {
    team: 'Nightreavers',
    aliases: ['Nightreaver'],
    members: ['Dracula', 'Morbius', 'Oath', 'Blade', 'Kestrel (Zombie)'],
    roles: { Dracula: 'Brawler' },
    modes: ['Wojna — atak'],
    how: [
      'Trzyosobowa drużyna (Dracula, Morbius, Oath); kluczowe efekty wymagają 2 sojuszników Nightreaver, czyli pełnego tria — 2 miejsca dobierasz sam.',
      'Dracula: na koniec każdej tury wrogowie z Bleed dostają obrażenia od Bleed; każdy Bleed na wrogu daje mu energię, Speed Bar i czyści negatyw.',
      'W ataku z 2 Nightreaverami Bleed wchodzi na odpornych, a zabici przez Symphonic Darkness nie mogą wstać.',
      'Morbius: z Draculą wrogowie z Bleed mają −50% Damage i Resistance; w ataku wrogowie bez Taunt i bez napełniania Speed Bara. Oath kończy: Bleed, Exposed, Trauma.',
      'Wolne miejsca: Blade (wampiry dostają Defense Up i Safeguard na start) i postacie z Bleed, np. Kestrel (Zombie) lub Scorpion.',
    ],
    beats: ['obrony Winter Guard, warianty Brimstone i Shadow Conclave'],
    weak: [
      'tylko 3 postacie Nightreaver',
      'Bleed na odpornych działa tylko w ataku w Wojnie',
      'Dracula był tylko w King of the Night (19.10–2.11), następna okazja w 2027',
      '3P: min. 3 Diamenty na Morbiusie i Oath',
    ],
    sources: [
      post('blog-update-10-13-26', '2026-10-13', 'A Bite After Dark'),
      post('blog-update-10-16-26', '2026-10-16', 'King of the Vampires'),
    ],
    checked: '2026-11-29',
  },
  {
    team: 'West Coast Avengers',
    aliases: ['WestCoastAvenger', 'WCA'],
    members: ['Wasp (Janet)', 'Hawkeye', 'Tigra', 'Mockingbird', 'War Machine'],
    roles: { 'Wasp (Janet)': 'Controller', Tigra: 'Protector' },
    modes: ['Wojna — atak'],
    how: [
      'Wasp (Janet): Offense Up dla siebie i Hawkeye na start, potem co turę; w ataku WCA z Offense Up nie dostaje Trauma ani Disrupted.',
      'W ataku z 3 WCA wrogowie nie napełniają ani nie obniżają Speed Bara, a gdy Wasp ma Offense Up — nie startują z Immunity ani Deathproof.',
      'Special: asysta Hawkeye i War Machine (z Offense Up dołączają Tigra i Mockingbird); w ataku Safeguard dla WCA.',
      'Ultimate w ataku: czyści Immunity, Stun na celu, Trauma na cel i sąsiadów.',
      'Globalna reguła Wojny (od 21.09, w sezonie Savage Showdown nadal): WCA w swojej turze zamieniają Offense Down.',
    ],
    positions: ['Tigra', 'War Machine'],
    lineup: 'Tigra (Protector) w rogu, War Machine obok niej (3P).',
    beats: [
      'Shadow Conclave, Retcon, Winter Guard (oficjalnie), a po passie #3 także Brimstone',
      'z Awakened Abilities rozbiera Retcona i rzuca wyzwanie Xavierowi i Blue Marvelowi',
    ],
    weak: [
      'z Blue Marvelem i Xavierem to wyrównana walka, nie pewna kontra',
      'Tigra i Mockingbird dołączają do Special tylko, gdy Wasp ma Offense Up',
      'Awakened Abilities Wasp tylko z Premium Plus kupionym na stronie',
    ],
    unlock: ['Wasp (Janet): Chapter Battle Passy #1–#4, od 8.11 nagroda War Tech'],
    sources: [
      post('blog-update-9-14-26', '2026-09-14', 'West Coast, the Best Coast'),
      post('blog-update-9-18-26', '2026-09-18', 'Small Hero, Big Impact'),
      post('blog-update-10-16-26', '2026-10-16', 'King of the Vampires'),
      church('west-coast-avenger', 'West Coast Avengers'),
    ],
    checked: '2026-11-29',
  },
  {
    team: 'A.I. Avengers',
    aliases: ['AIAvenger'],
    members: ['Jocasta', 'Human Torch (Jim)', 'Hawkeye (Robot)', 'Ultron', 'Vision'],
    roles: { Jocasta: 'Support', 'Human Torch (Jim)': 'Controller', 'Hawkeye (Robot)': 'Blaster' },
    modes: ['Crucible'],
    how: [
      'Plan: obłożyć wrogów Exposed, zdjąć im obronę (Barrier, flipy, Taunt zamieniany w Exposed) i zamienić stosy Exposed na obrażenia.',
      'Jocasta: Repair — zamienia negatywy, awaryjne leczenie; w Crucible z 3 A.I. Avengers sojusznicy z Repair odporni na Blind, Trauma i Silence.',
      'Human Torch (Jim): główne źródło Exposed (z 3 A.I. Avengers przy każdym ataku sojusznika); w Crucible zabiera wrogim Brawlerom i Blasterom 2 Ultimate Energy.',
      'Hawkeye (Robot): Bonus Attack za każdy Exposed (maks. 5); w Crucible wrogowie z Exposed bez Block i Dodge.',
      'Ultron w Crucible z 3 A.I. Avengers dostaje Taunt; Vision: Ability Block, Speed Bar, energia.',
    ],
    beats: ['w Crucible: Exalted X-Men, Daring Warriors, New Mutants, a także Knull i Mephisto'],
    weak: [
      'Annihilus, Blue Marvel i Xavier wciąż mogą się przebić',
      'każde Defense Down zdejmuje 1 Repair, a śmierć Jocasty czyści Repair wszystkim',
    ],
    unlock: [
      'Jocasta i Hawkeye (Robot): oferty i orby (625 PC); Human Torch (Jim): Kyln: Code Blazes',
      '1.12: Defiance Sequence Leaderboard — 5 Diamentów dla Hawkeye (Robot), Human Torch (Jim), Jocasty',
    ],
    sources: [
      post('blog-update-9-22-26', '2026-09-21', 'Repair, Reload, Repeat'),
      post('blog-update-10-2-26', '2026-10-02', 'Rage with the Machines'),
      post('blog-update-10-23-26', '2026-10-23', 'The Mechanical Marksman'),
      post('blog-update-11-27-26', '2026-11-26', 'Deck the Danger Room'),
    ],
    checked: '2026-11-29',
  },
  {
    team: 'Iron Raiders',
    aliases: ['IronRaider'],
    members: ['Iron Monger', 'Ulysses Klaue', 'Whiplash', 'Crossbones', 'Yellowjacket'],
    roles: { 'Iron Monger': 'Blaster', 'Ulysses Klaue': 'Support', Whiplash: 'Controller' },
    modes: [
      'Raidy (główny)',
      'Wojna (drugi; w sezonie Savage Showdown +20% w obronie)',
      'Fallen Asgard',
    ],
    how: [
      'Iron Monger: Special i Ultimate biją wszystkich i nakładają Slow; w Raidach każdy pozytywny efekt daje Ability Energy; powyżej 50% Health drużyna nie dostaje Defense Down.',
      'Ulysses Klaue: Barrier dla wszystkich na start w każdym trybie, Regeneration i leczenie; w Raidach Immunity na start.',
      'Whiplash: Speed Up na start (z 3 Iron Raiders dla całej drużyny), kopiuje i zdejmuje pozytywy wrogów; w Raidach +10% Speed Bar.',
      'Crossbones: Counter, Taunt, 2 Deathproof; Yellowjacket: 2 Evade dla drużyny po pierwszym Special/Ultimate.',
    ],
    beats: [
      'Trepidation: węzeł 5 i wspólny boss (węzeł 6) Boss Raidu',
      'The Destroyer w Fallen Asgard (z Timeless Eternals i Daring Warriors)',
    ],
    unlock: [
      'Iron Monger i Ulysses Klaue: Savage Land Expedition Orbs (od 6.11); Whiplash: Kyln: Code Whiplash',
    ],
    sources: [
      post('blog-update-8-25-26', '2026-08-25', 'Iron Raiders: Raid Machines'),
      post('blog-update-9-10-26', '2026-09-11', 'A Suit with a Grudge'),
      post('blog-update-11-05-26', '2026-11-05', 'New War Season and War Tech Updates'),
      post('blog-update-11-6-26', '2026-11-06', 'The Mighty Tactician'),
    ],
    checked: '2026-11-29',
  },
  {
    team: 'Timeless Eternals',
    aliases: ['TimelessEternal'],
    members: ['Gilgamesh', 'Thena', 'Kingo', 'Ikaris', 'Sersi'],
    roles: { Gilgamesh: 'Support', Thena: 'Protector', Kingo: 'Blaster' },
    modes: ['Wojna (w sezonie Savage Showdown +20% w obronie)', 'Battleworld'],
    how: [
      'Drużyna na długie walki; Gilgamesh to jedyne źródło Eternal Saga (z 3 sojusznikami Timeless Eternal na start w Wojnie i Battleworld).',
      'Eternal Saga: odporność na ataki procentowe od Health, duży Block, w Wojnie Focus; brak Trauma, Bleed, Vulnerable, Exhausted i Darkness.',
      'Gilgamesh: dzieli Drain; darmowy Special, gdy 5+ wrogów ma Deathproof, Speed Up lub Offense Up.',
      'Thena: najwięcej źródeł Taunt w grze; z Eternal Saga wrogowie nie nakładają Battlefield Effects na jej stronę.',
      'Kingo: Ultimate powtarza się po każdym zabójstwie i zdejmuje Revive Once i Charged; Ikaris daje Deathproof, Sersi w Wojnie Barrier.',
    ],
    beats: [
      'drużyny masowo nakładające Offense Up lub Speed Up (w tym Menace i WCA — SZAC.)',
      'The Destroyer w Fallen Asgard',
    ],
    weak: [
      'Gilgamesh z Disrupted nie odnawia Eternal Saga Specialem',
      'Eternal Saga i większość premii tylko w Wojnie i Battleworld',
      'na tę obronę: najpierw Gilgamesh (Brimstone + Oath, Symbiote Six + Oath bez Riota — 3P)',
    ],
    unlock: [
      'Thena i Gilgamesh: od 13.11 w orbach Basic/Premium/Mega; Kingo: Spider-Man Tower (wrzesień)',
    ],
    sources: [
      post('blog-update-7-29-26', '2026-07-29', 'Timeless Eternals: Built to Outlast'),
      post('blog-update-11-05-26', '2026-11-05', 'New War Season and War Tech Updates'),
      post('blog-update-11-13-26', '2026-11-13', 'The Will of Doom'),
    ],
    checked: '2026-11-29',
  },
  {
    team: 'Amazing Avengers',
    aliases: ['AmazingAvenger'],
    members: ['Blade (Mighty)', 'Spider-Woman (Julia)', 'Rachel Cole-Alves', 'Spider-Man', 'Hulk'],
    roles: {
      'Blade (Mighty)': 'Support',
      'Spider-Woman (Julia)': 'Controller',
      'Rachel Cole-Alves': 'Blaster',
    },
    modes: [
      'Raidy (Trepidation)',
      'Wojna (przeciw drużynom rajdowym)',
      'Crucible (obrona budżetowa etapu 2, S25)',
    ],
    how: [
      'Blade (Mighty): leczenie, Barrier i energia przy śmierci wroga i obrażeniach od Bleed; Ultimate wskrzesza Amazing Avenger z 50% Health.',
      'Spider-Woman (Julia): w Raidach z 3 AA skraca Safeguard wrogów o 2 co turę; dopóki nie ruszy, wrogowie nie zmieniają Speed Bara i nie dostają Charged ani Taunt.',
      'Rachel Cole-Alves: Bleed i Defense Down; +10% Crit Chance za każdego wroga z Bleed (maks. +50%).',
      'Hulk: Taunt na start (z 3 AA także Immunity), Charged przy trafieniu; Spider-Man: Ultimate czyści pozytywy.',
    ],
    beats: ['Trepidation: węzeł 4 i wspólny boss Boss Raidu; od D8 obowiązkowi (3P)'],
    weak: ['w Wojnie wpis obiecuje tylko walkę z innymi drużynami rajdowymi'],
    unlock: [
      'Blade (Mighty): Mighty Tower: Blade; Rachel Cole-Alves: Hard Nexus 5-9 od 13.11; Spider-Woman (Julia): Character Store od 13.11',
    ],
    sources: [
      post('blog-update-6-25-26', '2026-06-25', 'Amazing Avengers: Conquer the Trepidation Raid'),
      post('blog-update-11-13-26', '2026-11-13', 'The Will of Doom'),
    ],
    checked: '2026-11-29',
  },
];

/** Search snippets of marvel.church team pages (29.11.2026; the pages' own dates are unknown). */
const SNIPPET = '2026-11-29';
const snippet = (page: string, label: string): GuideSource => ({
  label: `marvel.church: ${label} (skrawek)`,
  url: `${CHURCH}/${page}/`,
  date: SNIPPET,
  confidence: '3P',
});

const FROM_SNIPPETS: TeamGuide[] = [
  {
    team: 'Daring Warriors',
    aliases: ['DaringWarrior'],
    members: ['Eclipse', 'Daredevil', 'Night Thrasher', 'Jessica Jones', 'Speedball'],
    roles: {
      Eclipse: 'Protector',
      Daredevil: 'Brawler',
      Speedball: 'Brawler',
      'Night Thrasher': 'Controller',
      'Jessica Jones': 'Controller',
    },
    modes: ['Crucible', 'Fallen Asgard'],
    how: [
      'Kolejność tur stała i przewidywalna: Eclipse (Speed 128), Night Thrasher (124), Daredevil (123), Speedball (122), Jessica Jones (114) — drużyna nie podnosi sobie Speed, dopiero po pierwszej turze Night Thrashera wróg może to zmienić.',
      'Crucible S25, etap 2: najlepsza obrona Daring Warriors + Odin (bez Jessiki Jones).',
      'Polecana na The Destroyer w Fallen Asgard (OFF, z Timeless Eternals i Iron Raiders).',
    ],
    positions: ['Eclipse', 'Daredevil', 'Night Thrasher', 'Jessica Jones', 'Speedball'],
    lineup:
      'Eclipse w rogu, obok Daredevil, Night Thrasher w środku, obok Jessica Jones, Speedball w drugim rogu — pozycja nie jest krytyczna (brak klasycznego Protectora z Taunt).',
    iso: { 'Jessica Jones': 'Fortifier' },
    sources: [
      snippet('daring-warrior', 'Daring Warrior'),
      post('blog-update-11-6-26', '2026-11-06', 'The Mighty Tactician'),
    ],
    checked: SNIPPET,
  },
  {
    team: 'Omen',
    members: [
      'Silver Surfer (Breaker)',
      'Minn-Erva',
      'Ebony Maw',
      'Ronan the Accuser',
      'Cull Obsidian',
    ],
    modes: ['Wojna — atak', 'Crucible — atak'],
    how: [
      'W ataku w Wojnie przywódczyni wzywa Silver Surfera (Breaker) do ataku na główny cel (bez niego — sojusznika Omen z najwyższym Damage).',
      'Gdy sojusznik użyje Ultimate, Surfer nakłada na losowego wroga Unstable Singularity; atak na takiego wroga wywołuje dodatkowe uderzenie Surfera (strona podaje sprzecznie 250% i 350% Piercing).',
      'Minn-Erva w ataku z 3 Omen: kradnie łącznie 30% Health wszystkim wrogom i skraca ich pozytywy o 2; Special Ebony Maw zadaje obrażenia tylko, gdy Surfer jest wzywany.',
    ],
    positions: ['Silver Surfer (Breaker)', 'Minn-Erva'],
    lineup: 'Silver Surfer (Breaker) w rogu, Minn-Erva obok niego.',
    beats: ['najlepszy atak na Absolute A-Force (raport 14.10)'],
    sources: [snippet('omen', 'Omen'), church('omen', 'Omen')],
    checked: SNIPPET,
  },
  {
    team: 'Absolute A-Force',
    aliases: ['AbsoluteAForce'],
    members: ['Kahhori', 'Medusa', 'Ms. Marvel (Classic)', 'Ironheart', 'Wasp'],
    modes: ['Wojna — atak i obrona', 'Crucible', 'Battleworld'],
    how: [
      'Kolejność tur: Kahhori, Medusa, Ms. Marvel (Classic), Ironheart, Wasp.',
      'Kahhori to rdzeń: Exposed i — z czterema sojusznikami — blokada napełniania Speed Bara wrogów.',
      'Ms. Marvel (Classic) chroni stosami Charged i leczy drużynę; pasywka Medusy w Wojnie obniża Resistance wrogów; Ultimate Wasp mocno rośnie na maksymalnym poziomie.',
    ],
    beats: ['według strony ok. 99% drużyn Wojny poza drużynami z Odinem i Mephisto'],
    weak: ['drużyny z Odinem i Mephisto; na tę obronę zwykle najpierw Kahhori'],
    sources: [snippet('absolute-a-force', 'Absolute A-Force')],
    checked: SNIPPET,
  },
  {
    team: 'Phoenix Force',
    aliases: ['PhoenixForce'],
    members: [
      'Phoenix',
      'Omega Red (Phoenix Force)',
      'Magneto (Phoenix Force)',
      'Toxin',
      'Mister Fantastic (MCU)',
    ],
    roles: {
      Phoenix: 'Controller',
      'Omega Red (Phoenix Force)': 'Brawler',
      'Magneto (Phoenix Force)': 'Blaster',
    },
    modes: ['Crucible'],
    how: [
      'Trio Phoenix Force: Phoenix kontroluje i po śmierci wraca jako Dark Phoenix; Omega Red (PF) bije wielu wrogów; Magneto (PF) — ciężki Piercing.',
      'W Crucible: Awakened Ultimate Phoenix z Omega Redem nakłada Trauma i Ability Block; maks. Special Magneto z 2+ sojusznikami PF ma 100% Piercing; Dark Phoenix może wskrzesić Omega Reda z 65% Health.',
      'Crucible S25, etap 3: + Toxin + Mister Fantastic (MCU) lub Whiplash.',
    ],
    iso: {
      Phoenix: 'Skirmisher',
      'Magneto (Phoenix Force)': 'Striker',
      'Omega Red (Phoenix Force)': 'Raider',
    },
    weak: ['min. 3 Diamenty na Phoenix (najlepiej 5), na Magneto i Omega Redzie jak najwięcej'],
    sources: [
      snippet('phoenix-force', 'Phoenix Force'),
      church('cosmic-crucible-ultimate-32', 'Crucible U32'),
    ],
    checked: SNIPPET,
  },
  {
    team: 'New Mutants',
    aliases: ['NewMutant'],
    members: ['Warlock', 'Sunspot', 'Wolfsbane', 'Cannonball', 'Magik'],
    roles: {
      Warlock: 'Controller',
      Sunspot: 'Blaster',
      Wolfsbane: 'Brawler',
      Magik: 'Support',
      Cannonball: 'Protector',
    },
    modes: ['Crucible', 'Wieże'],
    how: [
      'Special Warlocka to główne oczyszczanie: zabiera negatywy sojuszników, zamienia je w pozytywy, bije wszystkich i nakłada Silence; maks. pasywka chroni drużynę przed Stun, Defense Down i Exposed do końca jego pierwszej tury.',
      'Cannonball: maks. Ultimate stunuje cel; w Crucible pasywka daje sojusznikom bez Defense Up Damage Reduction i Resistance.',
      'Wolfsbane daje sobie i drużynie Counter; Sunspot buduje Charged i nakłada Bleed — z Charged rośnie jego leczenie i obrażenia.',
      'Crucible S25, etap 5: + Silver Surfer (Breaker) albo Mephisto zamiast Magik.',
    ],
    positions: ['Cannonball', '*', 'Wolfsbane', '*', 'Warlock'],
    lineup: 'Cannonball (Taunt) w rogu, Warlock w przeciwnym rogu, Wolfsbane w środku.',
    iso: { Cannonball: 'Raider' },
    weak: ['Dread bije ją ▲▲ (Crucible)'],
    sources: [snippet('new-mutant', 'New Mutant')],
    checked: SNIPPET,
  },
  {
    team: 'Immortal Weapon',
    aliases: ['ImmortalWeapon'],
    members: ['Steel Serpent', 'Lady Bullseye', 'Sword Master', 'Iron Fist (WWII)', 'Iron Fist'],
    roles: {
      'Iron Fist (WWII)': 'Support',
      'Steel Serpent': 'Controller',
      'Lady Bullseye': 'Brawler',
      'Sword Master': 'Brawler',
      'Iron Fist': 'Brawler',
    },
    modes: ['Raidy (węzły Mystic)', 'Wojna', 'Crucible'],
    how: [
      'Steel Serpent asystuje wszystkim; maks. pasywka daje drużynie odporność na Vulnerable w Raidach, maks. Special zbija wrogom 25% Speed Bara.',
      'Lady Bullseye: maks. pasywka daje Immunity na start, maks. Special odwraca wszystkie pozytywy celów; jest też Thunderboltem.',
      'Trepidation: wymagana od poziomu 2 (3P); Crucible S25 etap 1 — obrona budżetowa z Captain Britain.',
    ],
    positions: ['Steel Serpent', 'Lady Bullseye', 'Sword Master', 'Iron Fist (WWII)', 'Iron Fist'],
    lineup:
      'Steel Serpent w rogu (przejmuje Taunt od Iron Fista i chroni drużynę), obok Lady Bullseye, Sword Master w środku, obok Iron Fist (WWII), Iron Fist w drugim rogu.',
    iso: {
      'Lady Bullseye': 'Raider',
      'Steel Serpent': 'Skirmisher',
      'Iron Fist (WWII)': 'Striker',
    },
    weak: ['Dread bije Immortal Weapon + Void Knight ▲▲▲ (Crucible)'],
    unlock: ['Time Heist od 27.11: skok na poziom 60 daje drużynę Immortal Weapon (OFF)'],
    sources: [
      snippet('immortal-weapon', 'Immortal Weapon'),
      post('blog-update-11-27-26', '2026-11-26', 'Deck the Danger Room'),
    ],
    checked: SNIPPET,
  },
];

export const TEAM_GUIDES: TeamGuide[] = [...FROM_OFFICIAL, ...FROM_REPORTS, ...FROM_SNIPPETS];
