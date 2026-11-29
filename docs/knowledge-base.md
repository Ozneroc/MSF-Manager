# Baza wiedzy MSF Assistant

Jedno miejsce na to, co już ustalono — o grze Marvel Strike Force, o MSF API, o środowisku
pracy i o samej aplikacji — żeby nie szukać tego od nowa w sieci. **Stan: 29 listopada 2026.**

## Jak z niej korzystać

1. **Najpierw ta baza**, potem szczegóły w [`reports/`](../reports) (raporty z badań, z linkami
   do źródeł) i w danych aplikacji (`src/app/core/data/*.ts`), dopiero na końcu wyszukiwarka.
2. Wyszukuj tylko to, czego tu nie ma albo co jest oznaczone jako niepewne lub przeterminowane
   (sekcja [Otwarte pytania](#otwarte-pytania)).
3. **Po każdym badaniu dopisz wynik tutaj** (z datą, źródłem i oznaczeniem pewności) i popraw
   daty „Stan na”. Fakty nieaktualne przenoś do historii zamiast kasować.

Oznaczenia pewności (jak w raportach): **OFF** — fragment oficjalnej strony gry, **3P** — strona
fanowska, **YT** — tylko tytuł lub opis filmu, **SZAC.** — wniosek lub arytmetyka, nie tekst źródła.

## Środowisko pracy (co działa, a co nie)

- **Oficjalna strona gry da się czytać** (od 29.11.2026) w środowisku chmurowym **„MSF-Manager”**
  (hosty `marvelstrikeforce.com` i `api-prod.marvelstrikeforce.com`): strona jest renderowana
  skryptami, więc wpisy czyta `node scripts/read-posts.mjs` (Playwright, z przerwami; robots.txt
  pozwala na `/en/updates` i `/en/characters`, zabrania m.in. `/teams`, `/squads`, `/roster`).
  Bezpośrednie wywołania wewnętrznego API strony (`api-prod…/services/…`) są zablokowane przez
  zabezpieczenia sesji — czytaj tylko strony. Fakty z wpisów oznaczaj OFF.
- **marvel.church zabrania agentom AI** (robots.txt: `anthropic-ai`, `Claude-Web`, `GPTBot`…) —
  stron nie pobieramy; z marvel.church tylko skrawki z wyszukiwarki (3P). Daty stron z
  wyszukiwarki to daty utworzenia, a wpisy kontr nie mają dat — uważaj na wpisy sprzed przeróbek.
- Nadal niedostępne (DNS/polityka sieci): `msf.gg`, `developer.marvelstrikeforce.com`,
  `devtrackers.gg`, `theriagames.com`, `frvr.com`, `msfwar.com`, `msfbase.com`, Reddit.
- Serwer gry (`api.marvelstrikeforce.com`) też jest z sesji nieosiągalny — aplikacji nie da się
  przetestować na prawdziwym koncie; wszystko sprawdzane na danych demo (`core/data/mock/`).
- Rozsądny budżet: ~40 wyszukiwań na jedno badanie; większość pytań o meta i źródła ma już
  odpowiedź w raportach.
- Specyfikacja API jest lokalnie: [`docs/msf-api-spec.json`](msf-api-spec.json), ściąga:
  [`docs/msf-api.md`](msf-api.md).

## Gra: zasady i mechaniki

**Rozwój postaci**
- Żółte gwiazdki 1–7 (shardy), czerwone 1–7, potem 1–3 Diamenty (`activeRed` 8–10).
- Umiejętności maks. 8/8/8/6 (basic/special/ultimate/passive), ograniczone poziomem postaci;
  poziom postaci ≤ poziom gracza; maks. gear i umiejętności dla poziomu podaje
  `/game/v1/characterInstanceCaps`. Limit poziomu gry: 110.
- ISO-8: klasy Striker, Fortifier, Healer, Skirmisher, Raider; macierze zielona/niebieska/
  fioletowa (fioletowa od poziomu 85, OFF 2024), w bramkach eventów pojawia się też pomarańczowa.
- Shardy to najtrudniejszy zasób; gear powyżej „etapu” gracza (np. G17 przy rosterze G16) jest
  bardzo drogi.

**Ekonomia trybów (reformy 4.05 i 10.08.2026, OFF)**

| Tryb | Główna nagroda |
|---|---|
| Daily Objectives | Gold |
| Arena | tylko L4 Training Modules (bez Power Cores i Chapter Credits) |
| Blitz | Shop Credits (12 za każdy zduplikowany shard) |
| Rajdy | gear |
| Alliance War | ISO-8 i Power Cores |
| Crucible | T4 oraz Red Stars i Diamenty |

Większość nagród ma pochodzić z eventów i aktywności miesięcznych. W aplikacji odzwierciedla to
`MODE_VALUE` (rajd i Wojna 1, Crucible 0,9, Arena 0,6, Blitz/Wieża 0,5).

**Overpower nie istnieje od 4.05.2026** — zastąpiły go **Chapter Boosts** (Chapter Store za
Essence) dla postaci z cechami Anxiety, Panic, Fear, Terror (do 15–30%); liczą się do Roster Rank.
Każdy rozdział Age of Fear zeruje Chapter Boosts i Roster Rank (rozdział 3 „Terror” od 2.11.2026).

**Bramki trybów**
- Rajd (marvel.church, 3P): 11 poziomów; ISO D2 Green L1, D3 Green L3, D4 Green L5, **D5 Blue L3**,
  D6 Blue L5, D7 Purple L1, D8–D10 Purple L3. Od D3 cechy pięciu najnowszych drużyn rajdowych;
  Amazing Avengers obowiązkowi od D8.
- Dark Dimension: DD5 przy 5 postaciach GT16; DD7 GT19 (wymagania cech DD7 zawieszone na 90 dni od
  19.10.2026 — Mephisto's Summoning; czy GT19 też, nieznane); DD8 fioletowe ISO L3 na każdej
  postaci; DD9 GT21 w każdej misji.
- Trepidation (rajd): poniedziałek, wtorek, czwartek, piątek, niedziela; Trepidation Boss Raid:
  środa i sobota. Rajdy startują automatycznie w każdym sojuszu.
- Breaker Event: Sabretooth (od 2.11.2026): Beginner poz. 50–60 (3P mówi „od 65”), 5★ + 3 RS;
  Normal poz. 80–100, 7 RS, Blue L5, GT18; Hard poz. 105, 2 Diamenty, Purple L4 (OFF; 3P: L3),
  GT19, wymagani Iron Raiders i A.I. Avengers; Omega poz. 110, 4 Diamenty, Orange L1, GT21. Boss
  końcowy Wolverine, w misjach reguły Wojny. Misje (3P, Hard/Omega): M1 bez wymagań, M2 Iron
  Raiders, M3/M7 Non-Mythic Mutant lub Mighty albo Breaker, M4/M8 Global Skill lub Global Tech,
  M5/M9 Global Mystic lub City Mystic, M6 A.I. Avengers, M10 Iron Raiders lub A.I. Avengers.
  „Łatwe 5★ + 5 RS” z M1 to Omega (endgame). G16 realnie: Beginner, shardy w kolejnych runach.
- Trepidation Boss Raid (OFF): węzeł 1 Insidious Six, 2 Immortal Weapons, 3 Champions, 4 Amazing
  Avengers, 5 Iron Raiders, 6 wspólny boss Amazing Avengers + Iron Raiders; 5 Sim Attempts. Zwykły
  Trepidation: 10 Sim Attempts, Iron Raiders na dwóch ostatnich węzłach, D10 = 10 węzłów na linii
  (YT). Tabeli cech per węzeł nie znaleziono. Mapa `maps/raid_incursion` to stary Incursion.
- Echoes of Dystopia (Maestro, od 3.11; pierwszy run od 20.10): cecha „Maestro Challengers”,
  Standard 1–5 GT16 → GT20, 5 poziomów Insanity GT20. Kyln: Code Blazes: tylko Tower Challengers 3
  (3 czy 5 postaci w celi — sprzeczne). The Hunger: 8 progów z 2, 4 lub 5 postaciami Undying;
  shardy Undying i Nightstalkers. DD5 ≈ 20 postaci na GT16, DD8 ≈ 25 na Purple L3.

**Wojna**
- Wersja 10.6 (od 21.10.2026): War Tokens za każdy ukończony atak (także przegrany), Defense
  Tokens za obrony sojuszu, które przetrwały.
- Role drużyn (badania 14.10 + oficjalne wpisy): **obrona** — Timeless Eternals, Hellfire Club;
  **atak** — West Coast Avengers, Omen, Secret Warriors, Nightreavers, Menace, Savage Land;
  reszta bez ustalonej roli. Dread (Crucible) tylko atak; Scorpion (Breaker) tylko atak.
- Ustawienie z poradnika: West Coast Avengers — Tigra (Protector) w rogu, War Machine obok niej.
- War Tech: moduły (dodatkowe sloty składów, Reinforcements, Combat Mods) zdobywane w każdym
  rozdziale; Combat Mods zerują się z końcem rozdziału (3P) — więc najpewniej 2.11 (SZAC.). Wpis
  o nowym sezonie Wojny zapowiedziany na 2–6.11, 4.11 jeszcze niezaindeksowany; stream twórców
  4.11 o 20:00. 27.10 zmieniono też Assist Chance Silver Samuraia w Wojnie (liczb brak).
- **Sezon Wojny „Savage Showdown”** (od 8.11.2026; OFF, wpis z 5.11 przeczytany 29.11):
  - Global (atak i obrona): West Coast Avengers w swojej turze zamieniają Offense Down. Global
    atak: reguła Sabretootha z 3 Menace (2 Exhausted dla wrogiego Blue Marvela po Ultimate i
    Xaviera po Special, Menace Revive Once, Xavier bez Mind Control, wrogowie z Exhausted nie
    zdejmują negatywów i nie obniżają Max Health). Global obrona: **+20% głównych statystyk dla
    broniących Iron Raiders i Eternals** (pokój).
  - Piętra 1/2/3: obrońcy +5/15/25% statystyk bazowych. Pokoje: Cargo Bay (z Offense Up +10%
    Barrier w turze), Hangar (+15% Max Barrier), Security (atakujący na start Defense Down),
    Bridge (10 losowych pozytywów dla obrońców), Engineering (obrońcy Defense Up), Reactor (Bleed
    na atakujących), Armory (atakujący z Defense Down odwracają swoje efekty), Medbay (obrońcy
    Regeneration przy trafieniu), Barracks (wszyscy na start Offense Up).
  - War Tech: tier 1–2 po 500 War Tokens za mod, 3–5 po 1000, 6 — 2000, 7 — 2500; nagroda
    shardami: Wasp (Janet) zamiast Jeffa. Mody m.in.: Defensive/Offensive Surge (+10%), Bleeding
    Onslaught, Momentum Theft (obrona: na start zabiera wrogom Speed Bar), Raid Rules, Opening
    Gambit (tier 7: najszybszy wróg traci 90% Max Health), premie origin (Bio, Tech, Mystic,
    Mutant, Skill +10%), +1 slot obrony w tierach 3 i 7.
- Menace w ataku w Wojnie: +3000% Resistance (3P, jeden skrawek, 7.11).
- **Dane Wojny w aplikacji** (7.11): [`war-meta.ts`](../src/app/core/data/war-meta.ts) — obrony z
  kontrami (punch-up, pewność), kogo zabijać pierwszego, status drużyn (nowa / trzyma się /
  słabnie) i notka o sezonie. Kontry poniżej są tam przepisane — zmieniaj oba miejsca.
- Tymczasowa reguła od 8.11.2026 do końca rozdziału: gdy Sabretooth (Breaker) ma 3 sojuszników
  Menace, wrogi Blue Marvel po Ultimate i Xavier po Special dostają 2 Exhausted, Menace ma Revive
  Once; Xavier nie może używać Mind Control.

**Źródła postaci (wzorce)**
- Premiera: tylko płatne (oferta łańcuchowa, Mega Orb w sklepie internetowym, orb za **625 Power
  Cores z szansą na do 400 shardów**). Po ok. 3,5–4 miesiącach (SZAC., dwa przypadki) postać
  trafia do orbów Basic/Premium/Mega, featured slotu albo na Hard Nexus X-9.
- Od 27.10.2025: jeden **Character Store z zakładkami według Age** (Age of Xavier, Annihilus,
  Fear); postać jest w zakładce swojej *obecnej* drużyny. Cen w Shop Credits nie znaleziono.
- Hard Nexus X-9 (stan 14.10.2026): 1-9 Angel, 2-9 Malekith, 3-9 Executioner, 4-9 Scorpion,
  5-9 Nova (Sam Alexander), 6-9 Riot. Featured slot: … Morph → Toxin (10–16.10).
- Typy eventów: Breaker Event (2 tyg., 10 misji, 4 poziomy, liczy się najlepszy run; Breaker
  wraca ok. 3 razy w rozdziale), First Breaker (stały), Escape From Kyln (4 tyg., 20 cel),
  Battleworld (boss co ok. 2 tyg. przez 3–4 mies.), Chapter Battle Pass (4 passy; darmowo 45
  shardów, Premium +160), Dark Dimension (stałe), Sagi, sezonowe (The Hunger co roku w
  październiku). Od Sabretootha wieże i Breakery skupiają nagrody na postaciach, o które się walczy.
- Od 30.10.2026 **Daily Web Free Claim** (losowy orb, do 300 shardów albo Gold / L4 Training
  Modules) zastąpił darmowe odbiory Mr. Negative i Scarlet Witch (Zombie).

**Czas** — gra podaje czas pacyficzny. Październik: 14:00 PDT = 23:00 w Polsce (CEST). Od
listopada podawane 13:00 PST = **22:00 w Polsce (CET)** — ta sama chwila 21:00 UTC.

## Kalendarz (listopad–grudzień 2026)

Tylko to, co przed nami (stan 29.11); minione wpisy niżej, w „Minione”.

| Data (PL) | Co | Pewność |
|---|---|---|
| 1.12, 22:00 | Echoes of the Abyss (Knull); Defiance Sequence Leaderboard (5 Diamentów dla Hawkeye (Robot), Human Torch (Jim), Jocasty; 2 Diamenty dla Savage Land) | OFF |
| 2.12, 7:00–9:00 | przerwa techniczna (2 h) | OFF |
| 2.12, 22:00 | nowe misje Doomsday Prologue; Crucible S26: ustawianie obron | OFF |
| 4.12, 22:00 | Crucible S26: pierwszy Trial; Holiday Danger Room (Awakened Credits; Savage Land, Guardians, A.I. Avengers) | OFF |
| ok. 7.12 | koniec Neighborhood Feast (14 dni od 23.11) | SZAC. |
| ok. 11.12 | koniec Mighty Tower: Cyclops i Battle Ready (4 tygodnie od 13.11) | SZAC. |
| grudzień | Doom Strike: nowa drużyna Dooma + nowa „ulubiona postać fanów” | OFF (bez dat) |
| ok. 17.01.2027 | koniec zawieszenia wymagań cech w DD7 | SZAC. |

### Minione (listopad 2026)

- **2.11, 22:00** — rozdział 3 Age of Fear „Terror” (Dreadmarks, reset Boosts i Roster Rank); Wasp
  (Janet) pass #4 — ostatni; Breaker Event: Sabretooth (OFF). Koniec King of the Night (Dracula →
  2027) i Halloween Leaderboard (koniec KotN SZAC.).
- **3.11, 22:00** — Echoes of Dystopia: Maestro, drugi run (OFF).
- **4.11, 20:00** — stream DorkyDad (twórca społeczności) z poradami do eventu Sabretootha (OFF,
  zapowiedź z 30.10; wcześniej błędnie „stream twórców gry”).
- **5.11** — wpisy „New War Season and War Tech Updates” (sezon **„Savage Showdown”**, pełne reguły
  w sekcji Wojna) i „Updates to New Character Offers” (Ka-Zar zaczyna nowy format ofert: ceny wg
  zwykłych wydatków gracza, ta sama cena za shard dla wszystkich) (OFF, przeczytane 29.11).
- **6.11, 22:00** — Ka-Zar (orb 625 PC, do 400 shardów); kampania Savage Land (X-23 GT0 → GT10);
  wpis „The Mighty Tactician” o Cyclopsie (Mighty) (OFF). Koniec Kyln: Code Blazes (SZAC.).
  Prezent pamięci Patricka Stewarta: po 300 shardów 13 X-Men (Cyclops, Beast, Iceman, Angel,
  Nightcrawler, Jean Grey, Colossus, Wolverine, Storm, Kitty Pryde, Magik, Gambit, Cable) (OFF).
- **8.11** — nowe reguły Wojny (sezon „Savage Showdown”) i tymczasowa reguła dla Menace (OFF).
- **11.11, 22:00** — pierwsza szansa na odblokowanie Sabretooth (Breaker) (OFF).
- **10.11 i 24.11** — Fallen Asgard (The Destroyer); polecane: Timeless Eternals, Iron Raiders,
  Daring Warriors (OFF).
- **13.11, 22:00** — Mighty Tower: Cyclops (20 pięter, 5 co tydzień, Tower Challenger 4, premie
  Wojny aktywne; Omega 7★/7 RS + 2 Diamenty) i Battle Ready: Cyclops (Mighty) (4 tygodnie). Thena
  i Gilgamesh w orbach Basic/Premium/Mega (+ promocje RS/Diamentów w sklepie Dreadmarks);
  Spider-Woman (Julia) wyróżniona w Character Store (zamiast Toxina); Rachel Cole-Alves na Hard
  Nexus 5-9 (zamiast Novy (Sam Alexander)) (OFF).
- **16.11–30.11** — Black Friday Chapter Battle Pass (złoto i GT21) (OFF).
- **17.11** — Echoes of Sentry City; odblokowanie Sentry i Maestro od 4★ (było 5★); Echoes rotują:
  Dystopia → Sentry City → Abyss → Dystopia. Wersja 10.8: punkty kontrolne w Wieżach, poprawki
  (m.in. pasywka Quicksilvera (Symbiote) leczyła za dużo) (OFF).
- **18.11** — Doomsday: Incursion Prologue (20 misji, 5 co tydzień) — shardy Doctora Dooma; Doom
  Strike: trzymiesięczna fabuła od grudnia, nowa drużyna Dooma i „ulubiona postać fanów” w
  grudniu (OFF). Wpis o Crucible S26 i Ultimate 32 (reguły w sekcji Crucible).
- **20.11, 22:00** — Sauron (oferty), Mutant Hunger Milestone (Ka-Zar, Sauron, Cyclops (Mighty)
  na 1★ za darmo), Savage Land Pocket Dimension (5 postaci Savage Land, 8 węzłów; Ka-Zar i Sauron
  20/30/40/50, X-23 50/100/150/200 shardów) (OFF).
- **23.11** — Neighborhood Feast (14 dni; 4 kampanie z orbami zasobów, węzeł Medium do 310
  shardów jednej postaci, Large do 5 Diamentów); A Cornucopia of Deals do 30.11 (OFF).
- **24.11** — strona gry przemianowana na **STRIKE HQ** (planery, zapisane składy, dzienne
  odbiory; skrót na ekranie głównym = 1000 Power Cores, kod STRIKEHQ) (OFF).
- **25–26.11** — Ultimate 32: obrona od 25.11, pierwszy Trial 26.11 (OFF).
- **27.11** — Time Heist tańszy: skok na 60 daje Immortal Weapon, Secret Warriors, New Mutants;
  skok na 105 — Champions, Winter Guard, Daring Warriors na poziomie 100 (OFF).

Bez nowego rajdu (nadal Trepidation). Crucible S25 zastąpi S26 (obrony od 2.12).

## Składy (stan 4.11.2026; baza drużyn 29.11.2026)

**Baza drużyn** — [`team-guides.ts`](../src/app/core/data/team-guides.ts) (29.11.2026, 26 drużyn):
jak działa, role, ustawienie (sloty 1–5 tylko ze źródła; `*` = slot dowolny), ISO-8, kogo bije,
słabości, skąd postacie, źródła z datą i pewnością. Z oficjalnych wpisów (OFF): Savage Land,
Menace, Nightreavers, West Coast Avengers, A.I. Avengers, Iron Raiders, Timeless Eternals,
Amazing Avengers; z raportów (3P): Symbiote Six, FF (MCU), Annihilators, Brimstone, Winter Guard,
Shadow Conclave, Hellfire Club, Undying, Accursed, Exalted X-Men, Dread, Secret Warriors; ze
skrawków marvel.church (3P, 29.11; sloty): Daring Warriors, Omen, Absolute A-Force, Phoenix Force,
New Mutants, Immortal Weapon. Aplikacja pokazuje to jako „Poradnik drużyny”, a sloty i rady
ustawienia stosuje przy proponowanych składach. Poniżej skrót z raportu z 4.11 (szczegóły i nowsze fakty — w bazie drużyn).

Pełne tabele, źródła i uzasadnienia: raport [„Składy i postacie MSF listopad”](../reports/Składy%20i%20postacie%20MSF%20listopad.md).
Meta zmieniła się tylko w ataku w Wojnie; Arena, Crucible S25, Trepidation i DD jak w październiku.

**Arena** (brak źródeł z X–XI 2026; najnowsze z lipca). Zasada: drużyna potrzebuje tylko **2
sojuszników ze swojej drużyny** do umiejętności (3P) → hybrydy 3+2.
- Symbiote Six: Quicksilver (Symbiote), Riot, Toxin + Professor Xavier, Annihilus (Knull, gdy brak
  Annihilusa); plug-and-play: Maestro, Blue Marvel. 3–5 Diamentów na trójce symbiontów (3P).
- Fantastic Four (MCU): Franklin Richards, Invisible Woman (MCU), Mister Fantastic (MCU) +
  Professor Xavier / Nightcrawler / Odin / Quasar / Emma Frost / Mephisto. Franklin rusza pierwszy,
  Invisible Woman (MCU) druga; ISO-8: Skirmisher na Franklinie, Striker na Invisible Woman (3P).
- Annihilators: Gorr, Ultimus, Silver Surfer, Thanos (Endgame), Gladiator; Gorr w rogu, Silver
  Surfer w środku (marvel.church); Theria od lewej: Gladiator – Ultimus – Silver Surfer – Thanos
  (Endgame) – Gorr (3P).

**Wojna — obrona**: Timeless Eternals to wciąż najnowszy mur; Gilgamesh kontruje Offense Up,
Speed Up i Deathproof i blokuje wrogie Barrier (OFF/3P).

**Wojna — atak** (nowe):
- **Menace**: Sabretooth (Breaker) (Controller) + Blob, Toad, Silver Samurai, Stryfe (Protectorzy,
  Toad Controller; wszyscy czterej mogą Taunt). Ultimate Sabretootha nakłada **Corruption** na
  Defense Up całej drużyny wroga i czyści Barrier u wrogów z Defense Up; na War Offense daje
  Menace Deflect i Defense Up, Deathproof poniżej 50% Health; kontra na Odina, Mephisto, Retcon
  (OFF). Pułapki: Toad potrzebuje Bloba; z Mephisto w drużynie Sabretooth nie nakłada Exhausted
  (3P). Pozycji źródła nie podają.
- **Savage Land**: Ka-Zar (Support), Sauron (Controller), Cyclops (Mighty), X-23 (Brawlerzy),
  Rogue (Protector) — skład potwierdzony 3P + datamine; Rogue i X-23 wybrani w głosowaniu graczy.
  Rogue i X-23 obok siebie, Sauron rusza pierwszy; wymagania 3P: ≥3 Diamenty na X-23 i Rogue,
  Raider na Sauronie, maks. Basic Cyclopsa (Mighty). Celuje w Symbiote Six z Knullem; z 3
  sojusznikami w Wojnie −100% szansy wroga na Revive; Ka-Zar z Defense Up — sojusznicy nie dostają
  Bleed (OFF). Sprzeczność: marvel.church — premie także w obronie; OFF — „rozrywa obrony”.
- **Nightreavers**: Dracula, Morbius, Oath; oficjalnie proponowane miejsca 4–5: Blade i Kestrel
  (Zombie); ≥3 Diamenty na Morbiusie i Oath. Celuje w Winter Guard, Brimstone, Shadow Conclave.
- Brimstone: Daimon Hellstrom zawsze pierwszy, otwiera Ultimate (3P). WCA (OFF): na Shadow
  Conclave, Retcon, Winter Guard; pass #3 Wasp (Janet) (16.10) podnosi jej obrażenia też na Brimstone.

**Kontry w Wojnie** (marvel.church, 3P, wpisy bez dat; punch-up: ▲ 5%, ▲▲ 10%, ▲▲▲ ≥20%,
⊜ równo, ▼ −10% — atak musi być silniejszy):
- Timeless Eternals → najpierw **Gilgamesh** (jedyne źródło Eternal Saga): Brimstone + Oath/Kang/
  Cable; Symbiote Six + Oath bez Riota (stun Gilgamesha Specialem Toxina); Storm (Mighty) + Quasar
  + Old Man Logan + Odin + Oath; Illuminati + Odin + Sentry (Ultimate Captain Britain na
  Gilgamesha). Nie działa przy aktywnych Barracks wroga.
- Symbiote Six → kolejność **Riot → Quicksilver (Symbiote) → Toxin**; Winter Guard + Xavier;
  Brimstone + Odin. Spowolnienie nie działa, manipulacja Speed Barem tak.
- Winter Guard → Xavier + Quasar + Blade + Oath + Agatha Harkness; Brimstone + Xavier ▲▲▲;
  Brimstone + Apocalypse ▲▲ (przetrwać okno do pierwszej tury Ursy Majora).
- Hellfire Club → Brimstone, Undying, Secret Warriors, Illuminati ▲▲▲; Secret Defenders ▲▲▲
  (stun Sebastiana Shawa Specialem Black Cat). Accursed → Undying, Brimstone, Secret Warriors ▲▲▲.
- Brimstone (obrona) → Winter Guard ▲▲. Shadow Conclave → drużyny z Daimonem Hellstromem lub
  Xavierem; Brimstone tu ▼▼, Winter Guard ▼▼▼.
- Absolute A-Force → lustro AAF, Gamma + Mephisto; Annihilators → Quasar + Ares + Mephisto +
  Phoenix Force; FF (MCU) → najpierw Franklin; Mephisto jako piąty → Odin lub Knull; Undying →
  Astral + Blue Marvel ▲▲▲.
- Brimstone to najczęściej wymieniany atak ▲▲▲ i najbardziej uniwersalny atak F2P (SZAC.).

**Crucible S26** (OFF, wpis z 18.11): obrony od 2.12, Trial od 4.12. Global „Doom Bot Fireworks”:
Acolytes of Doom leczą 5% przy śmierci sojusznika; obrona +20% Max Health i +10% Damage, +1
Exhausted po każdym ataku. Etapy: 1 bez reguł; 2 Raider/Skirmisher ISO poniżej 50% Health +200%
Damage i Armor; 3 „When It Rains” (przedłużanie efektów); 4 przywołańcy wybuchają przy śmierci;
5 Tech zamienia Defense Down i dostaje Repair; 6 „Mark of the Serpent” (atak na siebie 15%,
trafienia: Heal Block, Bleed, Disrupted; z Heal Block — Taunt i −50% Resistance). Poleceń drużyn
na S26 jeszcze brak. Ultimate 32 (25–26.11): Mark of the Serpent + Doom Bot Parade, When It Rains,
Repair Protocol.

**Crucible S25 — obrona** (marvel.church, 3P; reguły etapów OFF):

| Etap | Best | Optimal | Budget |
|---|---|---|---|
| 1 Standard | Symbiote Six + Professor Xavier | Symbiote Six | Immortal Weapon + Captain Britain |
| 2 Weak Point | Daring Warriors + Odin | Accursed + Odin | Amazing Avengers |
| 3 | Phoenix Force + Toxin + Mister Fantastic (MCU) / Whiplash | — | — |
| 4 Best Offense | Exalted X-Men + Annihilus / Quasar | Starjammers | Shadow Conclave / Winter Guard |
| 5 Repair Kit | New Mutants + Silver Surfer (Breaker) / Mephisto | — | — |
| 6 | **FF (MCU) + Sentry + Blue Marvel** (korekta 19.10) | FF (MCU) + Captain Britain + Nightcrawler | Winter Guard |

Atak: Dread (tylko atak; ▲▲▲ na Immortal Weapon + Void Knight, ▲▲ na New Mutants), A.I. Avengers
(atak i obrona); Exalted X-Men + Odin (bez Wolverine'a) ▲▲▲ na Symbiote Six; Brimstone ▲▲ na
Accursed + Mordo. Na A.I. Avengers z Repair (odporni na Defense Down i Stun) tylko opcje ▼▼▼.

**Rajd i eventy dla G16** (SZAC.): rajd D4–D6, DD5, Beginner u Sabretootha, Echoes Standard 1,
kampania Savage Land (z X-23), łatwiejsze Kyln. Najbardziej użyteczna drużyna PvE miesiąca: Iron
Raiders. Wąskie gardła bez źródła shardów: Whiplash, Blade (Mighty), Moon Girl, Jocasta, Hawkeye
(Robot), X-23.

## Drużyny i postacie

- **Źródło prawdy w kodzie**: [`known-meta.ts`](../src/app/core/data/known-meta.ts) (drużyny per
  tryb, tier S/A/B, rola w Wojnie `war`, rada ustawienia `lineup`, źródło),
  [`character-sources.ts`](../src/app/core/data/character-sources.ts) (152 postacie: status
  źródła, skąd shardy, okna `until`/`afterUntil`), [`key-characters.ts`](../src/app/core/data/key-characters.ts).
  Pełne uzasadnienia: raporty z 14.10, 19.10, 1.11 i 4.11. Dane wprowadzone 4.11: etap 6 Crucible,
  Winter Guard i Shadow Conclave, rady ustawienia (Savage Land, Menace, Brimstone, Annihilators,
  FF (MCU)), wpisy źródeł Bloba, Toada, Silver Samuraia, Stryfe'a, Rogue i X-23 (`unknown`).
- Nowe drużyny Wojny (atak): zob. [Składy](#składy-stan-4112026).
- **Sabretooth (Breaker)**: Villain, Global, Mystic, Controller, Menace; Speed 124 (OFF). Corruption
  znosi premię pozytywnego efektu i nie da się jej oczyścić, odwrócić ani skrócić. Pasywka na War
  Offense: Disrupted i Exhausted (−3 energii Special). Cechy Terror nie ma.
- **Ka-Zar**: Support; Defense Up na start; Special „Primal Fury” zamienia negatywne efekty
  sojuszników w pozytywne, daje Savage Land Safeguard i Defense Up, leczy 3 najbardziej rannych.
- **Dracula**: Villain, Global, Brawler, Mystic, Vampire, Epic, Nightreaver; Speed 127; kit wokół
  Bleed. **Morbius** kradnie Health krwawiącym celom; z Draculą krwawiący wrogowie −50% Damage i
  Resistance. **Oath** nakłada Bleed, a na War Offense Exposed i Trauma.
- **Maestro**: Villain, Global, Bio, Brawler, Gamma (+ Terror w jednym skrawku); pasywka „Trophy
  Tyrant” — odporność na większość negatywów powyżej 50% Health. Partner Symbiote Six (3P).
- Przeróbki Menace (27.10): Blob — off-protector z Deflect, Toad — do 75% Dodge, Silver Samurai —
  rośnie z Charged, Stryfe — główne źródło Barrier (bez zmian tylko jego Basic).
- AI Takeover Orbs: shardy Gilgamesha, Ulyssesa Klaue, Iron Mongera i Thena (OFF).
- Hawkeye (Robot): cechy Global, Tech, Blaster, A.I. Avenger, Fear; źródła shardów brak.
- Rozdział „Terror” premiuje cechę Terror — **listy postaci z tą cechą nie opublikowano** (stan
  4.11; jedyny trop: Maestro). Najlepsza droga: pole `traits` z prawdziwego API.
- Plug-and-play według oficjalnych wpisów: trzy Breakery — Sabretooth (Breaker), Silver Surfer
  (Breaker), Magik (Breaker). Tier listy z listopada brak (najnowsza Pocket Gamer 7.10, sprzed przeróbek).

## Otwarte pytania

Czego nie udało się ustalić (nie szukaj w ciemno — sprawdź datę, może już wiadomo; stan 4.11):
lista postaci z cechą Terror; źródła shardów Saurona, Cyclopsa (Mighty), Hawkeye (Robot), X-23 i
przerobionych weteranów Menace/Savage Land; kity Saurona i Cyclopsa (Mighty) z OFF; data Tower
Cyclopsa (Mighty) (wcześniejsze wieże 2026: 6 pięter tygodniowo, 12 lub 24 piętra); końce The
Hunger, Candy Store i A.I. Takeover (w danych są szacunki); reguły nowego sezonu Wojny (wpis 5.11 — treść); nagrody
samego Beginner u Sabretootha i czy lista misji M1–M10 dotyczy też Beginner/Normal; Hard Purple
L3 czy L4; Kyln 3 czy 5 postaci; Savage Land także w obronie?; pozycje w Menace, Symbiote Six;
bramka GT19 w DD7; czy Boosts działają w PvE (jeden skrawek mówi „Pain, Fear, Terror” zamiast
Anxiety/Panic); ceny w Shop Credits; czy zakres `m3p.f.ar.ros` jest dostępny; ile drużyn na
obronę wystawia gracz; cechy per węzeł w Trepidation; listy Tower Challengers 3 i Maestro
Challengers; premie cech w Blitzu; plotka „Destroyer & Raid Boss Next Week” (YT). Pozycja w
składzie ma znaczenie przynajmniej w FF (MCU), Annihilators, WCA i Savage Land (3P). Reguły w
aplikacji (6.11): kit z „adjacent allies” → postać w środku (z kitu); Protector w rogu, bo ataki
obszarowe trafiają cel i sąsiadów, a róg ma jednego sąsiada (SZAC., wniosek z mechaniki — zgodny z
radami WCA i Annihilators, ale żadne źródło nie podaje go jako ogólnej zasady).

**Fałszywe tropy** (nie daj się złapać): sezon Wojny „Halloween Showdown” i „rozdział 3 Age of
Annihilus” to 2025 r.; mapa `maps/raid_incursion` to Incursion, nie Trepidation; nazwy umiejętności
„Saurona” w jednym skrawku pochodzą ze strony Sersi; „X-23 GT5/GT9” to kampania Savage Land, nie
misje Sabretootha.

## Narzędzia graczy (konkurencja, stan 2026)

MarvelStrikeForce.com (oficjalne; dawne MSF.gg od 7.02.2023: roster, wymagania Legendary, mapy
rajdów i DD), MSFWAR (kontry War/Crucible/Arena, Crucible Planner, Game Plan bez powtarzania
postaci), MSF Base (od 16.06.2026: wyszukiwarka umiejętności, planery 6 wież, ISO-8), MSF Roster
(planowanie sojuszu), MSF Companion (freemium, Premium od 1,99 USD/mies.), MSF RosterBot (Discord,
CSV/PNG rosterów sojuszu), marvel.church (poradniki). Trend 2026: planery liczone na rosterze z
zasadą „każda postać raz”. Luki: historia TCP, wartość orbów, kalkulator gearu z ekwipunkiem.
Szczegóły: raport „Ulepszenia aplikacji MSF listopad”.

## MSF API

Ściąga: [`docs/msf-api.md`](msf-api.md) (dostęp, zakresy, limity, wszystkie trasy). Najważniejsze:
80 operacji, aplikacja używa ~18; brak tras sklepu, ofert, stanu rajdu/wojny gracza i pola „gdzie
dropi”; składy można tylko czytać; `charAdoption=full` daje wybory graczy (ISO-8, T4).

## Aplikacja

**Stos i konwencje**: Angular 21 (standalone, signals, OnPush, lazy routes), Vitest przez
`npx ng test --watch=false`, Prettier (printWidth 100, pojedyncze cudzysłowy) — `npx prettier
--write src/app`. **UI po polsku, kod i komentarze po angielsku.** Budżet stylów komponentu 4 kB
(większe sekcje wydzielaj do komponentów). `.npmrc`: `legacy-peer-deps=true`.
Uruchomienie: `npx ng serve --port 4200`; build: `npx ng build`. Sprawdzanie w przeglądarce:
Playwright z `/opt/node22/lib/node_modules/playwright/index.mjs` (Chromium preinstalowany),
wejście w demo przyciskiem „Wypróbuj na danych testowych” na `/login`.

**Menu** (5): Pulpit (Dziś + Nowości), Roster, Eventy, Składy (Asystent · Wojna · Drużyny z rosteru ·
Drużyny z mety),
Rozwój (Farmienie · Kluczowe postacie · Analiza). Stare `/teams`, `/key-characters`, `/analysis`
przekierowują.

**Mapa kodu** (`src/app/core/state`):

| Plik | Co robi |
|---|---|
| `advisor.ts` / `advisor.store.ts` | ranking „co się opłaca farmić”: wartość (drużyny, fokus, kluczowe) × zysk mocy ÷ wysiłek; `farmGoal` dla przycisków „Farmuj” |
| `progression.ts` | etap gearu gracza (frontier = najwyższy tier, który ma ≥ 20% z 60 najsilniejszych) |
| `team-plans.ts` | drużyny fokusowe (maks. 3), `TIER_WEIGHTS` S 1 / A 0,75 / B 0,5, `MODE_VALUE` |
| `sources.ts` / `auto-sources.ts` | status źródła shardów: badania (`character-sources.ts`) poprawione danymi gry (węzły, kampanie eventowe, orby) |
| `event-rewards.ts` | shardy w nagrodach progów eventów (`ShardOffer`) |
| `goals.ts` / `farming-calc.ts` / `farming.store.ts` | cele farmienia (gwiazdki, umiejętności, gear, poziom), łączenie celów, materiały |
| `synergy.ts` | synergia z opisów umiejętności (cechy i imiona; rzadkość cechy; bez wzmianek o wrogach); „pozycyjny” tylko przy „adjacent allies”, nie przy odprysku na wrogów |
| `team-traits.ts` | które cechy są drużynami (bez strony, pochodzenia, roli, lokacji, rzadkości i cech rozdziału) |
| `data-freshness.ts` | karta „Stan danych” na Pulpicie: daty „stan na” danych ręcznych (ostrzeżenie po 14 dniach) i źródła po szacowanym końcu bez pewnego statusu; to samo szerzej: `npm run data:review` (`scripts/data-review.mjs`) |
| `war-plan.ts` | zakładka „Wojna”: drużyny mety (obrona/atak) vs roster — gotowa / do rozwoju / z zamiennikiem / daleko; zamienniki brakujących (synergia + ta sama rola + plug-and-play z `key-characters` + siła, kara za niegotowych); kontry z `war-meta.ts` z najlepszym wyborem gracza |
| `roster-teams.ts` | zakładka „Drużyny z rosteru”: najlepsza piątka każdej cechy-drużyny (3–15 postaci w grze; siła × synergia × pokrycie ochrona/leczenie/oczyszczanie), rezerwa z kosztem zamiany, dokładki, tryb „bez powtórzeń”; postacie z zapisanych składów domyślnie tylko oznaczane (z trybami), do wyboru pominięcie składów jednego trybu albo wszystkich — pomijanie wszystkich chowało prawie cały roster (16.11) |
| `squads.ts` / `squad-assistant.ts` / `squads.store.ts` | opcje składów: drużyny z mety, popularne, Twoje i **drużyny z gry** (najlepsza piątka każdej cechy-drużyny z rosteru, od 16.11); asystent (gotowe / do dofarmienia, Wojna obrona/atak; propozycji na tryb: Arena 3, Raidy 5, Wieża i Crucible 6, Wojna i Blitz 8; do dofarmienia 6; wskazówka „obniż próg”, gdy gotowych postaci < 25; ustawienie: gracze → poradnik → Twoja kolejność → „adjacent allies” w środku, Protector w rogu) |
| `capabilities.ts` / `insights.ts` | mechaniki z opisów; potencjał, ISO-8 i T4 względem graczy |
| `news.ts` / `news.store.ts` | Nowości: migawka gry vs ostatnia wizyta |
| `teams-calc.ts` | dopasowanie drużyn do rosteru; drużyna z cechy, gdy nazw brak w danych |
| `level-caps.ts`, `potential.store.ts` | limity poziomu; moc maks. (4 zapytania naraz) |

**Ważne stałe**: `EFFORT` (bazowo 1; 5 shardów = 1 jednostka; poziomy 0,5; umiejętność 0,05),
`SOURCE_FACTOR` (event 0,7, stałe 1, orby i wygasłe okno 1,5, płatne 3, endgame 4, niedostępne 6
— event tanieje tylko shardy, które gwarantuje), bonusy drużyn (kompletuje 1,5, prawie 0,5,
kluczowa 0,5), asystent: ocena = moc × siła w mecie (S 1 / A 0,85 / B 0,72, popularny 0,7–0,95,
bez poparcia 0,65) × (0,75 + 0,25 × synergia); gotowa postać = odblokowana, 7★ (lub 6★ w
ustawieniach), gear ≥ etap − 1. Cache danych gry: do zmiany hasha, inaczej 12 h.

**Reguły danych ręcznych** (pilnuje test w `sources.spec.ts`): każdy wpis `status: 'event'` musi
mieć `until` (choćby szacunkowe); po terminie bez `afterUntil` status = „okno minęło — sprawdź w
grze”. Zmieniaj dane tylko, gdy fakty się zmieniły; podnoś `CHARACTER_SOURCES_AS_OF` i
`KNOWN_META_AS_OF`.

**Znane luki** (z przeglądu 1.11): kalkulator nie liczy materiałów gearu; brak testów na
prawdziwych odpowiedziach API (7 założeń z README); wykrywanie mechanik to dopasowanie słów
(„Heal Block” = leczenie); synergia ~1,1 s przy 320 postaciach; karta gracza i eventy gracza ładują się
razem (błąd eventów gubi kartę).

## Procedura aktualizacji (co tydzień, po wpisie na blogu gry)

1. **`npm run data:review`** — lista tego, co się przeterminowało: daty „stan na”, źródła po
   `until` (osobno te, które aplikacja przełączyła na pewny status, i te z „sprawdź w grze”),
   okna kończące się w 14 dni, postacie bez źródła, minione wiersze kalendarza i adresy wpisów
   na blogu do wyszukania od ostatniej aktualizacji. Pulpit aplikacji pokazuje to samo w skrócie
   (karta „Stan danych”).
2. Przeczytaj tę bazę (kalendarz, otwarte pytania) — szukaj tylko tego, czego tu nie ma.
3. **Oficjalne wpisy** (środowisko „MSF-Manager”): `node scripts/read-posts.mjs index <katalog>`
   pokazuje listę, potem `node scripts/read-posts.mjs <katalog> <slug>…` zapisuje treść nowych
   wpisów (katalog w scratchpadzie, nie w repo). Dopiero to, czego wpisy nie mówią (poradniki,
   ustawienia, kontry), szukaj WebSearch — skrawki marvel.church (3P). Budżet ~10–15 wyszukań.
4. Popraw dane (tylko fakty, z oznaczeniem pewności):
   - `character-sources.ts` — status, `until`, `afterUntil`, źródło, `next`;
   - `known-meta.ts` — nowe drużyny, tier, `war`, `lineup`;
   - `war-meta.ts` — notka o sezonie, status drużyn (nowa / trzyma się / słabnie), kontry;
   - `team-guides.ts` — **baza drużyn**: jak działa, role, ustawienie (`positions` 1–5 tylko,
     gdy źródło je podaje), ISO-8, kogo bije, słabości, skąd postacie, źródła z datą;
   - `key-characters.ts`;
   - podnieś daty `*_AS_OF` w każdym sprawdzonym pliku (także gdy nic się nie zmieniło — wtedy
     dopisz w komentarzu „sprawdzono <data>: bez zmian”).
5. Dopisz fakty tutaj: „Stan” w nagłówku, kalendarz (minione wiersze przenieś do „Minione”),
   mechaniki, otwarte pytania.
6. `npx prettier --write src/app`, `npx ng test --watch=false`, `npx ng build`, sprawdzenie na
   demo (Playwright), commit.
