# MSF Assistant

Assistente per il gioco **Marvel Strike Force** — Angular 21 (standalone components, signals, zoneless).
Accesso con account Scopely (OAuth2 + PKCE) e dati dalla [MSF API](https://developer.marvelstrikeforce.com/beta/index.html),
oppure modalità demo con dati di prova. Interfaccia in **italiano e inglese** (selettore IT/EN in alto).

**Base di conoscenza**: [`docs/knowledge-base.md`](docs/knowledge-base.md) — fatti accertati sul gioco, sull'API,
sull'ambiente e mappa del codice; promemoria API: [`docs/msf-api.md`](docs/msf-api.md) con la specifica
[`docs/msf-api-spec.json`](docs/msf-api-spec.json).

## Avvio

```bash
npm install
npm start          # http://localhost:4200
npm test           # test unitari (Vitest)
npm run build
npm run i18n:check # testi italiani senza traduzione inglese
npm run data:review # cosa è scaduto nei dati manuali
```

> `.npmrc` imposta `legacy-peer-deps=true` — npm 10.9.x ha un bug (`reading 'edgesOut'`) con le peer deps di Vitest.

## Architettura

```
src/app/
  core/
    models/        tipi che rispecchiano gli schemi della MSF API (CharacterInfo, CharacterInstance, PlayerCard, EventInfo…)
                   + RosterEntry — modello di vista piatto
    config/        MSF_CONFIG: client_id, api key, indirizzi OAuth, scope
    auth/          AuthService (PKCE), interceptor, sessionGuard
    i18n/          t() / pipe t, lingua IT/EN (signal), dizionari en-ui.json + en-data.json
    data/known-meta.ts  elenco dei team dalle guide (fallback per i team) — da modificare a mano
    data/key-characters.ts  personaggi versatili dalle guide — da modificare a mano
    data/character-sources.ts  da dove arrivano gli shard di ogni personaggio e se la fonte è aperta (dal report)
    cache/         KvStore (IndexedDB) + ApiCache (meta.hashes, since/344)
    data/
      msf-data-source.ts      astrazione della fonte dati; metodi 1:1 con le rotte dell'API
      provide-msf-data.ts     HttpClient + interceptor + scelta dell'implementazione
      session-msf-data-source.ts  API se connesso, mock in modalità demo
      api/                    ApiMsfDataSource (HttpClient)
      mock/                   MockMsfDataSource + dati di prova
    state/
      roster.store.ts         roster (signals): voci, tratti, riepiloghi
      player.store.ts         scheda del giocatore + eventi
      roster.mapper.ts        API → RosterEntry (red stars / diamanti, tratti, ISO-8)
      event.utils.ts          progresso dell'evento, tempo rimanente
      farming.store.ts / farming-calc.ts   obiettivi di farming e calcoli
      teams.store.ts / teams-calc.ts       team della meta e confronto con il roster
      advisor(.store).ts                    classifica di convenienza del farming (tutto il roster)
      key-characters(.store).ts             personaggi chiave: stato di sviluppo e posizione in classifica
      today.ts                              lista «Cosa farmare oggi»
      event-rewards.ts                      shard dai premi degli eventi in corso/in arrivo (API)
      sources.ts                            disponibilità delle fonti → costo degli shard, blocco dei team
      game-rules.ts           limiti di abilità e stelle
  layout/shell/    sidebar + topbar, menu responsive
  layout/section/  sezione del menu con schede (Squadre: Assistente · Guerra · Team dal roster ·
                   Team dalla meta; Sviluppo: Farming · Personaggi chiave · Analisi); i vecchi
                   indirizzi /teams, /key-characters e /analysis reindirizzano ai nuovi
  features/        viste caricate in lazy (lazy routes)
    dashboard/         bacheca: «Cosa farmare oggi», riquadri statistiche, personaggi top, eventi attivi
    roster/            griglia dei personaggi con filtri (tratto, ★, gear, preferiti) e ordinamento
    character-detail/  dettaglio del personaggio: stelle, slot gear, abilità, ISO-8
    events/            eventi in corso e in arrivo con progresso
    teams/             team per modalità di gioco confrontati con il roster (pronti / mancano 1–2);
                       fonte: analisi della MSF API, e quando non funziona — elenco dalle guide
    squads/            assistente squadre per modalità: prossima squadra da salvare (con schieramento),
                       proposte successive solo con personaggi liberi, le tue squadre con suggerimenti
                       di sostituzione, personaggi liberi rimasti con i partner (sinergia dalle passive)
    analysis/          analisi dei 60 personaggi più forti: potenziale di potenza, ISO-8 e ordine
                       delle abilità vs scelte dei giocatori, meccaniche dalle descrizioni delle abilità
    key-characters/    personaggi versatili (plug-and-play) e la loro priorità di farming
    farming/           classifica «Cosa conviene di più» + calcolatore: obiettivi (stelle, abilità) → shard e materiali vs inventario
    login/             schermata di accesso / ingresso in modalità demo
    auth-callback/     gestione del ritorno da Scopely (scambio code → token)
  shared/
    ui/            star-rating, character-avatar, gear-badge, stat-tile, progress-bar
    pipes/         compactNumber (8,73 Mln)
public/
  privacy.html, tos.html   richiesti dal MSF Developer Portal
```

**Flusso dei dati:** componente → store (signals) → `MsfDataSource` → (mock | API).
I componenti non conoscono la forma delle risposte API — lavorano su `RosterEntry` dal mapper.

## Accesso e MSF API

- Client SPA nel MSF Developer Portal: dominio `localhost:4200`, redirect `/auth/callback`,
  informativa `/privacy.html`, termini `/tos.html`. Configurazione: `core/config/msf-config.ts`.
- `core/auth/auth.service.ts` — Authorization Code + PKCE (S256) su `hydra-public.prod.m3.scopelypv.com`.
  Token in `localStorage`, sincronizzati tra le schede. Il refresh token è monouso,
  quindi il rinnovo è deduplicato e passa per `/util/v1/gatedRefresh` (473 → prende i token da un'altra scheda).
- `core/auth/msf-api.interceptor.ts` — `x-api-key` + `Authorization: Bearer` per `api.marvelstrikeforce.com`;
  un 401 chiude la sessione e torna a `/login`.
- `core/data/session-msf-data-source.ts` — connesso → `ApiMsfDataSource`, modalità demo → `MockMsfDataSource`.
- `sessionGuard` — le pagine dell'app richiedono l'accesso o la modalità demo.
- **La sessione sopravvive a ricaricamenti e rebuild**: i token sono in `localStorage` (per indirizzo — apri
  sempre `http://localhost:4200`). Il token viene rinnovato 5 min prima della scadenza quando la scheda è
  visibile, e al ritorno sulla scheda e alla rete. Con un 401 l'app rinnova il token e ripete la
  richiesta. La sessione termina solo quando Scopely rifiuta il token (400/401/403) — errori di rete/5xx
  non la cancellano. Il motivo della fine sessione è mostrato nella schermata di accesso.

## Cache

- **Dati di gioco** (`/game/v1/characters`, `/game/v1/upgradeData`) — IndexedDB; validi finché
  `meta.hashes.chars` di una qualsiasi risposta API non cambia (senza hash noto: 12 h).
  `teamOrder` non ha hash — solo TTL.
- **Dati del giocatore** (`/player/v1/roster`, `/player/v1/inventory`) — inviati con `since=<asOf>`;
  344 UNCHANGED restituisce la copia in cache. Cancellati all'accesso e all'uscita.
- Il pulsante **Aggiorna** ricarica tutto ciò che era già stato caricato.

## Ipotesi da verificare sull'API reale

- `yellowStarTotalShards` / `yellowStarTotalCosts` sono cumulativi (da 0★ a N★).
- `abilityUpgradeCosts[N]` è il costo per portare l'abilità **al** livello N.
- Lo shard del personaggio è `starItems[0]` da `/game/v1/characters?starItems=full`.
- `teamOrder.total` conta le occorrenze di un dato ordine della squadra; ordini diversi della stessa
  squadra vengono sommati.
- `/player/v1/squads` (scope `m3p.f.pr.ros`) restituisce `{tabs: {arena: [[id…]…], …}, maxSquads}`;
  l'API permette solo di **leggere** le squadre — vanno salvate nel gioco.
- `/game/v1/characters?abilityKits=max` restituisce la descrizione di ogni abilità al livello più alto
  (`abilityKit.<abilità>.levels.<n>.description`); pagine da 40 personaggi, per restare nel
  limite di 472 kB.
- `charAdoption=full` aggiunge `iso8ClassAdoption` e `abilityAdoption` («percentuali» — valori
  > 1 li leggo come 0–100; le classi ISO-8 le normalizzo a somma 1, T4 no).

## Team: fallback

`/game/v1/analysis/teamOrder` (per modalità e complessivo) attualmente restituisce 500. In quel caso la vista
team usa `core/data/known-meta.ts` — squadre nominate dalle guide e dai post ufficiali
(aggiornato al 9/10/2026: Crucible stagione 25, raid Trepidation con Iron Raiders al posto di Hellfire Club,
Boss Raid; i vecchi team da raid sono rimasti come «legacy»/Blitz), con link alla fonte e livello
S/A/B per ogni team. La ricerca si basava sui risultati di ricerca (le pagine delle guide
non erano raggiungibili), quindi i livelli sono stime ben informate. Lo slot `"A|B"` = A oppure B,
se A non ce l'hai. I nomi dei personaggi assenti nei dati di gioco sono elencati sotto la lista — basta
correggere la grafia nel file. Il pulsante «Ricontrolla l'API» torna ai dati dell'API quando funziona.

## Potenza obiettivo dei team

Per ogni membro del team `/game/v1/characterInstances/{id}` restituisce la potenza a 7★, gear e
abilità massimi per il **livello del giocatore** (il personaggio non supera il livello del giocatore), con
le red stars/diamanti attuali e la classe ISO-8 attiva al massimo. Somma = potenza obiettivo
del team; differenza con la potenza attuale = «mancano». I risultati sono in cache (hash `chars`), le richieste
vanno al massimo 4 alla volta (`PotentialStore`). «Farma» aggiunge all'obiettivo del personaggio tutte le sue
azioni consigliate (oppure lo sviluppo massimo, se il personaggio non è in classifica — solo quando la potenza max
è caricata). Il Farming divide gli obiettivi in «Da sbloccare» e «Da potenziare». Un obiettivo con gear o
livello mostra quei passi, ma il calcolatore dei materiali del gear non li conta ancora, quindi un tale
obiettivo non è mai segnato come «pronto per il potenziamento».

## Quando smettere di farmare

Stato di sviluppo del personaggio rispetto alla potenza max al livello del giocatore (`potential-calc.ts`):
**al massimo** (100%), **ottimale** (7★ e ≥ `OPTIMAL_POWER_SHARE` = 95% — gli ultimi punti percentuali
costano in modo sproporzionato, si può smettere di farmare), **in sviluppo**, **bloccato**.
Visibile nei Team (✓ accanto al personaggio, «team sviluppato al meglio»), nel Farming (sezione
«Pronti — puoi smettere di farmare») e nel dettaglio del personaggio.

## Blitz e Torre

Le schede Blitz e Torre partono dagli eventi in corso e annunciati di quel tipo
(`/player/v1/events`, campi `blitz.requirements` / `tower.requirements`). Per ogni evento
(`requirements.ts`): descrizione dei requisiti, le tue squadre disgiunte più forti che li soddisfano
(Blitz: fino a 3, Torre: 1) e i personaggi che corrispondono per tratti ma non raggiungono i minimi
(stelle, gear, livello, red stars, ISO-8) — con «Farma» fino alle stelle richieste.
I tratti sono confrontati includendo quelli invisibili e da evento (`traitKeys`).

## Rilevamento dai dati di gioco (`auto-sources.ts`, `news.ts`)

Le tabelle manuali completano solo ciò che l'API non dice. Il resto l'app lo legge da sola:

- **Eventi di tutto il gioco** — `/game/v1/events` (programmati e in corso per tutti, non solo
  quelli per cui sei idoneo). La pagina Eventi li mostra con l'indicazione «non sei (ancora)
  idoneo» e con gli shard che danno (soglie dei premi e nodi delle campagne evento).
  La classifica valuta i loro shard al costo dell'evento.
- **Dove droppano gli shard** — scansione delle campagne (`/game/v1/episodics/campaign/…` con
  `nodeRewards=full`), delle campagne evento a cui portano gli eventi (`episodic.ids`) e degli orb
  trovati in quei premi (`/game/v1/orbRewards/{id}`; un orb lo riconosco da «orb» nell'id, un tentativo
  sbagliato finisce con NOT_FOUND). Cache fino al cambio dell'hash `nodes`; un episodio troppo grande (472) lo leggo per
  capitoli. Il dettaglio del personaggio mostra i nodi e gli orb trovati.
- **Stato della fonte = ricerche corrette dai dati di gioco**: campagna evento in corso con i suoi
  shard → «evento ora» fino alla fine dell'evento; nodo di campagna ripetibile → «fonte permanente»; orb →
  «orb casuali». I dati di gioco sostituiscono «nessun dato», «finestra scaduta», «non disponibile» e «da
  verificare», e negli altri casi vincono quando sono più economici. Le soglie dei premi evento non
  cambiano lo stato (le valuta a parte la classifica). Un timer aggiorna gli stati ogni ora.
- **Novità** (Bacheca) — istantanea del gioco nel browser: nuovi personaggi, descrizioni delle abilità
  modificate (rework; con i team la cui valutazione può non essere aggiornata), nuovi eventi e nuovi
  tratti di team (tratto con 3–10 personaggi, esclusi origine, ruolo e schieramento). «Segna come
  letto» memorizza lo stato; la prima visita memorizza soltanto.
- **Team per tratto** — quando l'elenco di un team in `known-meta.ts` contiene un personaggio assente
  nei dati di gioco (es. prima del lancio), la squadra si prende dal tratto con lo stesso nome del team, se il gioco
  lo ha («Savage Land» → SavageLand).

Restano manuali: negozi e offerte a pagamento (l'API non li restituisce), regole della Guerra e valutazioni dei team.

## Squadre (`squads.ts`, `synergy.ts`)

La pagina «Squadre» unisce tre fonti: team dalle guide (`known-meta.ts`, tier S/A/B),
le squadre più usate dai giocatori (`teamOrder` dall'API) e **le tue squadre salvate** (`/player/v1/squads`).

**Sinergia dalle abilità.** Le descrizioni delle abilità (la passiva pesa di più, ultimate/special
0,6, basic 0,4) vengono analizzate cercando nomi di tratti e personaggi. «Symbiote allies gain…» collega
il personaggio a ogni Symbiote, «when Toxin is an ally» — a Toxin (il legame più forte).
I tratti rari pesano più di quelli comuni (rarità = ln(N/conteggio)/ln(N); Hero, Villain ecc.
sotto 0,2 sono ignorati). Le menzioni di avversari («against Mystic enemies») e «non-…» non
contano. Un tratto raro condiviso dà un piccolo bonus anche senza menzione — se le descrizioni mancano, resta solo
quello. Sinergia della squadra = media delle coppie riscalata a 0–100%.

**Assistente squadre** (`squad-assistant.ts`) funziona come una procedura guidata: in alto solo la **prossima
squadra da salvare** (in Guerra due — difesa e attacco) con i pulsanti «Salvata nel gioco» e «Altra
proposta»; il resto in schede a richiesta: «Dopo», «Da farmare», «Le tue squadre», «Personaggi
liberi» (elenco: personaggio → miglior partner libero e motivo). La scheda della squadra è compatta: personaggi con
numero di posizione, stelle e gear, potenza, sinergia, un motivo, schieramento e mancanze — meccaniche e
tutti i motivi sotto «Dettagli». Impostazioni (⚙): soglia di prontezza 6★/7★, numero di team in difesa
in Guerra, «personaggio in una sola squadra in tutte le modalità».
Le proposte usano solo personaggi che non sono ancora in nessuna tua squadra della modalità.
Ordine: squadre note e popolari che puoi schierare (punteggio = potenza / squadra più forte
× forza nella meta: tier S 1 / A 0,85 / B 0,72, popolare 0,7–0,95, senza supporto 0,65 × (0,75 +
0,25 × sinergia)), poi squadre complete costruite dalla sinergia attorno ai personaggi liberi più forti
(tra i 60 più forti; con meno di 5 avanzi non compone). «Salvata nel gioco» toglie subito
i personaggi dalle proposte (memorizzato nel browser, separatamente per account e demo, finché
la squadra non compare in `/player/v1/squads` — «⟳ Squadre dal gioco» aggiorna l'elenco); «Altra
proposta» mostra la successiva (una squadra da sinergia saltata cede la sua prima scelta).

**Pronte e da farmare.** Pronte sono le squadre in cui ogni personaggio è sbloccato, ha 7★
(o 6★, se lo imposti) e gear al massimo un tier sotto il tuo livello (frontier);
le squadre da sinergia si costruiscono solo con questi personaggi. «Da farmare» sono squadre note e popolari
con personaggi liberi a cui manca poco (al massimo 2 non sbloccati e 3 personaggi da
lavorare): per ogni personaggio cosa fare («sblocca — hai 20/50 shard», «5★→7★, mancano 460
shard», «G14→G16»), ordinate per forza nella meta × quota di pronti; «Farma i mancanti» aggiunge
obiettivi per loro.
**Guerra: difesa e attacco.** Piani separati: prima la difesa (quanti team — scegli tu, predefinito 3),
poi l'attacco con i personaggi che non sono in difesa. I team con un ruolo in `known-meta.ts` (`war`) finiscono
solo dalla loro parte: difesa — Timeless Eternals, Hellfire Club; attacco — West Coast Avengers,
Omen, Secret Warriors, Nightreavers, Menace, Savage Land; gli altri su entrambe. «Salvata» memorizza
anche la parte (il gioco non la fornisce — le squadre dal gioco contano per entrambe).
**Schieramento**: come la maggior parte dei giocatori, quando la squadra è nell'analisi API; poi il consiglio della guida
(`lineup`, es. WCA: Tigra in un angolo, War Machine accanto); altrimenti l'ordine conta
solo per le abilità che agiscono sui vicini («adjacent») — quel personaggio va al
centro, accanto ai suoi partner migliori; senza di essi l'app dice esplicitamente che l'ordine è
libero.

**Le tue squadre** (dal gioco e segnate qui come salvate) ricevono un verdetto: squadra della meta (tienila), «quasi» una squadra nota/popolare
(≥ 3 personaggi in comune — cosa sostituire, con i bloccati evidenziati) oppure personale — allora l'anello
debole (meno sinergia con il resto) e il personaggio del roster che aggiunge di più. Le sostituzioni non
prendono mai personaggi da un'altra tua squadra della stessa modalità.

**Personaggi liberi rimasti** sono personaggi forti fuori dalle tue squadre della modalità e dalle proposte:
i loro migliori partner liberi secondo le abilità e una squadra costruita attorno a loro. La modalità demo
ha descrizioni delle abilità inventate nello stile del gioco — solo per mostrare il funzionamento.

## Analisi dei personaggi (`insights.ts`, `capabilities.ts`)

La pagina «Analisi» guarda i tuoi 60 personaggi più forti (ISO-8 e abilità: 30).

- **Potenziale** — potenza attuale vs potenza max per il tuo livello (`characterInstances`), con
  la divisione tra ciò che danno i soli potenziamenti (potenza max con le stelle attuali − attuale) e ciò che
  danno solo le stelle (il resto). Liste: tetto più alto, il massimo senza shard, il massimo da 7★.
- **ISO-8** — classe confrontata con la scelta dei giocatori (`iso8ClassAdoption`): suggerimento quando una classe
  è scelta da una netta maggioranza (≥ 50%) e la tua la usa meno della metà di quei giocatori, oppure quando la classe
  manca. In più i personaggi con livello ISO-8 inferiore di ≥ 4 alla tua mediana.
- **Ordine delle abilità** — abilità ordinate in base a quanti giocatori hanno T4
  (`abilityAdoption`); la prossima da alzare e un avviso quando un'abilità meno popolare è
  sviluppata di ≥ 20% in più.
- **Meccaniche** — parole dalle descrizioni delle abilità (Taunt, Barrier, Deathproof, cura,
  resurrezione, Cleanse, Stun, Ability Block, Speed Bar, Flip, Assist, Counter, Stealth, Defense
  Down, Bleed, attacco ad area): quali sono rare nel tuo roster. Le schede nella pagina «Squadre» mostrano
  le meccaniche della squadra e le lacune («manca: cura / resurrezione»), e il dettaglio del personaggio — le sue meccaniche,
  le classi ISO-8 tra i giocatori e l'ordine T4. È un profilo dal testo, non una garanzia dell'effetto.

I dati sulle scelte dei giocatori e le descrizioni in modalità demo sono inventati.

## Classifica di convenienza

`advisor.ts` ordina le mosse secondo «cosa conviene di più adesso». Il punteggio di una mossa è
**valore × guadagno ÷ costo**. Principio: le risorse rare (shard, gear oltre il tuo livello, T4) vanno
solo dove il ritorno è massimo.

### Il tuo livello di gioco (`progression.ts`)

La difficoltà del gear dipende dall'account, quindi la calcolo dal roster: quanti dei tuoi 60 personaggi
più forti hanno un certo tier di gear. Il **livello** (frontier) è il tier più alto che ha ≥ 20% di loro.
Costo del tier = 0,3 ÷ copertura² (max 60 unità): un tier che ha la maggioranza — economico; uno che ha
1 su 7 — ~15 unità (~75 shard); uno che non ha quasi nessuno — ~300 shard. Etichette:
facile / medio / difficile / estremo. I potenziamenti puntano prima al tuo livello, e un personaggio già lì
riceve un passo **separato e costoso** in più (es. «G16→G17 (G17: difficile)»). Tier ulteriori
non vengono proposti — i loro materiali di solito non li ottieni ancora.

**Limite del livello del giocatore** (`level-caps.ts`): il personaggio non supera il tuo livello, e il livello del
personaggio limita gear e abilità. `/game/v1/characterInstanceCaps` (in cache) fornisce
gear max e livelli delle abilità per ogni livello del personaggio — gli obiettivi del consigliere, le opzioni
delle abilità nel modulo e i chip del gear nel focus non vanno mai oltre ciò che il tuo livello consente
(visibile nel pannello focus). Il livello lo prendiamo dalla scheda del giocatore; il livello più alto
di un personaggio nel roster è il limite inferiore e il sostituto quando la scheda non si carica. Senza livello
le potenze max non vengono scaricate (l'API assumerebbe il livello max del gioco). Senza dati sui limiti il gear
si ferma al tier più alto del tuo roster, e le abilità non vengono proposte.

### Componenti

- **Valore** — Σ sui team di `known-meta.ts`: peso × (prontezza² + bonus di completamento).
  - Peso = tier del team nella meta (S 1, A 0,75, B 0,5) × (valore della modalità migliore + 0,15
    per ogni modalità in più), ×2 per i team in **focus**.
  - Prontezza = media sugli altri membri: pronto per il tuo livello 1, posseduto in sviluppo
    0,75, assente 0. I team che quasi non hai praticamente non contano.
  - Completamento: sbloccare l'ultimo membro mancante +1,5 × prontezza, il penultimo
    +0,5 × prontezza. Un personaggio chiave riceve +0,5.
- **Guadagno** — quota della potenza max (7★, livello del giocatore) che la mossa aggiunge. Il gear solo fino
  all'obiettivo realistico chiude una parte proporzionale del divario.
- **Costo** (`EFFORT`, 5 shard = 1 unità): shard fino a 7★ (0→7★ sono ~810), gear secondo il livello,
  abilità secondo i **materiali nell'inventario** (mancanza di parte dei materiali → fino a +10 unità),
  livelli del personaggio mancanti 0,5, nuovo personaggio — costruzione fino al tuo livello. Base 1.

Ogni personaggio posseduto ha fino a due mosse: **Potenziamenti** (livelli, gear fino all'obiettivo realistico,
abilità — guadagno dalla potenza max con le stelle attuali, `characterInstances` con `yellow`) e
**Shard** (fino a 7★). Uno bloccato ha **Sblocco** — la descrizione separa gli shard per lo sblocco
(a quel punto il team è già completo) e il resto fino a 7★.

**Quando smettere**: un personaggio 7★ con livello e abilità al massimo, con gear un passo oltre il tuo
livello (oppure ottimale/al massimo), è «pronto per il tuo livello» ed esce dalla classifica — gli ulteriori
tier di gear sono fuori portata. Finché la potenza max si carica, il guadagno è stimato.

### Focus (`team-plans.ts`)

L'errore tipico è distribuire le risorse rare su molti team. Il focus sono al massimo 3 team
più vicini al completamento: peso (tier × modalità) × progresso² (quota media di potenza dei
membri), esclusi i team già pronti, con refusi nei nomi o completi < 35%. I loro membri contano
il doppio nella classifica. Nel Farming ogni team in focus mostra i membri con la loro mossa migliore
e posizione in classifica, e «Farma il team» salva gli obiettivi per tutto il team. La Bacheca mostra
il focus e il tuo livello di gear.

**Team da completare** (Farming) — team in lista a cui mancano 1–2 personaggi:
shard per sbloccare ciascun mancante (con l'inventario), «Puoi completarlo ora» e
«Farma i mancanti». Ordine: pronti ora → meno mancanti → meno shard → più forte.

La classifica è nel Farming. «Farma» salva esattamente il passo dell'azione (`goals.ts`): per i potenziamenti
livello, gear e abilità con le stelle attuali, per gli shard 7★, per lo sblocco le
stelle di sblocco — e lo unisce all'obiettivo esistente (il più alto in ogni parte).
Un obiettivo che non aggiunge nulla non viene salvato. Gli obiettivi nei gruppi sono ordinati secondo la classifica.

## Fonti dei personaggi ed eventi

Ricerca del 14/10/2026 — **[report](reports/Team%20convenienti%20MSF%20e%20fonti%20dei%20personaggi.md)**:
quali team convengono, da dove prendere i loro personaggi, cosa è in corso e cosa fare a metà gioco.
Aggiornamento del 19/10/2026 — **[report](reports/Team%20convenienti%20MSF%20aggiornamento%20ottobre.md)**:
verifica delle tesi (Overpower sostituito dai Chapter Boosts dal 4/05/2026), ondata di Halloween
(King of the Night / Nightreavers, Mephisto's Summoning) e consigli per il 19/10–2/11.
Aggiornamento del 2/11/2026 — **[report](reports/Miglioramenti%20app%20MSF%20novembre.md)**:
Breaker Event: Sabretooth (dal 2/11, 22:00), ultimo pass Wasp (Janet), Echoes of Dystopia
(Maestro), Ka-Zar e i team di Guerra Menace e Savage Land, fine stimata delle ondate di Halloween e
A.I. Takeover; gli inizi di novembre sono alle 22:00 ora dell'Europa centrale.
Gli allegati dei report sono nell'app come `core/data/character-sources.ts` (146 personaggi;
da snippet dei risultati di ricerca — conferma nel gioco con il pulsante «Find», aggiorna dopo
i blog). Una finestra temporale può avere `until` (fine stimata) e `afterUntil` — dopo quella data
(nel fuso locale del giocatore, controllato ogni ora) lo stato passa da solo, es. da «evento ora» a
«non disponibile ora», e senza `afterUntil` a «finestra scaduta — verifica nel gioco» (×1,5). Ogni
voce «evento ora» deve avere `until` (lo controlla un test), anche stimato.

- **Stato della fonte**: permanente (negozio personaggi per Age, nodo di campagna, DD, evento permanente), solo
  orb casuali, evento ora, solo a pagamento, dietro il cancello endgame, non disponibile, nessun dato, finestra scaduta.
- **Costo degli shard** nella classifica moltiplicato secondo lo stato (`SOURCE_FACTOR`): evento 0,7, permanente 1,
  orb e finestre scadute 1,5, a pagamento 3, endgame 4, non disponibile 6 — non farmi ciò che ora
  non c'è. Un evento in corso dall'API rende più economici solo gli shard che garantisce (somma degli eventi in corso);
  il resto resta al costo della fonte.
- **Eventi dall'API**: `/player/v1/events?objRewards=full` → shard nei premi delle soglie
  (`event-rewards.ts`). Un evento in corso con shard del personaggio abbassa il costo degli shard che dà, e
  nel focus conta come fonte aperta; la mossa riceve l'annotazione «Evento «X»: +N shard (fino al g/m)».
- **Il focus esclude i team che non completerai** — un membro mancante è a pagamento, dietro un
  cancello o non disponibile, a meno che tu non abbia già gli shard per sbloccarlo o sia in corso un evento.
- **Le modalità pesano secondo i premi** dopo la riforma dell'economia 2026 (`MODE_VALUE`): raid (gear) e Guerra
  (ISO-8, Power Cores) 1, Crucible (T4, Red Stars) 0,9, Arena (solo Training Modules) 0,6,
  Blitz (Shop Credits) 0,5.
- La fonte si vede nella classifica (mosse Shard/Sblocco), in «Team da completare»,
  nel focus e nella scheda «Da dove arrivano gli shard» nel dettaglio del personaggio.

## Personaggi chiave

`core/data/key-characters.ts` — personaggi che le guide aggiungono a molte squadre
(Professor Xavier, Blue Marvel, Silver Surfer (Breaker), Magik (Breaker), Annihilus, Quasar,
Knull, Mephisto, Odin, The Destroyer, Toxin, Captain Britain, Sentry), con una breve
motivazione e la fonte.
La scheda **Personaggi chiave** mostra per ciascuno: stato di sviluppo, team e modalità, posizione nella classifica
di convenienza e mossa migliore. Gli ottimali e al massimo finiscono in «Pronti».

## Cosa farmare oggi

Scheda nella Bacheca (`today.ts`), max 6 voci, una per personaggio, in ordine:

1. **Promuovi ora** — hai già gli shard per la prossima stella o per lo sblocco (obiettivi e personaggi
   in classifica; il costo in oro non è verificato),
2. **Obiettivo pronto** — nell'inventario c'è tutto per l'intero obiettivo,
3. **Classifica di convenienza** — la mossa migliore di ogni personaggio (Potenzia / Shard / Sblocca).

La scheda dell'obiettivo nel Farming mostra anche il progresso verso la stella successiva («Per 6★: 88 / 100»).
