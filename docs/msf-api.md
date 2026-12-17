# MSF API — promemoria

Stato: specifica **«Marvel Strike Force Api», beta 0.2.1**, salvata in
[`msf-api-spec.json`](msf-api-spec.json) (OpenAPI). La pagina
`developer.marvelstrikeforce.com/beta/index.html` non è raggiungibile dai container della sessione
(DNS), quindi **leggi il file locale** — es. `python3 -c "import json; s=json.load(open('docs/msf-api-spec.json')); print(s['paths']['/player/v1/squads'])"`.
Nulla di tutto ciò è stato ancora verificato sull'API reale (nessun accesso al server dalla sessione).

## Accesso

- Base: `https://api.marvelstrikeforce.com`. Ogni richiesta: `x-api-key: 17wMKJLRxy3pYDCKG5ciP7VSU45OVumB2biCzzgw`
  (chiave pubblica dalla specifica), `User-Agent` (il browser lo imposta da solo), `Authorization: Bearer <token>`.
- OAuth2 Authorization Code + PKCE su Hydra: `https://hydra-public.prod.m3.scopelypv.com/oauth2/auth` e `/oauth2/token`.
  Client SPA dell'app: `cc73949e-3077-434a-895e-716745f5bc48`, redirect `/auth/callback`
  (`src/app/core/config/msf-config.ts`). Token rinnovato tramite `POST /util/v1/gatedRefresh`.
- Scope nell'elenco OAuth (`securitySchemes`): `m3p.f.pr.pro` (profilo), `m3p.f.pr.ros` (roster e squadre),
  `m3p.f.pr.inv` (inventario, wishlist), `m3p.f.pr.act` (eventi), `m3p.f.pr.buy` (offerte — nessuna rotta),
  `m3p.f.ar.pro` (alleanza), `openid`, `offline`. L'app li chiede tutti tranne `pr.buy`.
- **Assenti dall'elenco OAuth** (benché i tag delle rotte li usino): `m3p.f.ar.ros` (roster e squadre dei
  membri dell'alleanza), `m3p.x.pw.pro` (codici promozionali), `m3p.x.aw.pro` (inviti/azioni dell'alleanza).
  I tag `m3p.f.ar.raid`, `ar.war`, `ar.inv`, `ar.act`, «Time Heist» non hanno alcuna rotta. Se si possa
  ottenere `ar.ros` — verificare nel Developer Portal o su Discord `#api-faq`.
- Le rotte `/game/v1/*` funzionano con qualsiasi token valido (anche client-credentials).

## Limiti ed errori

- **472 RESPONSE_TOO_LARGE** (esempio `maxLength: 472000`) — dividi in pagine (`page`, `perPage`,
  `meta.perTotal`) e sfoltisci (`itemFormat=id`, `pieceInfo=none`, `traitFormat=id`, `lang=none`).
  Elenco personaggi con kit: pagine da 40; elenco personaggi normale: da 100; eventi: da 25.
- **344 UNCHANGED** con il parametro `since=<meta.asOf>` — solo roster, inventario, wishlist, squadre del giocatore.
- 464 NO_ACCESS (es. un membro dell'alleanza non condivide il roster), 474 BANNED, 422 PROHIBITED_VALUE,
  552 RESTARTING / 553 MAINTENANCE, 500. **La specifica non descrive un limite di richieste (429).**
- Refresh token monouso; riutilizzo entro 20 s → **473 GATED**; il riutilizzo sul server OAuth
  invalida l'intera catena di token.
- `meta.hashes` (`events`, `drops`, `locs`, `nodes`, `chars`, `other`, `all`) cambiano quando
  cambiano i dati del gioco — la cache dei dati di gioco viene invalidata in base all'hash
  (`ApiCache.gameData`), senza hash TTL 12 h. Avvertenza: i nodi delle campagne evento possono
  dipendere dall'evento in corso e l'hash `nodes` può allora non cambiare.

## Parametri usati dall'app (e a cosa servono)

| Rotta | Parametri | A cosa serve |
|---|---|---|
| `/game/v1/characters` | `status=playable, itemFormat=id, starItems=full, abilityKits=none, …` | elenco personaggi; `starItems[0]` = shard delle stelle gialle |
| `/game/v1/characters` (kit) | `abilityKits=max, charAdoption=full, starItems=none`, pagine da 40 | descrizioni delle abilità al livello max, `iso8ClassAdoption`, `abilityAdoption` (T4) |
| `/game/v1/characterInstances/{id}` | `level`, `red`, `iso8=<classe>,max`, opzionale `yellow` | potenza max per il livello del giocatore; senza `level` l'API assume il limite del gioco (110) |
| `/game/v1/characterInstanceCaps` | — | gear e abilità max per ogni livello del personaggio |
| `/game/v1/upgradeData/{fieldId}` | `yellowStarTotalShards`, `yellowStarTotalCosts`, `abilityUpgradeCosts`; `characterLevelTotalXp`, `characterXpCosts` (`getLevelXp`) | costi di stelle e abilità; XP per livello (7 campi su 12 inutilizzati) |
| `/player/v1/events` | `objRewards=full, itemFormat=id, pieceInfo=none` | eventi del giocatore con ricompense delle soglie e progresso |
| `/game/v1/events` | `itemFormat=id, pieceInfo=none`, pagine da 25 | tutti gli eventi del gioco (anche quelli per cui il giocatore non è idoneo) |
| `/game/v1/episodics/campaign` + `/{type}/{id}` | `nodeRewards=full, nodeInfo=part, itemFormat=id`; con 472 per capitoli `/{id}/{n}` | dove droppano gli shard (nodi delle campagne e delle campagne evento da `EventInfo.episodic.ids`) |
| `/game/v1/episodics/{type}/{id}` (da `EventInfo.episodic` di `/game/v1/events`) | `nodeReqs=full, nodeInfo=part, itemFormat=id, pieceInfo=none`; stesso fallback 472 | requisiti dei nodi degli eventi a missioni (Trials: capitolo = difficoltà? da verificare sull'API reale) → `getEventChallenges` → `episodicTiers` |
| `/game/v1/orbRewards/{itemId}` + `/game/v1/items/{itemId}` | `itemFormat=id` | contenuto degli orb (orb riconosciuto da «orb» nell'id; NOT_FOUND = non è un orb) e nome |
| `/player/v1/squads` | `since` | squadre salvate del giocatore per scheda (solo lettura — non si possono salvare squadre tramite API) |
| `/game/v1/analysis/teamOrder/{tab}` | — | disposizioni di squadra più comuni tra i giocatori (in beta a volte vuoto / 5xx — fallback `known-meta.ts`) |

## Inutilizzati ma preziosi (idee)

- `claimableTiers` / `claimableTiersPremium` nel progresso degli eventi → promemoria delle ricompense non riscattate
  (riscattarle tramite API non si può — nessuna rotta).
- `Requirements` / `CharacterFilter` negli eventi → tabella di prontezza per tutti gli eventi.
- `gearTiers=full` + `pieceFlatCost=full` + `/game/v1/items/{id}/characters` → calcolatore di gear.
- `/player/v1/itemWishlist` (`pr.inv`) → sincronizzazione della wishlist.
- `/player/v1/alliance/card` e `/members` (`ar.pro`, l'app ce l'ha già) → pannello alleanza.
- `/game/v1/dds`, `/game/v1/raids/{id}`, `/game/v1/survivalTowers`, `/game/v1/pickYourPoison` → requisiti di DD, raid, torri.
- `DELETE /player/v1/auth/consents` → un vero «esci e revoca l'accesso».
- Assenti nell'API: contenuto di negozi e offerte, stato di raid/guerra del giocatore, campo «dove droppa» sull'oggetto.

## Tutte le rotte (✓ = usata dall'app)

Generato dalla specifica; omessi i parametri di formato comuni (`lang`, `itemFormat`, `traitFormat`,
`statsFormat`, `quantityFormat`, `pieceInfo`, `page`, `perPage`, `since`).

| App | Metodo | Percorso | Descrizione | Categoria (scope) | Note | Parametri importanti |
|---|---|---|---|---|---|---|
| ✓ | GET | `/game/v1/analysis/teamOrder` | Team Order | Analysis |  |  |
| ✓ | GET | `/game/v1/analysis/teamOrder/{tabId}` | Team Order | Analysis |  |  |
| ✓ | GET | `/game/v1/characterInstanceCaps` | Character Instance Caps | Characters | paged |  |
|  | GET | `/game/v1/characterInstances` | Character Instances | Characters | paged | mission=false|true|both, trait, status, level, yellow, red, gearTier, slot0, slot1, slot2, slot3, slot4, slot5, basic, special, ultimate, passive, iso8, stark, war=attack|defend;ABCHM |
| ✓ | GET | `/game/v1/characterInstances/{characterId}` | Character Instance(s) | Characters | paged | mission=false|true, charInfo=none|part|full, abilityKits=none|part|full, gearTiers=none|part|full, level, yellow, red, gearTier, slot0, slot1, slot2, slot3, slot4, slot5, basic, special, ultimate, pas |
|  | GET | `/game/v1/characterInstances/{characterId}/{level}/{yellow}/{red}/{gearTier}` | Character Instance(s) (Shortcut 1) | Characters (Shortcuts) | paged | mission=false|true, charInfo=none|part|full, abilityKits=none|part|full, gearTiers=none|part|full, slot0, slot1, slot2, slot3, slot4, slot5, basic, special, ultimate, passive, iso8, stark, war=attack| |
|  | GET | `/game/v1/characterInstances/{characterId}/{level}/{yellow}/{red}/{gearTier}/{slot0}/{slot1}/{slot2}/{slot3}/{slot4}/{slot5}` | Character Instance(s) (Shortcut 2) | Characters (Shortcuts) | paged | mission=false|true, charInfo=none|part|full, abilityKits=none|part|full, gearTiers=none|part|full, basic, special, ultimate, passive, iso8, stark, war=attack|defend;ABCHM |
|  | GET | `/game/v1/characterInstances/{characterId}/{level}/{yellow}/{red}/{gearTier}/{slot0}/{slot1}/{slot2}/{slot3}/{slot4}/{slot5}/{basic}/{special}/{ultimate}/{passive}` | Character Instance(s) (Shortcut 3) | Characters (Shortcuts) | paged | mission=false|true, charInfo=none|part|full, abilityKits=none|part|full, gearTiers=none|part|full, iso8, stark, war=attack|defend;ABCHM |
|  | GET | `/game/v1/characterInstances/{level}/{yellow}/{red}/{gearTier}` | Character Instances (Shortcut 1) | Characters (Shortcuts) | paged | mission=false|true|both, trait, status, slot0, slot1, slot2, slot3, slot4, slot5, basic, special, ultimate, passive, iso8, stark, war=attack|defend;ABCHM |
|  | GET | `/game/v1/characterInstances/{level}/{yellow}/{red}/{gearTier}/{slot0}/{slot1}/{slot2}/{slot3}/{slot4}/{slot5}` | Character Instances (Shortcut 2) | Characters (Shortcuts) | paged | mission=false|true|both, trait, status, basic, special, ultimate, passive, iso8, stark, war=attack|defend;ABCHM |
|  | GET | `/game/v1/characterInstances/{level}/{yellow}/{red}/{gearTier}/{slot0}/{slot1}/{slot2}/{slot3}/{slot4}/{slot5}/{basic}/{special}/{ultimate}/{passive}` | Character Instances (Shortcut 3) | Characters (Shortcuts) | paged | mission=false|true|both, trait, status, iso8, stark, war=attack|defend;ABCHM |
| ✓ | GET | `/game/v1/characters` | Characters | Characters | paged | mission=false|true|both, trait, status, charInfo=none|full, costumes=none|full, abilityKits=none|full|basic|special|ultimate|passive|noLevels|max, gearTiers=none|full, charAdoption=none|full, starItem |
|  | GET | `/game/v1/characters/array/{characterIdArray}` | Character | Characters |  | mission=false|true, charInfo=none|full, costumes=none|full, abilityKits=none|full|basic|special|ultimate|passive|noLevels|max, gearTiers=none|full, charAdoption=none|full, flexFields |
|  | GET | `/game/v1/characters/{characterId}` | Character | Characters |  | mission=false|true, charInfo=none|full, costumes=none|full, abilityKits=none|full|basic|special|ultimate|passive|noLevels|max, gearTiers=none|full, charAdoption=none|full, starItems=none|full |
| ✓ | GET | `/game/v1/dds` | Dark Dimensions | Combat | paged | nodeInfo=none|part|full, nodeReqs=none|full, nodeRewards=none|full, raidInfo=none|full, raidMap=none|full, raidRewards=none|full, flexFields |
|  | GET | `/game/v1/dds/{ddId}` | Dark Dimension | Combat |  | nodeInfo=none|part|full, nodeReqs=none|full, nodeRewards=none|full, raidInfo=none|full, raidMap=none|full, raidRewards=none|full, nodeCombat=none|full, charInfo=none|full, flexFields |
|  | GET | `/game/v1/dds/{ddId}/{roomId}` | Dark Dimension Room | Combat |  | nodeInfo=part|full, nodeReqs=none|full, nodeRewards=none|full, raidMap=none|full, nodeCombat=none|full, charInfo=none|full |
|  | GET | `/game/v1/decorations` | Decorations | Globals |  |  |
| ✓ | GET | `/game/v1/episodics/{episodicType}` | Episodics | Combat | paged | flexFields |
| ✓ | GET | `/game/v1/episodics/{episodicType}/{episodicId}` | Episodic | Combat |  | nodeInfo=none|part|full, nodeReqs=none|full, nodeRewards=none|full |
| ✓ | GET | `/game/v1/episodics/{episodicType}/{episodicId}/{chapterNumber}` | Chapter | Combat |  | nodeInfo=none|part|full, nodeReqs=none|full, nodeRewards=none|full, nodeCombat=none|full, charInfo=none|full |
|  | GET | `/game/v1/episodics/{episodicType}/{episodicId}/{chapterNumber}/{tierNumber}` | Tier of Chapter | Combat |  | nodeInfo=part|full, nodeReqs=none|full, nodeRewards=none|full, nodeCombat=none|full, charInfo=none|full |
| ✓ | GET | `/game/v1/events` | Events | Events | paged | type, eventInfo=none|full |
|  | GET | `/game/v1/events/{eventId}` | Event | Events |  | eventInfo=none|full, objRewards=none|full |
|  | GET | `/game/v1/iso8Abilities` | ISO-8 Abilities | Globals |  |  |
|  | GET | `/game/v1/iso8Abilities/{classId}` | ISO-8 Ability | Globals |  |  |
| ✓ | GET | `/game/v1/items/{itemId}` | Items | Items |  |  |
|  | GET | `/game/v1/items/{itemId}/characters` | Items | Items | paged | charInfo=none|full |
|  | GET | `/game/v1/languages` | Languages | Localization | paged |  |
|  | GET | `/game/v1/localizations` | Localizations | Localization | paged |  |
|  | GET | `/game/v1/localizations/{tableId}` | Localization | Localization |  |  |
|  | GET | `/game/v1/nodeCombats/{combatId}` | NodeCombat | Combat |  | charInfo=none|full, difficultyGroup, difficulty |
| ✓ | GET | `/game/v1/orbRewards/{itemId}` | OrbRewards | Items |  |  |
|  | GET | `/game/v1/pickYourPoisons` | PickYourPoisons | Combat | paged | nodeInfo=none|part|full, nodeReqs=none|full, raidInfo=none|full, raidMap=none|full, raidDiffs=none|full |
|  | GET | `/game/v1/pickYourPoisons/{pypId}` | PickYourPoison | Combat |  | nodeInfo=none|part|full, nodeReqs=none|full, raidInfo=none|full, raidMap=none|full, raidDiffs=none|full, difficulty, nodeCombat=none|full, charInfo=none|full |
|  | GET | `/game/v1/pickYourPoisons/{pypId}/{roomId}` | PickYourPoison Room | Combat |  | nodeInfo=part|full, nodeReqs=none|full, raidMap=none|full, difficulty, nodeCombat=none|full, charInfo=none|full |
|  | GET | `/game/v1/raidGroups` | Raid Groups | Combat | paged |  |
| ✓ | GET | `/game/v1/raids` | Raids | Combat | paged | nodeInfo=none|part|full, nodeReqs=none|full, nodeRewards=none|full, raidInfo=none|full, raidMap=none|full, raidRewards=none|full, raidDiffs=none|full, groupId, flexFields |
|  | GET | `/game/v1/raids/{raidId}` | Raid | Combat |  | nodeInfo=none|part|full, nodeReqs=none|full, nodeRewards=none|full, raidInfo=none|full, raidMap=none|full, raidRewards=none|full, raidDiffs=none|full, difficulty, nodeCombat=none|full, charInfo=none|f |
|  | GET | `/game/v1/raids/{raidId}/{roomId}` | Raid Room | Combat |  | nodeInfo=part|full, nodeReqs=none|full, nodeRewards=none|full, raidMap=none|full, difficulty, nodeCombat=none|full, charInfo=none|full |
|  | GET | `/game/v1/scopes` | Scopes | Scopes | paged | scopeFormat=object|id |
|  | GET | `/game/v1/survivalTowers` | Survival Towers | Combat | paged | nodeInfo=none|part|full, nodeReqs=none|full, raidInfo=none|full, raidMap=none|full |
|  | GET | `/game/v1/survivalTowers/{stId}` | Survival Tower | Combat |  | nodeInfo=none|part|full, nodeReqs=none|full, raidInfo=none|full, raidMap=none|full, nodeCombat=none|full, charInfo=none|full |
|  | GET | `/game/v1/survivalTowers/{stId}/{roomId}` | Surival Tower Room | Combat |  | nodeInfo=part|full, nodeReqs=none|full, raidMap=none|full, nodeCombat=none|full, charInfo=none|full |
|  | GET | `/game/v1/traits` | Traits | Characters | paged |  |
|  | GET | `/game/v1/upgradeData` | Upgrade Data | Globals |  |  |
| ✓ | GET | `/game/v1/upgradeData/{fieldId}` | Upgrade Data Field | Globals |  |  |
|  | POST | `/player/v1/alliance/action/{actionId}/requester/{requesterId}` | Alliance Requester Take Action | Player (m3p.x.aw.pro) |  |  |
|  | GET | `/player/v1/alliance/card` | Alliance Card | Player (m3p.f.ar.pro) |  |  |
|  | POST | `/player/v1/alliance/invite/applicant/{applicantId}` | Alliance Invite Appplicant | Player (m3p.x.aw.pro) |  |  |
|  | GET | `/player/v1/alliance/members` | Alliance Members | Player (m3p.f.ar.pro) |  |  |
|  | GET | `/player/v1/alliance/recruiting/applications` | Alliance Applications | Player (m3p.f.ar.pro) |  |  |
|  | GET | `/player/v1/alliance/recruiting/recruiters` | Alliances looking for commanders. |  |  | langs=en|de|es|fr|id|it|ja|ko|pt|ru|sv|th|tr|no|zhs|zht, raids, search, sortDir=asc|desc, style=casual|mid-core|competitive, avgTcp, warLeague, warZone, searchNonRecruiting |
|  | GET | `/player/v1/alliance/{allianceId}/card` | Alliance Card | Player (m3p.f.ar.pro) |  |  |
|  | GET | `/player/v1/alliance/{allianceId}/members` | Alliance Members | Player (m3p.f.ar.pro) |  |  |
|  | GET | `/player/v1/applicant` | Applicant Information |  |  |  |
|  | POST | `/player/v1/applicant` | Enroll Player as Applicant |  |  |  |
|  | GET | `/player/v1/applicant/applicants` | Applicants to Alliance |  |  |  |
|  | DELETE | `/player/v1/auth/consents` | Revoke Consents | Player (m3p.{any}) |  |  |
| ✓ | GET | `/player/v1/card` | Card | Player (m3p.f.pr.pro) |  |  |
|  | GET | `/player/v1/card/applicant/{applicantId}` | Applicant Card | Player (m3p.{any}) |  |  |
|  | GET | `/player/v1/card/member/{memberId}` | Member Card | Player (m3p.{any}) |  |  |
|  | GET | `/player/v1/card/requester/{requesterId}` | Requester Card | Player (m3p.{any}) |  |  |
| ✓ | GET | `/player/v1/events` | Player Events | Player (m3p.f.pr.act) | paged | type, eventInfo=none|full, objRewards=none|part|full |
|  | GET | `/player/v1/events/{eventId}` | Player Event | Player (m3p.f.pr.act) |  | eventInfo=none|full, objRewards=none|part|full |
| ✓ | GET | `/player/v1/inventory` | Inventory | Player (m3p.f.pr.inv) | paged since | itemType=GEAR|ISOITEM|SHARD|RS|COSTUME|CONSUMABLE|ABILITY_MATERIAL |
|  | GET | `/player/v1/invites` | Invites from Alliances |  |  |  |
|  | GET | `/player/v1/itemWishlist` | Item Wishlist | Player (m3p.f.pr.inv) | paged since |  |
|  | POST | `/player/v1/promocode/{promocodeId}/claim` | Promocode Claim | Player (m3p.x.pw.pro) |  |  |
|  | GET | `/player/v1/recruiting/recruits` | Recruiting List | Player (m3p.{any}) | paged | minTcp, maxTcp |
|  | GET | `/player/v1/recruiting/recruits/{recruitId}` | Recruits Info | Player (m3p.{any}) |  |  |
| ✓ | GET | `/player/v1/roster` | Roster | Player (m3p.f.pr.ros) | paged since | charInfo=none|full, war=attack|defend;ABCHM |
|  | GET | `/player/v1/roster/applicant/{applicantId}` | Roster | Player (m3p.{any}) | paged since | charInfo=none|full, war=attack|defend;ABCHM |
|  | GET | `/player/v1/roster/member/{memberId}` | Roster | Player (m3p.f.ar.ros) | paged since | charInfo=none|full, war=attack|defend;ABCHM |
|  | GET | `/player/v1/roster/requester/{requesterId}` | Roster | Player (m3p.{any}) | paged since | charInfo=none|full, war=attack|defend;ABCHM |
| ✓ | GET | `/player/v1/squads` | Squads | Player (m3p.f.pr.ros) | since |  |
|  | GET | `/player/v1/squads/applicant/{applicantId}` | Applicant Squads | Player (m3p.{any}) | since |  |
|  | GET | `/player/v1/squads/member/{memberId}` | Member Squads | Player (m3p.f.ar.ros) | since |  |
|  | GET | `/player/v1/squads/requester/{requesterId}` | Requester Squads | Player (m3p.{any}) | since |  |
| ✓ | POST | `/util/v1/gatedRefresh` | Gated Refresh | Util |  |  |
