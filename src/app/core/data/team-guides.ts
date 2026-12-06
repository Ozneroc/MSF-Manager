/**
 * Team knowledge base — how each team works, its line-up, roles, ISO-8, what it beats and its
 * limits, with sources and dates. The app shows it as "Guida del team" and uses `positions`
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
  /** OFF = official post, 3P = fan site (search snippet), YT = video title, STIMA = inference. */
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

export const TEAM_GUIDES_AS_OF = '29 novembre 2026';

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
    modes: ['Arena', 'Crucible', 'Guerra'],
    how: [
      'Speed e Focus dei simbionti non calano per gli effetti negativi.',
      'Riot come Protector: Taunt, assorbe i negativi, cura; Quicksilver (Symbiote) è il motore: Speed Bar, cure, distribuzione dei danni.',
      'In Arena e Crucible giocano 3–4 simbionti + 1–2 plug-and-play (Professor Xavier, Annihilus o Knull); in Arena bastano 2 alleati del team.',
      'Dalla versione 10.8 (17/11) corretto un bug: la passiva di Quicksilver (Symbiote) curava troppo (OFF).',
    ],
    beats: ['difesa della fase 1 in Crucible S25 (con Professor Xavier)'],
    weak: [
      'la manipolazione della Speed Bar funziona (il rallentamento no)',
      'contro questa difesa: prima Riot, poi Quicksilver (Symbiote), poi Toxin',
      'Savage Land è stato progettato contro la versione con Knull (OFF)',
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
    modes: ['Arena', 'Crucible', 'Guerra'],
    how: [
      'Il nucleo è Franklin Richards, Invisible Woman (MCU) e Mister Fantastic (MCU); The Thing e Human Torch spesso restano fuori.',
      'Aggiunte: Professor Xavier, Nightcrawler, Odin, Quasar, Emma Frost o Mephisto — grazie alla passiva di Franklin partono molto prima.',
      'In Guerra The Thing ha +75% Speed Bar e parte per primo.',
      'Crucible S25, fase 6: meglio + Sentry + Blue Marvel, opzionalmente + Captain Britain + Nightcrawler.',
    ],
    lineup:
      'Franklin parte per primo, Invisible Woman (MCU) seconda (se il nemico blocca la Speed Bar: prima Invisible Woman, The Thing ultimo).',
    iso: { 'Franklin Richards': 'Skirmisher', 'Invisible Woman (MCU)': 'Striker' },
    weak: [
      'contro questa difesa: prima Franklin (es. Secret Defenders — lo Special di Black Cat lo stordisce)',
      'Invisible Woman (MCU) con 1–3 Diamanti regge contro uno Xavier nemico solo con 6–7 Red Stars',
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
    modes: ['Arena', 'Guerra'],
    how: [
      'Gladiator e Thanos (Endgame) sono obbligatori; i giocatori endgame sostituiscono Silver Surfer o Ultimus con personaggi Mythic.',
      'Spesso con Knull o Mephisto come quinto.',
    ],
    positions: ['Gorr', 'Thanos (Endgame)', 'Silver Surfer', 'Ultimus', 'Gladiator'],
    lineup:
      'marvel.church: Gorr in un angolo, Silver Surfer al centro, Thanos (Endgame) tra loro, Ultimus accanto a Gladiator (se Surfer ha più Health di Ultimus, va lui accanto a Gladiator). Theria da sinistra: Gladiator – Ultimus – Silver Surfer – Thanos (Endgame) – Gorr.',
    weak: [
      'la versione con Knull la battono Brimstone e Undying, quella con Mephisto i Fantastic Four (MCU); contro Mephisto funziona Odin',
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
    modes: ['Guerra — attacco e difesa'],
    how: [
      'I nemici non possono riempirsi la Speed Bar né abbassarla a Brimstone.',
      "L'attacco più versatile per chi non ha l'endgame; aggiunte: Odin, Oath, Kang, Cable, Professor Xavier, Apocalypse.",
    ],
    lineup: 'Daimon Hellstrom parte sempre per primo — apri con la sua Ultimate.',
    beats: [
      'Hellfire Club ▲▲▲, Accursed ▲▲▲',
      'con Xavier Winter Guard ▲▲▲ (con Apocalypse ▲▲)',
      'con Oath/Kang/Cable Timeless Eternals (prima Gilgamesh)',
    ],
    weak: [
      'non blocca la riduzione della statistica Speed — Emma Frost (−10% Speed) è la risposta principale',
      'contro Shadow Conclave ▼▼ (serve un grande vantaggio)',
      'in difesa lo battono Nightreavers, West Coast Avengers e Shadow Conclave (OFF)',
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
    modes: ['Guerra', 'Crucible (difesa economica)'],
    how: [
      'Fino al primo turno di Ursa Major il team ha +50% Damage Reduction e Resistance, e gli avversari non possono ricevere Immunity, Defense Up né Possessed.',
      'Crucible S25: difesa economica delle fasi 4 e 6.',
      'Dal 27/11 il Time Heist (salto al livello 105) dà il team Winter Guard al livello 100 (OFF).',
    ],
    weak: [
      'tre team ufficiali sono stati costruiti contro di lui: West Coast Avengers, Nightreavers, Shadow Conclave (OFF)',
      'contro questa difesa: sopravvivi fino al primo turno di Ursa Major',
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
    modes: ['Guerra', 'Crucible (difesa economica)'],
    how: [
      'Ufficialmente costruito per battere Winter Guard e Brimstone.',
      'Crucible S25: difesa economica della fase 4.',
    ],
    beats: ['Winter Guard (OFF)', 'Brimstone (OFF; Brimstone contro di lui ▼▼)'],
    weak: ['lo prendono di mira West Coast Avengers e Nightreavers (OFF)'],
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
    modes: ['Guerra — difesa'],
    how: ["Uscito dal raid Trepidation (17/09, OFF); ancora un'opzione di difesa in Guerra."],
    weak: [
      'molti attacchi lo battono ▲▲▲: Brimstone, Undying, Secret Warriors, Secret Defenders, Illuminati',
      'contro questa difesa: stordisci Sebastian Shaw (es. con lo Special di Black Cat)',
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
    modes: ['Guerra'],
    how: ["L'evento The Hunger (ogni anno a ottobre) ha 8 soglie con 2, 4 o 5 personaggi Undying."],
    beats: ['Hellfire Club ▲▲▲', 'Accursed ▲▲▲', 'Annihilators con Knull'],
    weak: [
      'Astral + Blue Marvel ▲▲▲',
      "Professor Xavier e Brimstone bloccano lo Speed Up degli Undying all'inizio",
    ],
    sources: [church('undying', 'Undying')],
    checked: REPORT,
  },
  {
    team: 'Accursed',
    members: ['Juggernaut', 'Hellverine', 'Satana', 'The Hood', 'Baron Mordo'],
    modes: ['Crucible', 'Guerra'],
    how: ['Crucible S25, fase 2: ottimale Accursed + Odin (al posto di Baron Mordo).'],
    weak: ['Undying, Brimstone e Secret Warriors lo battono ▲▲▲'],
    sources: [church('accursed', 'Accursed')],
    checked: REPORT,
  },
  {
    team: 'Exalted X-Men',
    aliases: ['ExaltedXMen'],
    members: ['Storm (Mighty)', 'Angel', 'Morph', 'Wolverine', 'Jubilee'],
    modes: ['Crucible'],
    how: [
      'Crucible S25, fase 4: meglio con Annihilus o Quasar al posto di Jubilee o Wolverine.',
      'Con Odin al posto di Wolverine è il counter più quotato contro Symbiote Six (+ Xavier) ▲▲▲.',
      'Dalla 10.8 (17/11) corretta la passiva di Angel con le Plates (OFF).',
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
    modes: ['Crucible — solo attacco'],
    how: ['Solo attacco: Scorpion (Breaker) non ha bonus difensivi.'],
    beats: ['Immortal Weapon + Void Knight ▲▲▲', 'New Mutants ▲▲'],
    sources: [church('dread', 'Dread')],
    checked: REPORT,
  },
  {
    team: 'Secret Warriors',
    aliases: ['SecretWarrior'],
    members: ['Yo-Yo', 'Domino', 'Phantom Rider', 'Quake', 'Negasonic Teenage Warhead'],
    modes: ['Guerra — attacco'],
    how: [
      'Solo attacco — in difesa perde i bonus.',
      'Dal 27/11 il Time Heist (salto al livello 60) dà il team Secret Warriors (OFF).',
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
    modes: ['Guerra — attacco (bonus di Guerra)'],
    how: [
      'Gli effetti più forti si attivano in Guerra con 3 alleati Savage Land; Rogue e X-23 hanno ricevuto un grosso aumento delle statistiche.',
      'Sauron: Dino Descent colpisce tutti (Disrupted, Trauma, Defense Down), accorcia Immunity e Taunt di 3, Ability Block sui Brawler; non si può schivare né bloccare.',
      'Passiva di Sauron: il nemico con Disrupted riceve Bleed nel suo turno; in Guerra con 3 SL i nemici non modificano la Speed Bar, Assist Chance −100%, e anche chi è immune a Trauma lo riceve.',
      'Cyclops (Mighty): X-Cross diffonde i negativi (tranne Stun e Heal Block) dal bersaglio agli altri nemici; Optic Onslaught colpisce tutti, prolunga gli effetti, 3 Bleed.',
      "Cyclops all'inizio della Guerra: +10% Speed Bar ai SL e colpo al Controller nemico più veloce; con 3 SL i nemici senza Speed Up finché lui non agisce; i SL non ricevono Slow.",
      'Ka-Zar: converte i negativi degli alleati in positivi, Safeguard e Defense Up, cura i 3 più feriti; con 3 SL niente Bleed finché ha Defense Up; nemici −100% di possibilità di Revive.',
    ],
    lineup: 'Rogue e X-23 vicini (proteggono i nuovi personaggi); Sauron parte per primo (3P).',
    iso: { Sauron: 'Raider' },
    beats: [
      'i top team di Guerra che non hanno Annihilus',
      'team basati su Bleed, inclusi Symbiote Six con Knull (Ka-Zar)',
    ],
    weak: [
      'la descrizione promette vittorie solo contro team senza Annihilus',
      'gli effetti chiave richiedono la Guerra e 3 alleati Savage Land',
      '3P: min. 3 Diamanti su X-23 e Rogue, Basic di Cyclops (Mighty) al massimo in Guerra',
    ],
    unlock: [
      'Cyclops (Mighty): Mighty Tower dal 13/11 (Omega 7★/7 RS + 2 Diamanti) oppure offerte',
      'Sauron, Ka-Zar, Cyclops (Mighty): Mutant Hunger dal 20/11 — 1★ gratis',
      'Pocket Dimension dal 20/11: Omega 50 shard di Ka-Zar e Sauron, 200 di X-23',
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
    modes: ['Guerra — attacco'],
    how: [
      'Sabretooth (Breaker) è plug-and-play: nessuna abilità dipende dal team — funziona con Menace o in qualsiasi attacco in Guerra.',
      'Ultimate: Corruption sul Defense Up di tutti i nemici (Safeguard non protegge), 800% invece di 400% contro Immunity; in Guerra non si può schivare.',
      "In attacco: Disrupted su tutti ed Exhausted (uno stack per ogni attacco riuscito, max 5); il nemico con Exhausted non applica Battlefield Effects, l'Ultimate gli toglie 3 Special Energy.",
      'Stryfe: fonte principale di Barrier; in attacco lo Special rimuove i negativi e dà Speed Bar ed energia a Controller e Protector Menace.',
      'Silver Samurai accumula Charged (fino a 10) per Barrier, Taunt e Revive Once; con Charged e Deflect i Menace in attacco hanno +3000% Resistance.',
      'Blob: in attacco Deflect e Defense Up per i Menace, Deathproof sotto il 50% di Health; Toad: fino al 75% di Dodge con Blob.',
    ],
    lineup: 'Toad solo con Blob; non abbinare Sabretooth a Mephisto (perde Exhausted).',
    beats: [
      'difese con Odin, Mephisto e Retcon (Sabretooth)',
      'team che accumulano Deathproof (Toad) e Safeguard + Immunity',
      "regola di stagione dall'8/11: Blue Marvel e Xavier nemici ricevono 2 Exhausted",
    ],
    weak: [
      'con un alleato che applica già Exhausted (es. Mephisto), Sabretooth perde gli effetti di Exhausted',
      'gran parte del potere di Toad richiede Blob',
      'il rework ha tolto i vecchi bonus di Brotherhood, Weapon X e Marauders',
      'la regola contro Blue Marvel e Xavier vale solo fino a fine capitolo',
    ],
    unlock: ['Sabretooth (Breaker): Breaker Event dal 2/11; i run successivi daranno più shard'],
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
    modes: ['Guerra — attacco'],
    how: [
      'Team da tre (Dracula, Morbius, Oath); gli effetti chiave richiedono 2 alleati Nightreaver, cioè il trio completo — 2 posti li scegli tu.',
      'Dracula: a fine di ogni turno i nemici con Bleed subiscono i danni del Bleed; ogni Bleed su un nemico gli dà energia e Speed Bar e rimuove un negativo.',
      'In attacco con 2 Nightreaver il Bleed passa anche sugli immuni, e chi viene ucciso da Symphonic Darkness non può rialzarsi.',
      'Morbius: con Dracula i nemici con Bleed hanno −50% Damage e Resistance; in attacco i nemici senza Taunt e senza ricarica della Speed Bar. Oath chiude: Bleed, Exposed, Trauma.',
      "Posti liberi: Blade (i vampiri ricevono Defense Up e Safeguard all'inizio) e personaggi con Bleed, es. Kestrel (Zombie) o Scorpion.",
    ],
    beats: ['difese Winter Guard, varianti di Brimstone e Shadow Conclave'],
    weak: [
      'solo 3 personaggi Nightreaver',
      'il Bleed sugli immuni funziona solo in attacco in Guerra',
      'Dracula era solo in King of the Night (19/10–2/11), prossima occasione nel 2027',
      '3P: min. 3 Diamanti su Morbius e Oath',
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
    modes: ['Guerra — attacco'],
    how: [
      "Wasp (Janet): Offense Up per sé e Hawkeye all'inizio, poi ogni turno; in attacco i WCA con Offense Up non ricevono Trauma né Disrupted.",
      'In attacco con 3 WCA i nemici non riempiono né abbassano la Speed Bar, e quando Wasp ha Offense Up non partono con Immunity né Deathproof.',
      'Special: assist di Hawkeye e War Machine (con Offense Up si uniscono Tigra e Mockingbird); in attacco Safeguard per i WCA.',
      'Ultimate in attacco: rimuove Immunity, Stun sul bersaglio, Trauma sul bersaglio e i vicini.',
      'Regola globale di Guerra (dal 21/09, ancora nella stagione Savage Showdown): i WCA nel loro turno convertono Offense Down.',
    ],
    positions: ['Tigra', 'War Machine'],
    lineup: 'Tigra (Protector) in un angolo, War Machine accanto a lei (3P).',
    beats: [
      'Shadow Conclave, Retcon, Winter Guard (ufficialmente), e dopo il pass #3 anche Brimstone',
      'con le Awakened Abilities smonta Retcon e sfida Xavier e Blue Marvel',
    ],
    weak: [
      'con Blue Marvel e Xavier è uno scontro alla pari, non un counter sicuro',
      'Tigra e Mockingbird si uniscono allo Special solo quando Wasp ha Offense Up',
      'Awakened Abilities di Wasp solo con il Premium Plus acquistato sul sito',
    ],
    unlock: ["Wasp (Janet): Chapter Battle Pass #1–#4, dall'8/11 premio War Tech"],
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
      'Piano: coprire i nemici di Exposed, togliere loro la difesa (Barrier, flip, Taunt convertito in Exposed) e trasformare gli stack di Exposed in danni.',
      "Jocasta: Repair — converte i negativi, cure d'emergenza; in Crucible con 3 A.I. Avengers gli alleati con Repair sono immuni a Blind, Trauma e Silence.",
      'Human Torch (Jim): fonte principale di Exposed (con 3 A.I. Avengers a ogni attacco di un alleato); in Crucible toglie 2 Ultimate Energy a Brawler e Blaster nemici.',
      'Hawkeye (Robot): Bonus Attack per ogni Exposed (max 5); in Crucible i nemici con Exposed senza Block e Dodge.',
      'Ultron in Crucible con 3 A.I. Avengers riceve Taunt; Vision: Ability Block, Speed Bar, energia.',
    ],
    beats: ['in Crucible: Exalted X-Men, Daring Warriors, New Mutants, e anche Knull e Mephisto'],
    weak: [
      'Annihilus, Blue Marvel e Xavier possono ancora sfondare',
      'ogni Defense Down toglie 1 Repair, e la morte di Jocasta rimuove il Repair a tutti',
    ],
    unlock: [
      'Jocasta e Hawkeye (Robot): offerte e orb (625 PC); Human Torch (Jim): Kyln: Code Blazes',
      '1/12: Defiance Sequence Leaderboard — 5 Diamanti per Hawkeye (Robot), Human Torch (Jim), Jocasta',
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
      'Raid (principale)',
      'Guerra (secondaria; nella stagione Savage Showdown +20% in difesa)',
      'Fallen Asgard',
    ],
    how: [
      'Iron Monger: Special e Ultimate colpiscono tutti e applicano Slow; nei Raid ogni effetto positivo dà Ability Energy; sopra il 50% di Health il team non riceve Defense Down.',
      "Ulysses Klaue: Barrier a tutti all'inizio in ogni modalità, Regeneration e cure; nei Raid Immunity all'inizio.",
      "Whiplash: Speed Up all'inizio (con 3 Iron Raiders a tutto il team), copia e rimuove i positivi dei nemici; nei Raid +10% Speed Bar.",
      'Crossbones: Counter, Taunt, 2 Deathproof; Yellowjacket: 2 Evade al team dopo il primo Special/Ultimate.',
    ],
    beats: [
      'Trepidation: nodo 5 e boss comune (nodo 6) del Boss Raid',
      'The Destroyer in Fallen Asgard (con Timeless Eternals e Daring Warriors)',
    ],
    unlock: [
      'Iron Monger e Ulysses Klaue: Savage Land Expedition Orbs (dal 6/11); Whiplash: Kyln: Code Whiplash',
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
    modes: ['Guerra (nella stagione Savage Showdown +20% in difesa)', 'Battleworld'],
    how: [
      "Team da battaglie lunghe; Gilgamesh è l'unica fonte di Eternal Saga (con 3 alleati Timeless Eternal all'inizio in Guerra e Battleworld).",
      'Eternal Saga: immunità agli attacchi in percentuale della Health, grande Block, in Guerra Focus; niente Trauma, Bleed, Vulnerable, Exhausted e Darkness.',
      'Gilgamesh: condivide il Drain; Special gratuito quando 5+ nemici hanno Deathproof, Speed Up o Offense Up.',
      'Thena: il maggior numero di fonti di Taunt del gioco; con Eternal Saga i nemici non applicano Battlefield Effects alla sua parte.',
      "Kingo: l'Ultimate si ripete dopo ogni uccisione e rimuove Revive Once e Charged; Ikaris dà Deathproof, Sersi in Guerra Barrier.",
    ],
    beats: [
      'team che applicano in massa Offense Up o Speed Up (inclusi Menace e WCA — STIMA)',
      'The Destroyer in Fallen Asgard',
    ],
    weak: [
      "Gilgamesh con Disrupted non rinnova l'Eternal Saga con lo Special",
      'Eternal Saga e gran parte dei bonus solo in Guerra e Battleworld',
      'contro questa difesa: prima Gilgamesh (Brimstone + Oath, Symbiote Six + Oath senza Riot — 3P)',
    ],
    unlock: [
      'Thena e Gilgamesh: dal 13/11 negli orb Basic/Premium/Mega; Kingo: Spider-Man Tower (settembre)',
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
      'Raid (Trepidation)',
      'Guerra (contro i team da raid)',
      'Crucible (difesa economica della fase 2, S25)',
    ],
    how: [
      "Blade (Mighty): cure, Barrier ed energia alla morte di un nemico e con i danni da Bleed; l'Ultimate resuscita un Amazing Avenger con il 50% di Health.",
      'Spider-Woman (Julia): nei Raid con 3 AA accorcia il Safeguard dei nemici di 2 ogni turno; finché non agisce, i nemici non modificano la Speed Bar e non ricevono Charged né Taunt.',
      'Rachel Cole-Alves: Bleed e Defense Down; +10% Crit Chance per ogni nemico con Bleed (max +50%).',
      "Hulk: Taunt all'inizio (con 3 AA anche Immunity), Charged quando viene colpito; Spider-Man: l'Ultimate rimuove i positivi.",
    ],
    beats: ['Trepidation: nodo 4 e boss comune del Boss Raid; da D8 obbligatori (3P)'],
    weak: ['in Guerra la descrizione promette solo di combattere altri team da raid'],
    unlock: [
      'Blade (Mighty): Mighty Tower: Blade; Rachel Cole-Alves: Hard Nexus 5-9 dal 13/11; Spider-Woman (Julia): Character Store dal 13/11',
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
  label: `marvel.church: ${label} (snippet)`,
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
      'Ordine dei turni fisso e prevedibile: Eclipse (Speed 128), Night Thrasher (124), Daredevil (123), Speedball (122), Jessica Jones (114) — il team non alza la propria Speed, solo dopo il primo turno di Night Thrasher il nemico può cambiarlo.',
      'Crucible S25, fase 2: miglior difesa Daring Warriors + Odin (senza Jessica Jones).',
      'Consigliato contro The Destroyer in Fallen Asgard (OFF, con Timeless Eternals e Iron Raiders).',
    ],
    positions: ['Eclipse', 'Daredevil', 'Night Thrasher', 'Jessica Jones', 'Speedball'],
    lineup:
      "Eclipse in un angolo, accanto Daredevil, Night Thrasher al centro, accanto Jessica Jones, Speedball nell'altro angolo — la posizione non è critica (nessun Protector classico con Taunt).",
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
    modes: ['Guerra — attacco', 'Crucible — attacco'],
    how: [
      "In attacco in Guerra la leader chiama Silver Surfer (Breaker) ad attaccare il bersaglio principale (senza di lui — l'alleato Omen con il Damage più alto).",
      "Quando un alleato usa l'Ultimate, Surfer applica Unstable Singularity a un nemico casuale; attaccare quel nemico provoca un colpo aggiuntivo di Surfer (la pagina indica in modo contraddittorio 250% e 350% Piercing).",
      'Minn-Erva in attacco con 3 Omen: ruba in totale il 30% di Health a tutti i nemici e accorcia i loro positivi di 2; lo Special di Ebony Maw fa danni solo quando Surfer viene chiamato.',
    ],
    positions: ['Silver Surfer (Breaker)', 'Minn-Erva'],
    lineup: 'Silver Surfer (Breaker) in un angolo, Minn-Erva accanto a lui.',
    beats: ['miglior attacco contro Absolute A-Force (report del 14/10)'],
    sources: [snippet('omen', 'Omen'), church('omen', 'Omen')],
    checked: SNIPPET,
  },
  {
    team: 'Absolute A-Force',
    aliases: ['AbsoluteAForce'],
    members: ['Kahhori', 'Medusa', 'Ms. Marvel (Classic)', 'Ironheart', 'Wasp'],
    modes: ['Guerra — attacco e difesa', 'Crucible', 'Battleworld'],
    how: [
      'Ordine dei turni: Kahhori, Medusa, Ms. Marvel (Classic), Ironheart, Wasp.',
      'Kahhori è il nucleo: Exposed e — con quattro alleati — blocco della ricarica della Speed Bar dei nemici.',
      "Ms. Marvel (Classic) protegge con stack di Charged e cura il team; la passiva di Medusa in Guerra abbassa la Resistance dei nemici; l'Ultimate di Wasp cresce molto al livello massimo.",
    ],
    beats: ['secondo la pagina circa il 99% dei team di Guerra, tranne quelli con Odin e Mephisto'],
    weak: ['team con Odin e Mephisto; contro questa difesa di solito prima Kahhori'],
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
      'Trio Phoenix Force: Phoenix controlla e alla morte torna come Dark Phoenix; Omega Red (PF) colpisce molti nemici; Magneto (PF) — Piercing pesante.',
      "In Crucible: l'Ultimate Awakened di Phoenix con Omega Red applica Trauma e Ability Block; lo Special max di Magneto con 2+ alleati PF ha 100% Piercing; Dark Phoenix può resuscitare Omega Red con il 65% di Health.",
      'Crucible S25, fase 3: + Toxin + Mister Fantastic (MCU) o Whiplash.',
    ],
    iso: {
      Phoenix: 'Skirmisher',
      'Magneto (Phoenix Force)': 'Striker',
      'Omega Red (Phoenix Force)': 'Raider',
    },
    weak: ['min. 3 Diamanti su Phoenix (meglio 5), su Magneto e Omega Red il più possibile'],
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
    modes: ['Crucible', 'Torri'],
    how: [
      'Lo Special di Warlock è la purificazione principale: toglie i negativi agli alleati, li converte in positivi, colpisce tutti e applica Silence; la passiva max protegge il team da Stun, Defense Down ed Exposed fino al suo primo turno.',
      "Cannonball: l'Ultimate max stordisce il bersaglio; in Crucible la passiva dà agli alleati senza Defense Up Damage Reduction e Resistance.",
      'Wolfsbane dà a sé e al team Counter; Sunspot accumula Charged e applica Bleed — con Charged crescono le sue cure e i suoi danni.',
      'Crucible S25, fase 5: + Silver Surfer (Breaker) o Mephisto al posto di Magik.',
    ],
    positions: ['Cannonball', '*', 'Wolfsbane', '*', 'Warlock'],
    lineup: "Cannonball (Taunt) in un angolo, Warlock nell'angolo opposto, Wolfsbane al centro.",
    iso: { Cannonball: 'Raider' },
    weak: ['Dread lo batte ▲▲ (Crucible)'],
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
    modes: ['Raid (nodi Mystic)', 'Guerra', 'Crucible'],
    how: [
      'Steel Serpent fa assist a tutti; la passiva max dà al team immunità a Vulnerable nei Raid, lo Special max toglie ai nemici il 25% di Speed Bar.',
      "Lady Bullseye: la passiva max dà Immunity all'inizio, lo Special max inverte tutti i positivi dei bersagli; è anche Thunderbolt.",
      'Trepidation: richiesto dal livello 2 (3P); Crucible S25 fase 1 — difesa economica con Captain Britain.',
    ],
    positions: ['Steel Serpent', 'Lady Bullseye', 'Sword Master', 'Iron Fist (WWII)', 'Iron Fist'],
    lineup:
      "Steel Serpent in un angolo (prende il Taunt da Iron Fist e protegge il team), accanto Lady Bullseye, Sword Master al centro, accanto Iron Fist (WWII), Iron Fist nell'altro angolo.",
    iso: {
      'Lady Bullseye': 'Raider',
      'Steel Serpent': 'Skirmisher',
      'Iron Fist (WWII)': 'Striker',
    },
    weak: ['Dread batte Immortal Weapon + Void Knight ▲▲▲ (Crucible)'],
    unlock: ['Time Heist dal 27/11: il salto al livello 60 dà il team Immortal Weapon (OFF)'],
    sources: [
      snippet('immortal-weapon', 'Immortal Weapon'),
      post('blog-update-11-27-26', '2026-11-26', 'Deck the Danger Room'),
    ],
    checked: SNIPPET,
  },
];

export const TEAM_GUIDES: TeamGuide[] = [...FROM_OFFICIAL, ...FROM_REPORTS, ...FROM_SNIPPETS];
