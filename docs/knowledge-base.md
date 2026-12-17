# Base di conoscenza di MSF Assistant

Un unico posto per ciò che è già stato accertato — sul gioco Marvel Strike Force, sull'MSF API,
sull'ambiente di lavoro e sull'app stessa — per non doverlo ricercare di nuovo in rete.
**Aggiornato al: 29 novembre 2026.**

## Come usarla

1. **Prima questa base**, poi i dettagli in [`reports/`](../reports) (report di ricerca, con link
   alle fonti) e nei dati dell'app (`src/app/core/data/*.ts`), solo alla fine il motore di ricerca.
2. Cerca solo ciò che qui manca o che è segnato come incerto o scaduto (sezione
   [Domande aperte](#domande-aperte)).
3. **Dopo ogni ricerca annota qui il risultato** (con data, fonte e grado di affidabilità) e
   aggiorna le date «Aggiornato al». Sposta i fatti non più attuali nello storico invece di
   cancellarli.

Gradi di affidabilità (come nei report): **OFF** — passo del sito ufficiale del gioco, **3P** —
sito di fan, **YT** — solo titolo o descrizione di un video, **STIMA** — deduzione o calcolo, non
testo della fonte.

## Ambiente di lavoro (cosa funziona e cosa no)

- **Il sito ufficiale del gioco è leggibile** (dal 29.11.2026) nell'ambiente cloud
  **«MSF-Manager»** (host `marvelstrikeforce.com` e `api-prod.marvelstrikeforce.com`): la pagina
  è renderizzata da script, quindi i post si leggono con `node scripts/read-posts.mjs`
  (Playwright, con pause; robots.txt consente `/en/updates` e `/en/characters`, vieta tra l'altro
  `/teams`, `/squads`, `/roster`). Le chiamate dirette all'API interna del sito
  (`api-prod…/services/…`) sono bloccate dalle protezioni di sessione — leggere solo le pagine.
  I fatti dai post si marcano OFF.
- **marvel.church vieta gli agenti AI** (robots.txt: `anthropic-ai`, `Claude-Web`, `GPTBot`…) —
  le pagine non si scaricano; da marvel.church solo snippet del motore di ricerca (3P). Le date
  delle pagine nei risultati sono date di creazione e le voci dei counter non hanno date —
  attenzione alle voci precedenti alle rielaborazioni.
- Ancora irraggiungibili (DNS/policy di rete): `msf.gg`, `developer.marvelstrikeforce.com`,
  `devtrackers.gg`, `theriagames.com`, `frvr.com`, `msfwar.com`, `msfbase.com`, Reddit.
- Anche il server di gioco (`api.marvelstrikeforce.com`) è irraggiungibile dalla sessione —
  l'app non si può testare su un account reale; tutto viene verificato sui dati demo
  (`core/data/mock/`).
- Budget ragionevole: ~40 ricerche per indagine; la maggior parte delle domande su meta e fonti
  ha già risposta nei report.
- La specifica dell'API è in locale: [`docs/msf-api-spec.json`](msf-api-spec.json), promemoria:
  [`docs/msf-api.md`](msf-api.md).

## Il gioco: regole e meccaniche

**Sviluppo dei personaggi**
- Stelle gialle 1–7 (shard), rosse 1–7, poi 1–3 Diamanti (`activeRed` 8–10).
- Abilità max 8/8/8/6 (basic/special/ultimate/passive), limitate dal livello del personaggio;
  livello del personaggio ≤ livello del giocatore; gear e abilità massimi per livello li fornisce
  `/game/v1/characterInstanceCaps`. Livello massimo del gioco: 110.
- ISO-8: classi Striker, Fortifier, Healer, Skirmisher, Raider; matrici verde/blu/viola (viola
  dal livello 85, OFF 2024); nei requisiti degli eventi compare anche l'arancione.
- Gli shard sono la risorsa più difficile; il gear sopra lo «stadio» del giocatore (es. G17 con
  un roster G16) è molto costoso.

**Economia delle modalità (riforme del 4.05 e 10.08.2026, OFF)**

| Modalità | Ricompensa principale |
|---|---|
| Daily Objectives | Gold |
| Arena | solo L4 Training Modules (niente Power Cores e Chapter Credits) |
| Blitz | Shop Credits (12 per ogni shard duplicato) |
| Raid | gear |
| Alliance War | ISO-8 e Power Cores |
| Crucible | T4 più Red Stars e Diamanti |

La maggior parte delle ricompense dovrebbe arrivare da eventi e attività mensili. Nell'app lo
riflette `MODE_VALUE` (raid e Guerra 1, Crucible 0,9, Arena 0,6, Blitz/Torre 0,5).

**L'Overpower non esiste dal 4.05.2026** — l'hanno sostituito i **Chapter Boosts** (Chapter
Store in cambio di Essence) per i personaggi con i tratti Anxiety, Panic, Fear, Terror (fino al
15–30%); contano per il Roster Rank. Ogni capitolo di Age of Fear azzera Chapter Boosts e Roster
Rank (capitolo 3 «Terror» dal 2.11.2026).

**Requisiti delle modalità**
- Raid (marvel.church, 3P): 11 livelli; ISO D2 Green L1, D3 Green L3, D4 Green L5, **D5 Blue L3**,
  D6 Blue L5, D7 Purple L1, D8–D10 Purple L3. Da D3 i tratti dei cinque team da raid più recenti;
  Amazing Avengers obbligatori da D8.
- Dark Dimension: DD5 con 5 personaggi GT16; DD7 GT19 (requisiti di tratto di DD7 sospesi per 90
  giorni dal 19.10.2026 — Mephisto's Summoning; se anche GT19, ignoto); DD8 ISO viola L3 su ogni
  personaggio; DD9 GT21 in ogni missione.
- Trepidation (raid): lunedì, martedì, giovedì, venerdì, domenica; Trepidation Boss Raid:
  mercoledì e sabato. I raid partono automaticamente in ogni alleanza.
- Breaker Event: Sabretooth (dal 2.11.2026): Beginner liv. 50–60 (3P dice «da 65»), 5★ + 3 RS;
  Normal liv. 80–100, 7 RS, Blue L5, GT18; Hard liv. 105, 2 Diamanti, Purple L4 (OFF; 3P: L3),
  GT19, richiesti Iron Raiders e A.I. Avengers; Omega liv. 110, 4 Diamanti, Orange L1, GT21. Boss
  finale Wolverine, nelle missioni regole della Guerra. Missioni (3P, Hard/Omega): M1 senza
  requisiti, M2 Iron Raiders, M3/M7 Non-Mythic Mutant o Mighty o Breaker, M4/M8 Global Skill o
  Global Tech, M5/M9 Global Mystic o City Mystic, M6 A.I. Avengers, M10 Iron Raiders o A.I.
  Avengers. Il «facile 5★ + 5 RS» dalla M1 è Omega (endgame). Per un G16 realisticamente:
  Beginner, shard nelle run successive.
- Trepidation Boss Raid (OFF): nodo 1 Insidious Six, 2 Immortal Weapons, 3 Champions, 4 Amazing
  Avengers, 5 Iron Raiders, 6 boss condiviso Amazing Avengers + Iron Raiders; 5 Sim Attempts.
  Trepidation normale: 10 Sim Attempts, Iron Raiders sugli ultimi due nodi, D10 = 10 nodi per
  linea (YT). Tabella dei tratti per nodo non trovata. La mappa `maps/raid_incursion` è il vecchio
  Incursion.
- Echoes of Dystopia (Maestro, dal 3.11; prima run dal 20.10): tratto «Maestro Challengers»,
  Standard 1–5 GT16 → GT20, 5 livelli Insanity GT20. Kyln: Code Blazes: solo Tower Challengers 3
  (3 o 5 personaggi per cella — contraddittorio). The Hunger: 8 soglie con 2, 4 o 5 personaggi
  Undying; shard di Undying e Nightstalkers. DD5 ≈ 20 personaggi a GT16, DD8 ≈ 25 a Purple L3.

**Guerra**
- Versione 10.6 (dal 21.10.2026): War Tokens per ogni attacco completato (anche perso), Defense
  Tokens per le difese dell'alleanza sopravvissute.
- Ruoli dei team (ricerche del 14.10 + post ufficiali): **difesa** — Timeless Eternals, Hellfire
  Club; **attacco** — West Coast Avengers, Omen, Secret Warriors, Nightreavers, Menace, Savage
  Land; gli altri senza ruolo stabilito. Dread (Crucible) solo attacco; Scorpion (Breaker) solo
  attacco.
- Disposizione dalla guida: West Coast Avengers — Tigra (Protector) in angolo, War Machine accanto
  a lei.
- War Tech: moduli (slot squadra extra, Reinforcements, Combat Mods) ottenuti in ogni capitolo; i
  Combat Mods si azzerano a fine capitolo (3P) — quindi molto probabilmente il 2.11 (STIMA). Il
  post sulla nuova stagione di Guerra era annunciato per il 2–6.11, il 4.11 non ancora
  indicizzato; stream degli sviluppatori il 4.11 alle 20:00. Il 27.10 è cambiata anche l'Assist
  Chance di Silver Samurai in Guerra (numeri assenti).
- **Stagione di Guerra «Savage Showdown»** (dall'8.11.2026; OFF, post del 5.11 letto il 29.11):
  - Global (attacco e difesa): i West Coast Avengers nel loro turno convertono Offense Down.
    Global attacco: regola di Sabretooth con 3 Menace (2 Exhausted al Blue Marvel nemico dopo
    l'Ultimate e a Xavier dopo lo Special, Menace Revive Once, Xavier senza Mind Control, i nemici
    con Exhausted non rimuovono negativi e non riducono la Max Health). Global difesa: **+20%
    alle statistiche principali per Iron Raiders ed Eternals in difesa** (stanza).
  - Piani 1/2/3: difensori +5/15/25% alle statistiche base. Stanze: Cargo Bay (con Offense Up
    +10% Barrier nel turno), Hangar (+15% Max Barrier), Security (attaccanti con Defense Down
    all'inizio), Bridge (10 positivi casuali ai difensori), Engineering (difensori Defense Up),
    Reactor (Bleed sugli attaccanti), Armory (gli attaccanti con Defense Down invertono i propri
    effetti), Medbay (difensori Regeneration quando colpiti), Barracks (tutti Offense Up
    all'inizio).
  - War Tech: tier 1–2 a 500 War Tokens per mod, 3–5 a 1000, 6 — 2000, 7 — 2500; ricompensa in
    shard: Wasp (Janet) al posto di Jeff. Mod tra cui: Defensive/Offensive Surge (+10%), Bleeding
    Onslaught, Momentum Theft (difesa: all'inizio toglie la Speed Bar ai nemici), Raid Rules,
    Opening Gambit (tier 7: il nemico più veloce perde il 90% della Max Health), bonus di origine
    (Bio, Tech, Mystic, Mutant, Skill +10%), +1 slot difesa nei tier 3 e 7.
- Menace in attacco in Guerra: +3000% Resistance (3P, un solo snippet, 7.11).
- **Dati della Guerra nell'app** (7.11): [`war-meta.ts`](../src/app/core/data/war-meta.ts) —
  difese con counter (punch-up, affidabilità), chi uccidere per primo, stato dei team (nuovo /
  regge / in calo) e nota sulla stagione. I counter qui sotto sono ricopiati lì — modificare
  entrambi i posti.
- Regola temporanea dall'8.11.2026 a fine capitolo: quando Sabretooth (Breaker) ha 3 alleati
  Menace, il Blue Marvel nemico dopo l'Ultimate e Xavier dopo lo Special ricevono 2 Exhausted,
  Menace ha Revive Once; Xavier non può usare Mind Control.

**Fonti dei personaggi (schemi)**
- Uscita: solo a pagamento (offerta a catena, Mega Orb nel web store, orb da **625 Power Cores
  con possibilità fino a 400 shard**). Dopo circa 3,5–4 mesi (STIMA, due casi) il personaggio
  finisce negli orb Basic/Premium/Mega, nello slot featured o su Hard Nexus X-9.
- Dal 27.10.2025: un unico **Character Store a schede per Age** (Age of Xavier, Annihilus, Fear);
  il personaggio sta nella scheda del suo team *attuale*. Prezzi in Shop Credits non trovati.
- Hard Nexus X-9 (al 14.10.2026): 1-9 Angel, 2-9 Malekith, 3-9 Executioner, 4-9 Scorpion,
  5-9 Nova (Sam Alexander), 6-9 Riot. Slot featured: … Morph → Toxin (10–16.10).
- Tipi di evento: Breaker Event (2 sett., 10 missioni, 4 livelli, conta la run migliore; il
  Breaker torna circa 3 volte per capitolo), First Breaker (permanente), Escape From Kyln (4 sett.,
  20 celle), Battleworld (boss ogni ~2 sett. per 3–4 mesi), Chapter Battle Pass (4 pass; gratis 45
  shard, Premium +160), Dark Dimension (permanenti), Saghe, stagionali (The Hunger ogni anno a
  ottobre). Da Sabretooth torri e Breaker concentrano le ricompense sui personaggi per cui si
  combatte.
- Dal 30.10.2026 il **Daily Web Free Claim** (orb casuale, fino a 300 shard oppure Gold / L4
  Training Modules) ha sostituito i ritiri gratuiti di Mr. Negative e Scarlet Witch (Zombie).

**Orario** — il gioco indica l'ora del Pacifico. Ottobre: 14:00 PDT = 23:00 in Italia (CEST). Da
novembre 13:00 PST = **22:00 in Italia (CET)** — lo stesso istante, 21:00 UTC.

## Calendario (novembre–dicembre 2026)

Solo ciò che ci aspetta (al 29.11); le voci passate più sotto, in «Passati».

| Data (CET) | Cosa | Affidabilità |
|---|---|---|
| 1.12, 22:00 | Echoes of the Abyss (Knull); Defiance Sequence Leaderboard (5 Diamanti per Hawkeye (Robot), Human Torch (Jim), Jocasta; 2 Diamanti per Savage Land) | OFF |
| 2.12, 7:00–9:00 | manutenzione (2 h) | OFF |
| 2.12, 22:00 | nuove missioni Doomsday Prologue; Crucible S26: impostazione delle difese | OFF |
| 4.12, 22:00 | Crucible S26: primo Trial; Holiday Danger Room (Awakened Credits; Savage Land, Guardians, A.I. Avengers) | OFF |
| ca. 7.12 | fine di Neighborhood Feast (14 giorni dal 23.11) | STIMA |
| ca. 11.12 | fine di Mighty Tower: Cyclops e Battle Ready (4 settimane dal 13.11) | STIMA |
| dicembre | Doom Strike: nuovo team di Doom + nuovo «personaggio preferito dai fan» | OFF (senza date) |
| ca. 17.01.2027 | fine della sospensione dei requisiti di tratto in DD7 | STIMA |

### Passati (novembre 2026)

- **2.11, 22:00** — capitolo 3 di Age of Fear «Terror» (Dreadmarks, reset di Boosts e Roster
  Rank); Wasp (Janet) pass #4 — l'ultimo; Breaker Event: Sabretooth (OFF). Fine di King of the
  Night (Dracula → 2027) e Halloween Leaderboard (fine di KotN STIMA).
- **3.11, 22:00** — Echoes of Dystopia: Maestro, seconda run (OFF).
- **4.11, 20:00** — stream di DorkyDad (content creator) con consigli per l'evento di Sabretooth
  (OFF, annunciato il 30.10; prima erroneamente «stream degli sviluppatori»).
- **5.11** — post «New War Season and War Tech Updates» (stagione **«Savage Showdown»**, regole
  complete nella sezione Guerra) e «Updates to New Character Offers» (Ka-Zar inaugura il nuovo
  formato delle offerte: prezzi in base alla spesa abituale del giocatore, stesso prezzo per shard
  per tutti) (OFF, letti il 29.11).
- **6.11, 22:00** — Ka-Zar (orb 625 PC, fino a 400 shard); campagna Savage Land (X-23 GT0 → GT10);
  post «The Mighty Tactician» su Cyclops (Mighty) (OFF). Fine di Kyln: Code Blazes (STIMA).
  Regalo in memoria di Patrick Stewart: 300 shard ciascuno per 13 X-Men (Cyclops, Beast, Iceman,
  Angel, Nightcrawler, Jean Grey, Colossus, Wolverine, Storm, Kitty Pryde, Magik, Gambit, Cable)
  (OFF).
- **8.11** — nuove regole della Guerra (stagione «Savage Showdown») e regola temporanea per Menace
  (OFF).
- **11.11, 22:00** — prima occasione di sbloccare Sabretooth (Breaker) (OFF).
- **10.11 e 24.11** — Fallen Asgard (The Destroyer); consigliati: Timeless Eternals, Iron
  Raiders, Daring Warriors (OFF).
- **13.11, 22:00** — Mighty Tower: Cyclops (20 piani, 5 a settimana, Tower Challenger 4, bonus
  della Guerra attivi; Omega 7★/7 RS + 2 Diamanti) e Battle Ready: Cyclops (Mighty) (4
  settimane). Thena e Gilgamesh negli orb Basic/Premium/Mega (+ promozioni RS/Diamanti nel
  negozio Dreadmarks); Spider-Woman (Julia) in evidenza nel Character Store (al posto di Toxin);
  Rachel Cole-Alves su Hard Nexus 5-9 (al posto di Nova (Sam Alexander)) (OFF).
- **16.11–30.11** — Black Friday Chapter Battle Pass (oro e GT21) (OFF).
- **17.11** — Echoes of Sentry City; sblocco di Sentry e Maestro da 4★ (era 5★); gli Echoes ruotano:
  Dystopia → Sentry City → Abyss → Dystopia. Versione 10.8: checkpoint nelle Torri, correzioni
  (tra cui la passiva di Quicksilver (Symbiote) curava troppo) (OFF).
- **18.11** — Doomsday: Incursion Prologue (20 missioni, 5 a settimana) — shard di Doctor Doom;
  Doom Strike: trama di tre mesi da dicembre, nuovo team di Doom e «personaggio preferito dai fan»
  a dicembre (OFF). Post su Crucible S26 e Ultimate 32 (regole nella sezione Crucible).
- **20.11, 22:00** — Sauron (offerte), Mutant Hunger Milestone (Ka-Zar, Sauron, Cyclops (Mighty)
  a 1★ gratis), Savage Land Pocket Dimension (5 personaggi Savage Land, 8 nodi; Ka-Zar e Sauron
  20/30/40/50, X-23 50/100/150/200 shard) (OFF).
- **23.11** — Neighborhood Feast (14 giorni; 4 campagne con orb di risorse, nodo Medium fino a 310
  shard di un personaggio, Large fino a 5 Diamanti); A Cornucopia of Deals fino al 30.11 (OFF).
- **24.11** — il sito del gioco rinominato **STRIKE HQ** (planner, squadre salvate, ritiri
  giornalieri; scorciatoia sulla schermata home = 1000 Power Cores, codice STRIKEHQ) (OFF).
- **25–26.11** — Ultimate 32: difesa dal 25.11, primo Trial il 26.11 (OFF).
- **27.11** — Time Heist più economico: il salto a 60 dà Immortal Weapon, Secret Warriors, New
  Mutants; il salto a 105 — Champions, Winter Guard, Daring Warriors al livello 100 (OFF).

Nessun nuovo raid (sempre Trepidation). Crucible S25 sarà sostituito da S26 (difese dal 2.12).

## Squadre (al 4.11.2026; base dei team al 29.11.2026)

**Base dei team** — [`team-guides.ts`](../src/app/core/data/team-guides.ts) (29.11.2026, 26
team): come funziona, ruoli, disposizione (slot 1–5 solo dalla fonte; `*` = slot libero), ISO-8,
chi batte, debolezze, da dove vengono i personaggi, fonti con data e affidabilità. Dai post
ufficiali (OFF): Savage Land, Menace, Nightreavers, West Coast Avengers, A.I. Avengers, Iron
Raiders, Timeless Eternals, Amazing Avengers; dai report (3P): Symbiote Six, FF (MCU),
Annihilators, Brimstone, Winter Guard, Shadow Conclave, Hellfire Club, Undying, Accursed, Exalted
X-Men, Dread, Secret Warriors; dagli snippet di marvel.church (3P, 29.11; slot): Daring Warriors,
Omen, Absolute A-Force, Phoenix Force, New Mutants, Immortal Weapon. L'app lo mostra come «Guida
del team» e applica slot e consigli di disposizione alle squadre proposte. Qui sotto un riassunto
del report del 4.11 (dettagli e fatti più recenti — nella base dei team).

Tabelle complete, fonti e motivazioni: report [«Squadre e personaggi MSF novembre»](../reports/Squadre%20e%20personaggi%20MSF%20novembre.md).
La meta è cambiata solo nell'attacco in Guerra; Arena, Crucible S25, Trepidation e DD come a
ottobre.

**Arena** (nessuna fonte di ott–nov 2026; le più recenti di luglio). Regola: un team ha bisogno
solo di **2 alleati del proprio team** per le abilità (3P) → ibridi 3+2.
- Symbiote Six: Quicksilver (Symbiote), Riot, Toxin + Professor Xavier, Annihilus (Knull, se manca
  Annihilus); plug-and-play: Maestro, Blue Marvel. 3–5 Diamanti sul trio di simbionti (3P).
- Fantastic Four (MCU): Franklin Richards, Invisible Woman (MCU), Mister Fantastic (MCU) +
  Professor Xavier / Nightcrawler / Odin / Quasar / Emma Frost / Mephisto. Franklin muove per
  primo, Invisible Woman (MCU) seconda; ISO-8: Skirmisher su Franklin, Striker su Invisible Woman
  (3P).
- Annihilators: Gorr, Ultimus, Silver Surfer, Thanos (Endgame), Gladiator; Gorr in angolo, Silver
  Surfer al centro (marvel.church); Theria da sinistra: Gladiator – Ultimus – Silver Surfer –
  Thanos (Endgame) – Gorr (3P).

**Guerra — difesa**: Timeless Eternals è ancora il muro più recente; Gilgamesh contrasta Offense
Up, Speed Up e Deathproof e blocca la Barrier nemica (OFF/3P).

**Guerra — attacco** (novità):
- **Menace**: Sabretooth (Breaker) (Controller) + Blob, Toad, Silver Samurai, Stryfe (Protector,
  Toad Controller; tutti e quattro possono fare Taunt). L'Ultimate di Sabretooth applica
  **Corruption** al Defense Up di tutto il team nemico e rimuove la Barrier dai nemici con Defense
  Up; in War Offense dà ai Menace Deflect e Defense Up, Deathproof sotto il 50% di Health; counter
  a Odin, Mephisto, Retcon (OFF). Trappole: Toad ha bisogno di Blob; con Mephisto nel team
  Sabretooth non applica Exhausted (3P). Le fonti non danno le posizioni.
- **Savage Land**: Ka-Zar (Support), Sauron (Controller), Cyclops (Mighty), X-23 (Brawler),
  Rogue (Protector) — formazione confermata 3P + datamine; Rogue e X-23 scelti dal voto dei
  giocatori. Rogue e X-23 affiancati, Sauron muove per primo; requisiti 3P: ≥3 Diamanti su X-23 e
  Rogue, Raider su Sauron, Basic di Cyclops (Mighty) al massimo. Punta ai Symbiote Six con Knull;
  con 3 alleati in Guerra −100% di probabilità di Revive per il nemico; Ka-Zar con Defense Up —
  gli alleati non ricevono Bleed (OFF). Contraddizione: marvel.church — bonus anche in difesa;
  OFF — «sfonda le difese».
- **Nightreavers**: Dracula, Morbius, Oath; posti 4–5 proposti ufficialmente: Blade e Kestrel
  (Zombie); ≥3 Diamanti su Morbius e Oath. Punta a Winter Guard, Brimstone, Shadow Conclave.
- Brimstone: Daimon Hellstrom sempre primo, apre con l'Ultimate (3P). WCA (OFF): contro Shadow
  Conclave, Retcon, Winter Guard; il pass #3 di Wasp (Janet) (16.10) alza i suoi danni anche
  contro Brimstone.

**Counter in Guerra** (marvel.church, 3P, voci senza data; punch-up: ▲ 5%, ▲▲ 10%, ▲▲▲ ≥20%,
⊜ pari, ▼ −10% — l'attacco deve essere più forte):
- Timeless Eternals → prima **Gilgamesh** (unica fonte Eternal Saga): Brimstone + Oath/Kang/
  Cable; Symbiote Six + Oath senza Riot (stun di Gilgamesh con lo Special di Toxin); Storm
  (Mighty) + Quasar + Old Man Logan + Odin + Oath; Illuminati + Odin + Sentry (Ultimate Captain
  Britain su Gilgamesh). Non funziona con le Barracks nemiche attive.
- Symbiote Six → ordine **Riot → Quicksilver (Symbiote) → Toxin**; Winter Guard + Xavier;
  Brimstone + Odin. Il rallentamento non funziona, la manipolazione della Speed Bar sì.
- Winter Guard → Xavier + Quasar + Blade + Oath + Agatha Harkness; Brimstone + Xavier ▲▲▲;
  Brimstone + Apocalypse ▲▲ (superare la finestra fino al primo turno di Ursa Major).
- Hellfire Club → Brimstone, Undying, Secret Warriors, Illuminati ▲▲▲; Secret Defenders ▲▲▲
  (stun di Sebastian Shaw con lo Special di Black Cat). Accursed → Undying, Brimstone, Secret
  Warriors ▲▲▲.
- Brimstone (difesa) → Winter Guard ▲▲. Shadow Conclave → team con Daimon Hellstrom o Xavier;
  Brimstone qui ▼▼, Winter Guard ▼▼▼.
- Absolute A-Force → specchio AAF, Gamma + Mephisto; Annihilators → Quasar + Ares + Mephisto +
  Phoenix Force; FF (MCU) → prima Franklin; Mephisto come quinto → Odin o Knull; Undying →
  Astral + Blue Marvel ▲▲▲.
- Brimstone è l'attacco ▲▲▲ citato più spesso e l'attacco F2P più versatile (STIMA).

**Crucible S26** (OFF, post del 18.11): difese dal 2.12, Trial dal 4.12. Global «Doom Bot
Fireworks»: gli Acolytes of Doom curano il 5% alla morte di un alleato; difesa +20% Max Health e
+10% Damage, +1 Exhausted dopo ogni attacco. Fasi: 1 senza regole; 2 ISO Raider/Skirmisher sotto
il 50% di Health +200% Damage e Armor; 3 «When It Rains» (prolungamento degli effetti); 4 le
evocazioni esplodono alla morte; 5 Tech converte Defense Down e riceve Repair; 6 «Mark of the
Serpent» (attacco su se stessi 15%, colpi: Heal Block, Bleed, Disrupted; con Heal Block — Taunt e
−50% Resistance). Consigli di team per S26 ancora assenti. Ultimate 32 (25–26.11): Mark of the
Serpent + Doom Bot Parade, When It Rains, Repair Protocol.

**Crucible S25 — difesa** (marvel.church, 3P; regole delle fasi OFF):

| Fase | Best | Optimal | Budget |
|---|---|---|---|
| 1 Standard | Symbiote Six + Professor Xavier | Symbiote Six | Immortal Weapon + Captain Britain |
| 2 Weak Point | Daring Warriors + Odin | Accursed + Odin | Amazing Avengers |
| 3 | Phoenix Force + Toxin + Mister Fantastic (MCU) / Whiplash | — | — |
| 4 Best Offense | Exalted X-Men + Annihilus / Quasar | Starjammers | Shadow Conclave / Winter Guard |
| 5 Repair Kit | New Mutants + Silver Surfer (Breaker) / Mephisto | — | — |
| 6 | **FF (MCU) + Sentry + Blue Marvel** (correzione 19.10) | FF (MCU) + Captain Britain + Nightcrawler | Winter Guard |

Attacco: Dread (solo attacco; ▲▲▲ su Immortal Weapon + Void Knight, ▲▲ su New Mutants), A.I.
Avengers (attacco e difesa); Exalted X-Men + Odin (senza Wolverine) ▲▲▲ sui Symbiote Six;
Brimstone ▲▲ su Accursed + Mordo. Contro A.I. Avengers con Repair (immuni a Defense Down e Stun)
solo opzioni ▼▼▼.

**Raid ed eventi per un G16** (STIMA): raid D4–D6, DD5, Beginner di Sabretooth, Echoes Standard 1,
campagna Savage Land (con X-23), Kyln più facili. Team PvE più utile del mese: Iron Raiders.
Colli di bottiglia senza fonte di shard: Whiplash, Blade (Mighty), Moon Girl, Jocasta, Hawkeye
(Robot), X-23.

## Team e personaggi

- **Training Modules** (3P, [Twinfinite](https://twinfinite.net/guides/marvel-strike-force-max-level-cap/), guida datata, cercato il 17.12.2026):
  4 livelli — L1 50 XP / 315 oro, L2 200 / 1.250, L3 800 / 5.000, L4 1.600 / 10.000; livello 80 =
  1.124.790 XP in totale. Usati solo nella demo: l'app legge i valori veri dall'API.
- **Fonte di verità nel codice**: [`known-meta.ts`](../src/app/core/data/known-meta.ts) (team
  per modalità, tier S/A/B, ruolo in Guerra `war`, consiglio di disposizione `lineup`, fonte),
  [`character-sources.ts`](../src/app/core/data/character-sources.ts) (152 personaggi: stato
  della fonte, da dove vengono gli shard, finestre `until`/`afterUntil`),
  [`key-characters.ts`](../src/app/core/data/key-characters.ts). Motivazioni complete: report del
  14.10, 19.10, 1.11 e 4.11. Dati inseriti il 4.11: fase 6 del Crucible, Winter Guard e Shadow
  Conclave, consigli di disposizione (Savage Land, Menace, Brimstone, Annihilators, FF (MCU)),
  voci delle fonti di Blob, Toad, Silver Samurai, Stryfe, Rogue e X-23 (`unknown`).
- **Trials ed eventi a missioni (ricerca 10.12.2026)** — dati in
  [`mode-teams.ts`](../src/app/core/data/mode-teams.ts) (voci `trial-*`, campi `required` = team
  obbligatori, `missions` = squadra per missione). Elenco ufficiale delle mappe «Epic Campaigns &
  Trials» (OFF, [maps](https://marvelstrikeforce.com/en/maps/shadowking_trials_01)): Nova, Black
  Cat, Green Goblin (Classic), Cavalieri dell'Apocalisse, Old Man Logan, Shadow King.
  - **Old Man Logan** (OFF, [guida](https://marvelstrikeforce.com/en/updates/new-player-guide-to-the-old-man-logan-trials),
    [blog 15.5.2026](https://marvelstrikeforce.com/en/updates/blog-update-5-15-26),
    [logan-you-still-have-time](https://marvelstrikeforce.com/en/updates/logan-you-still-have-time)):
    dal livello 50, OML a 4★ con 8 missioni della difficoltà 8; richiesti Out of Time e Cabal,
    consigliato Spider-Society; da maggio 2026 Out of Time accetta anche Global Mutants, Cabal
    anche Emma Frost e Loki. 3P: [Sportskeeda](https://sportskeeda.com/esports/old-man-logan-trials-marvel-strike-force-difficulty-pacts-missions-explained).
  - **Shadow King** (3P, [theriagames](https://theriagames.com/marvel-strike-force/guides/shadow-king-trials), feb. 2025 + blog maggio 2026):
    Illuminati, Annihilators, Mercs for Money; utili Orcus, Cabal, Undying.
  - **Green Goblin (Classic)** (OFF, [blog 10.11.2023](https://marvelstrikeforce.com/en/updates/blog-update-11-10-23)): New Avengers, Rebirth.
  - **Black Cat** (3P, [theriagames](https://theriagames.com/marvel-strike-force/guides/blackcat-trials)): Knowhere, Sinister Six; utile Darkhold.
  - **Nova** (OFF snippet [blog 12.5.2023](https://marvelstrikeforce.com/en/updates/blog-update-5-12-23);
    3P [theriagames](https://theriagames.com/marvel-strike-force/guides/nova-trials),
    [marvel.church](https://www.marvel.church/nova-trials/) solo snippet): Masters of Evil,
    X-Factor; utili New Warriors, Gamma, Rebirth, Eternals.
  - Non verificato: date 2026 dei prossimi ritorni, nomi esatti dei tratti nei dati di gioco
    (Out of Time, Annihilators, Knowhere…), forma reale degli episodic Trials nell'API.
- Nuovi team di Guerra (attacco): vedi [Squadre](#squadre-al-4112026-base-dei-team-al-29112026).
- **Sabretooth (Breaker)**: Villain, Global, Mystic, Controller, Menace; Speed 124 (OFF).
  Corruption annulla il bonus dell'effetto positivo e non si può pulire, invertire né accorciare.
  Passiva in War Offense: Disrupted ed Exhausted (−3 energia dello Special). Non ha il tratto
  Terror.
- **Ka-Zar**: Support; Defense Up all'inizio; lo Special «Primal Fury» trasforma gli effetti
  negativi degli alleati in positivi, dà Savage Land Safeguard e Defense Up, cura i 3 più feriti.
- **Dracula**: Villain, Global, Brawler, Mystic, Vampire, Epic, Nightreaver; Speed 127; kit
  basato sul Bleed. **Morbius** ruba Health ai bersagli sanguinanti; con Dracula i nemici
  sanguinanti −50% Damage e Resistance. **Oath** applica Bleed e in War Offense Exposed e Trauma.
- **Maestro**: Villain, Global, Bio, Brawler, Gamma (+ Terror in uno snippet); passiva «Trophy
  Tyrant» — immunità alla maggior parte dei negativi sopra il 50% di Health. Partner dei Symbiote
  Six (3P).
- Rielaborazioni Menace (27.10): Blob — off-protector con Deflect, Toad — fino al 75% di Dodge,
  Silver Samurai — cresce con Charged, Stryfe — fonte principale di Barrier (invariato solo il suo
  Basic).
- AI Takeover Orbs: shard di Gilgamesh, Ulysses Klaue, Iron Monger e Thena (OFF).
- Hawkeye (Robot): tratti Global, Tech, Blaster, A.I. Avenger, Fear; nessuna fonte di shard.
- Il capitolo «Terror» premia il tratto Terror — **l'elenco dei personaggi con questo tratto non è
  stato pubblicato** (al 4.11; unica pista: Maestro). Strada migliore: il campo `traits` dall'API
  reale.
- Plug-and-play secondo i post ufficiali: tre Breaker — Sabretooth (Breaker), Silver Surfer
  (Breaker), Magik (Breaker). Tier list di novembre assente (la più recente Pocket Gamer 7.10,
  precedente alle rielaborazioni).

**Saghe di Apocalypse — i quattro Cavalieri** (ricerca del 10.12.2026, 3P, fonti 2022–2023): saghe
Pestilence, War, Famine, Death; team richiesti Darkhold, Unlimited X-Men, Gamma, Death Seed (Death
Seed: Archangel, Nemesis, Magneto, Psylocke, Dark Beast), più Spider-Weaver, Deathpool e Kestrel;
difficoltà 1 G13, 2 G15, 3 G17 (due guide concordano su 13/15, una aggiunge 17); Apocalypse chiede
i quattro Cavalieri a 5★+. Nessuna conferma che le saghe siano ancora uguali nel 2026. Il blog
del 3.12.2026 (4–11 dicembre) non parla di Cavalieri. Fonti: [marvel.church sagas](https://www.marvel.church/msf-sagas/),
[Scopely FAQ](https://scopely.helpshift.com/hc/en/46-marvel-strike-force/faq/6875-saga-requirements),
[One Chilled Gamer](https://onechilledgamer.com/marvel-strike-force-apocalypse-saga/),
[blog 4.12.2026](https://marvelstrikeforce.com/en/updates/blog-update-12-4-26).

## Domande aperte

Cosa non si è riusciti ad accertare (non cercare alla cieca — controlla la data, magari ora si sa;
al 4.11): elenco dei personaggi con il tratto Terror; fonti di shard di Sauron, Cyclops (Mighty),
Hawkeye (Robot), X-23 e dei veterani rielaborati di Menace/Savage Land; kit di Sauron e Cyclops
(Mighty) da OFF; data della Tower di Cyclops (Mighty) (torri 2026 precedenti: 6 piani a
settimana, 12 o 24 piani); fine di The Hunger, Candy Store e A.I. Takeover (nei dati ci sono
stime); regole della nuova stagione di Guerra (post del 5.11 — contenuto); ricompense del solo
Beginner di Sabretooth e se l'elenco delle missioni M1–M10 vale anche per Beginner/Normal; Hard
Purple L3 o L4; Kyln 3 o 5 personaggi; Savage Land anche in difesa?; posizioni in Menace, Symbiote
Six; requisito GT19 in DD7; se i Boosts funzionano in PvE (uno snippet dice «Pain, Fear, Terror»
invece di Anxiety/Panic); prezzi in Shop Credits; se lo scope `m3p.f.ar.ros` è disponibile; quanti
team in difesa schiera un giocatore; tratti per nodo in Trepidation; elenchi di Tower Challengers 3
e Maestro Challengers; bonus di tratto nel Blitz; voce «Destroyer & Raid Boss Next Week» (YT). La
posizione nella squadra conta almeno in FF (MCU), Annihilators, WCA e Savage Land (3P). Regole
nell'app (6.11): kit con «adjacent allies» → personaggio al centro (dal kit); Protector in angolo,
perché gli attacchi ad area colpiscono il bersaglio e i vicini, e l'angolo ha un solo vicino
(STIMA, deduzione dalla meccanica — coerente con i consigli per WCA e Annihilators, ma nessuna
fonte lo indica come regola generale).

**False piste** (non farti ingannare): la stagione di Guerra «Halloween Showdown» e il «capitolo 3
di Age of Annihilus» sono del 2025; la mappa `maps/raid_incursion` è Incursion, non Trepidation; i
nomi delle abilità «di Sauron» in uno snippet vengono dalla pagina di Sersi; «X-23 GT5/GT9» è la
campagna Savage Land, non le missioni di Sabretooth.

## Strumenti dei giocatori (concorrenza, 2026)

MarvelStrikeForce.com (ufficiale; ex MSF.gg dal 7.02.2023: roster, requisiti Legendary, mappe di
raid e DD), MSFWAR (counter War/Crucible/Arena, Crucible Planner, Game Plan senza ripetere
personaggi), MSF Base (dal 16.06.2026: ricerca abilità, planner di 6 torri, ISO-8), MSF Roster
(pianificazione dell'alleanza), MSF Companion (freemium, Premium da 1,99 USD/mese), MSF RosterBot
(Discord, CSV/PNG dei roster dell'alleanza), marvel.church (guide). Tendenza 2026: planner calcolati
sul roster con la regola «ogni personaggio una volta». Lacune: storico del TCP, valore degli orb,
calcolatore di gear con l'inventario. Dettagli: report [«Miglioramenti app MSF novembre»](../reports/Miglioramenti%20app%20MSF%20novembre.md).

## MSF API

Promemoria: [`docs/msf-api.md`](msf-api.md) (accesso, scope, limiti, tutte le rotte). L'essenziale:
80 operazioni, l'app ne usa ~18; mancano rotte per negozio, offerte, stato di raid/guerra del
giocatore e il campo «dove droppa»; le squadre sono solo in lettura; `charAdoption=full` dà le
scelte dei giocatori (ISO-8, T4).

## L'app

**Stack e convenzioni**: Angular 21 (standalone, signals, OnPush, lazy routes), Vitest tramite
`npx ng test --watch=false`, Prettier (printWidth 100, apici singoli) — `npx prettier --write
src/app`. **UI in italiano e inglese, codice e commenti in inglese** (vedi «Lingue» sotto). Budget stili per componente 4 kB
(sezioni più grandi vanno estratte in componenti). `.npmrc`: `legacy-peer-deps=true`.
Avvio: `npx ng serve --port 4200`; build: `npx ng build`. Verifica nel browser: Playwright da
`/opt/node22/lib/node_modules/playwright/index.mjs` (Chromium preinstallato), accesso alla demo
con il pulsante «Prova con dati di esempio» su `/login`.

**Lingue** (`core/i18n/`): l'italiano è la lingua sorgente e i suoi testi sono le chiavi. `t()` /
pipe `t` cercano l'inglese in `en-ui.json` + `en-data.json` (caricati in lazy solo quando serve
l'inglese); `lang` è un signal, quindi template e `computed` seguono il cambio di lingua. Scelta
salvata in `localStorage` (`msf.lang`), default dalla lingua del browser. Date con la pipe
`ldate`, numeri con `formatNumber`/`compactNumber` (locale attiva), date «al» dei dati manuali
con `asOfLabel()`. Controllo: `npm run i18n:check` (statico) e, in Playwright,
`window.__i18nMissing` (testi chiesti in inglese senza traduzione). I testi dell'API di gioco
(nomi, descrizioni degli eventi) restano come li manda l'API.

**Menu** (5, dal 10.12.2026): Oggi `/today` (Bacheca · Da fare · Eventi), Roster `/roster`
(Personaggi · Preferiti · Grafici · Analisi), Squadre (Assistente · Guerra · Team dal roster · Team dalla meta),
Sviluppo `/farming` (Farming · Personaggi chiave · Da sbloccare · Inventario), Modalità `/modes`
(requisiti e team consigliati). Le sottopagine sono route con `data.tabs` (`layout/section`); le
pagine lunghe si dividono in viste con `?vista=` (`shared/view-param.ts`): Grafici (andamento /
potenza / distribuzione), Farming (consigli / obiettivi), Modalità (prima la famiglia — Dark Dimension · Raid · Trials, cioè torri, Pick Your Poison, Breaker e saghe; `modeFamily` in `mode-teams.ts` — poi una modalità alla volta). La
Bacheca mette in cima premi da riscuotere ed eventi in scadenza, poi «cosa farmare» ed eventi;
Focus e personaggi più forti stanno in Farming e Grafici. I vecchi indirizzi (`/dashboard`,
`/todo`, `/events`, `/charts`, `/farming/analysis`, `/farming/requirements`, `/teams`,
`/key-characters`, `/analysis`, `/inventory`) reindirizzano.

**Mappa del codice** (`src/app/core/state`):

| File | Cosa fa |
|---|---|
| `advisor.ts` / `advisor.store.ts` | classifica «cosa conviene farmare»: valore (team, focus, chiave) × guadagno di potenza ÷ sforzo; `farmGoal` per i pulsanti «Farma» |
| `progression.ts` | stadio del gear del giocatore (frontier = tier più alto che ha ≥ 20% dei 60 più forti) |
| `team-plans.ts` | team in focus (max 3), `TIER_WEIGHTS` S 1 / A 0,75 / B 0,5, `MODE_VALUE` |
| `sources.ts` / `auto-sources.ts` | stato della fonte di shard: ricerche (`character-sources.ts`) corrette con i dati del gioco (nodi, campagne evento, orb) |
| `event-rewards.ts` | shard nelle ricompense delle soglie degli eventi (`ShardOffer`) |
| `goals.ts` / `farming-calc.ts` / `farming.store.ts` | obiettivi di farming (stelle, abilità, gear, livello), unione degli obiettivi, materiali |
| `synergy.ts` | sinergia dalle descrizioni delle abilità (tratti e nomi; rarità del tratto; senza menzioni dei nemici); «posizionale» solo con «adjacent allies», non con lo splash sui nemici |
| `team-traits.ts` | quali tratti sono team (senza fazione, origine, ruolo, luogo, rarità e tratti di capitolo) |
| `data-freshness.ts` | scheda «Stato dei dati manuali» in Bacheca (Oggi): date «aggiornato al» dei dati manuali (avviso dopo 14 giorni) e fonti oltre la fine stimata senza stato certo; lo stesso più in dettaglio: `npm run data:review` (`scripts/data-review.mjs`) |
| `war-plan.ts` | scheda «Guerra»: team della meta (difesa/attacco) vs roster — pronto / da sviluppare / con sostituto / lontano; sostituti dei mancanti (sinergia + stesso ruolo + plug-and-play da `key-characters` + forza, penalità per i non pronti); counter da `war-meta.ts` con la scelta migliore del giocatore |
| `roster-teams.ts` | scheda «Team dal roster»: la cinquina migliore di ogni tratto-team (3–15 personaggi nel gioco; forza × sinergia × copertura protezione/cura/pulizia), riserva con costo di sostituzione, aggiunte, modalità «senza ripetizioni»; i personaggi delle squadre salvate di default solo segnalati (con le modalità), a scelta si escludono le squadre di una modalità o tutte — escluderle tutte nascondeva quasi tutto il roster (16.11) |
| `squads.ts` / `squad-assistant.ts` / `squads.store.ts` | opzioni di squadra: team della meta, popolari, i tuoi e **team dal gioco** (la cinquina migliore di ogni tratto-team dal roster, dal 16.11); assistente (pronte / da farmare, Guerra difesa/attacco; proposte per modalità: Arena 3, Raid 5, Torre e Crucible 6, Guerra e Blitz 8; da farmare 6; suggerimento «abbassa la soglia» quando i personaggi pronti sono < 25; disposizione: giocatori → guida → il tuo ordine → «adjacent allies» al centro, Protector in angolo) |
| `capabilities.ts` / `insights.ts` | meccaniche dalle descrizioni; potenziale, ISO-8 e T4 rispetto ai giocatori |
| `news.ts` / `news.store.ts` | Novità: istantanea del gioco vs ultima visita |
| `teams-calc.ts` | abbinamento dei team al roster; team dal tratto quando mancano i nomi nei dati |
| `level-caps.ts`, `potential.store.ts` | limiti di livello; potenza max (4 richieste alla volta) |
| `tier-check.ts` + `data/mode-requirements.ts` | pagina «Modalità» (`/modes`, dal 7.12.2026; prima Sviluppo → Requisiti): livelli di DD, raid, Trepidation Boss Raid e Breaker vs roster — pronti, personaggi più vicini da farmare (gear, livello, stelle, ISO-8 sulla scala cumulativa 1–16); i requisiti vengono da «Requisiti delle modalità» qui sopra: aggiornali insieme |
| `api-mode-tiers.ts` + `mode-tiers.store.ts` | dal 7.12.2026: requisiti di DD (per nodo, `/game/v1/dds?nodeInfo=part&nodeReqs=full`) e raid (per difficoltà, `/game/v1/raids?raidInfo=full&raidDiffs=full`) letti dall'API; sostituiscono i livelli manuali di DD/raid quando l'API risponde. Forma dei dati verificata solo sulla demo |
| `unlock-advice.ts` + `features/unlock` | scheda «Da sbloccare» (Sviluppo): bloccati in ordine di utilità — team noti (advisor), personaggi chiave, posti vuoti nelle squadre delle modalità, shard raccolti, evento in corso; diviso per `SOURCE_FACTOR` della fonte; fonti chiuse a parte |
| `inventory.ts` + `inventory.store.ts` + `features/inventory` | scheda «Inventario» (Sviluppo, `/inventory` reindirizza; dal 10.12.2026): `/player/v1/inventory?itemFormat=object&pieceInfo=none` per nomi e icone, più una chiamata `itemFormat=id` per ogni `itemType` (GEAR, ISOITEM, SHARD, RS, COSTUME, CONSUMABLE, ABILITY_MATERIAL) per classificare; ciò che non è in nessun tipo = «Valute». Che le valute stiano davvero nell'inventario non è verificato sull'API reale |
| `live-meta.ts` + `meta.store.ts` | dal 10.12.2026 la meta dell'advisor (Farming, Personaggi chiave, Da sbloccare, squadre nella scheda personaggio) = `known-meta.ts` pesato con `/game/v1/analysis/teamOrder` di Raid, Guerra, Crucible, Arena, Torre, Blitz: forza = 0,5 × tier della ricerca (S 1 / A 0,75 / B 0,5) + 0,5 × popolarità (prime 3 squadre 1, fino alla 10ª 0,75, poi 0,5; team messo dalla ricerca in una modalità ma non tra le prime 15 lì: 0,3). Le prime 5 squadre di una modalità che nessun team noto copre (≥4 membri in comune) diventano team «dai giocatori», contati come B nella ricerca (al massimo A). Senza dati dell'API resta la sola ricerca. «Build più usata» nella classifica: adozione ISO-8 e T4 dai kit (`communityBuild` in `insights.ts`) |
| `level-gaps.ts` + `features/favorites` | dal 17.12.2026: scheda «Preferiti» del Roster — quanto manca ai preferiti (cuore nel gioco, sola lettura) per un livello e un gear tier scritti dall'utente (`localStorage` `msf.favorites.level` / `.gear`; default il livello giocatore e il tier massimo a quel livello). Training mat contati nel modulo con più XP (`getLevelXp()`: `characterLevelTotalXp`, `characterXpCosts`); il modulo è l'oggetto in quantità minore di ogni costo. Pezzi di gear = 6 per tier meno quelli equipaggiati; quali pezzi servono non è calcolato (`gearTiers=full`). L'API non dà gli XP già accumulati nel livello. Demo: `mock-level-xp.ts` |
| `features/roster/roster-csv.ts` | dal 17.12.2026: «Esporta CSV» nel Roster — personaggi mostrati (filtri e ordine inclusi), 21 colonne (build, ISO-8, shard, tratti), intestazioni nella lingua attiva; separatore «;» in italiano e «,» in inglese, UTF-8 con BOM per Excel |
| `history.ts` + `history.store.ts` + `features/charts/progress-history` | dal 10.12.2026: fotografia del roster al giorno in IndexedDB (`history:v1:<nome giocatore>`, fuori dal prefisso `player:` quindi resta dopo il logout; max 366), presa dalla shell a ogni caricamento del roster; in Roster → Grafici, vista «Andamento»: potenza totale nel tempo (7/30/90 giorni), cosa è cambiato, «fermi da 28 giorni» tra i personaggi in classifica. La demo mostra uno storico inventato (`mock-history.ts`) |
| `item-usage.ts` + `features/inventory/item-detail` | clic su un oggetto dell'Inventario: chi del roster deve ancora equipaggiarlo (`/game/v1/items/{id}/characters?charInfo=full`: tier → 6 slot), slot da riempire vs posseduti, quanto serve agli obiettivi di farming. Non conta il gear in cui l'oggetto si combina |
| `api-mode-tiers.ts` (torri, PYP) | dal 10.12.2026 anche `/game/v1/survivalTowers` e `/game/v1/pickYourPoisons` (`nodeInfo=part&nodeReqs=full`) → livelli della pagina Requisiti, come i nodi della DD |
| `data/mode-teams.ts` + `mode-teams.ts` + `features/requirements/mode-advice` | team e personaggi consigliati dalla community per DD (per livello), raid, Breaker e le saghe dei Cavalieri, mostrati in Requisiti e controllati sul roster (team noti dalla meta, altrimenti i migliori 5 del tratto con quel nome) |
| `state/search.ts` + `layout/search/*` | dal 10.12.2026: ricerca globale (Ctrl/⌘+K o «/», pulsante nella testata) su pagine (lette dal router), personaggi, team della meta, oggetti dell'inventario ed eventi; Invio apre `/roster/:id`, `/squads/meta?tab=…`, `/farming/inventory?item=…` (apre la scheda), `/today/events?tipo=…`. La finestra è un chunk caricato a riposo (`search-button.ts`, import dinamico: `@defer` sforava il budget iniziale) |
| `state/api-mode-tiers.ts` `episodicTiers` + `getEventChallenges` (data source) | dal 10.12.2026: eventi a missioni (Trials) dall'API — episodic collegati a `/game/v1/events`, `nodeReqs=full`; nodi con gli stessi requisiti raggruppati, nome «capitolo-missione» se più capitoli. Demo: `mock/mock-challenges.ts` (chunk lazy, finto Trial di OML). I consigli si agganciano con `sameChallenge` (`mode-teams.ts`) |
| `charts.ts` | pagina «Grafici»: barre, istogrammi e grafico a punti (potenza vs gear/livello/stelle) |

**Costanti importanti**: `EFFORT` (base 1; 5 shard = 1 unità; livelli 0,5; abilità 0,05),
`SOURCE_FACTOR` (evento 0,7, permanente 1, orb e finestra scaduta 1,5, a pagamento 3, endgame 4,
non disponibile 6 — l'evento rende più economici solo gli shard che garantisce), bonus dei team
(completa 1,5, quasi 0,5, chiave 0,5), assistente: punteggio = potenza × forza nella meta (S 1 /
A 0,85 / B 0,72, popolare 0,7–0,95, senza supporto 0,65) × (0,75 + 0,25 × sinergia); personaggio
pronto = sbloccato, 7★ (o 6★ nelle impostazioni), gear ≥ stadio − 1. Cache dei dati di gioco:
fino al cambio dell'hash, altrimenti 12 h.

**Regole dei dati manuali** (le controlla un test in `sources.spec.ts`): ogni voce `status:
'event'` deve avere `until` (anche stimato); dopo la scadenza senza `afterUntil` lo stato =
«finestra passata — verifica nel gioco». Modifica i dati solo quando i fatti sono cambiati;
aggiorna `CHARACTER_SOURCES_AS_OF` e `KNOWN_META_AS_OF`.

**Lacune note** (dalla revisione dell'1.11): il calcolatore non conta i materiali del gear;
mancano test su risposte reali dell'API (7 ipotesi dal README); il rilevamento delle meccaniche è
una corrispondenza di parole («Heal Block» = cura); sinergia ~1,1 s con 320 personaggi; scheda del
giocatore ed eventi del giocatore si caricano insieme (un errore degli eventi fa perdere la
scheda).

## Procedura di aggiornamento (ogni settimana, dopo il post sul blog del gioco)

1. **`npm run data:review`** — elenco di ciò che è scaduto: date «aggiornato al», fonti oltre
   `until` (separatamente quelle che l'app ha portato a uno stato certo e quelle con «verifica nel
   gioco»), finestre che finiscono entro 14 giorni, personaggi senza fonte, righe passate del
   calendario e indirizzi dei post del blog da cercare dall'ultimo aggiornamento. La Bacheca
   dell'app mostra lo stesso in breve (scheda «Stato dei dati manuali»).
2. Leggi questa base (calendario, domande aperte) — cerca solo ciò che qui manca.
3. **Post ufficiali** (ambiente «MSF-Manager»): `node scripts/read-posts.mjs index <cartella>`
   mostra l'elenco, poi `node scripts/read-posts.mjs <cartella> <slug>…` salva il contenuto dei
   nuovi post (cartella nello scratchpad, non nel repo). Solo ciò che i post non dicono (guide,
   disposizioni, counter) cercalo con WebSearch — snippet di marvel.church (3P). Budget ~10–15
   ricerche.
4. Correggi i dati (solo fatti, con il grado di affidabilità):
   - `character-sources.ts` — stato, `until`, `afterUntil`, fonte, `next`;
   - `known-meta.ts` — nuovi team, tier, `war`, `lineup`;
   - `war-meta.ts` — nota sulla stagione, stato dei team (nuovo / regge / in calo), counter;
   - `team-guides.ts` — **base dei team**: come funziona, ruoli, disposizione (`positions` 1–5
     solo se la fonte le indica), ISO-8, chi batte, debolezze, da dove vengono i personaggi,
     fonti con data;
   - `key-characters.ts`;
   - aggiorna le date `*_AS_OF` in ogni file controllato (anche se nulla è cambiato — in tal caso
     aggiungi nel commento «controllato il <data>: nessuna modifica»).
5. Annota qui i fatti: «Aggiornato al» nell'intestazione, calendario (sposta le righe passate in
   «Passati»), meccaniche, domande aperte.
6. `npx prettier --write src/app`, `npx ng test --watch=false`, `npx ng build`, verifica sulla
   demo (Playwright), commit.
