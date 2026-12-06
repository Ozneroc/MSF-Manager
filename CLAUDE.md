# MSF Assistant — istruzioni per Claude

Assistente per Marvel Strike Force (Angular 21, MSF API ufficiale). L'utente scrive in italiano.

## Prima di iniziare a cercare

- **Leggi prima [`docs/knowledge-base.md`](docs/knowledge-base.md)** — fatti sul gioco (regole,
  meta, fonti dei personaggi, calendario), sull'API, sull'ambiente e mappa del codice. Cerca in rete
  solo ciò che lì manca o è scaduto; dopo la ricerca annota il risultato nella base (data, fonte,
  affidabilità).
- **L'aggiornamento dei dati** parte da `npm run data:review` (cosa è scaduto, cosa cercare); poi
  la procedura in fondo alla base di conoscenza.
- Dettagli dell'MSF API: [`docs/msf-api.md`](docs/msf-api.md) e la specifica locale
  [`docs/msf-api-spec.json`](docs/msf-api-spec.json) (la pagina della documentazione non è
  raggiungibile dalla sessione).
- Report di ricerca (con link alle fonti): [`reports/`](reports). Gli appunti di lavoro
  `research_notes/` sono fuori da git.
- I post ufficiali si leggono con `node scripts/read-posts.mjs` (ambiente «MSF-Manager»).
  marvel.church vieta gli agenti AI (robots.txt) — solo snippet del motore di ricerca, marcati 3P.
  Il server di gioco (`api.marvelstrikeforce.com`) non è raggiungibile — verifica sui dati demo.
- **Base dei team**: `src/app/core/data/team-guides.ts` — aggiungi lì le conoscenze sui team.

## Convenzioni

- UI in italiano e inglese (selettore IT/EN in alto), codice e commenti in inglese; adeguati allo
  stile circostante.
- **Testi della UI**: scrivili in italiano e passali da `| t` (template) o `t()`/`tPlural()`
  (codice, da `core/i18n/i18n.ts`); le mappe di etichette con `translated({...})`. Parametri come
  `{n}`, mai concatenazioni. Nei template inline con apostrofo usa le virgolette doppie. Poi
  aggiungi l'inglese in `core/i18n/en-ui.json` (testi dell'app) o `en-data.json` (dati manuali) e
  lancia `npm run i18n:check` (deve dare 0 mancanti; `--json` elenca le chiavi). I file in
  `core/data/` non importano i18n: chi li mostra li traduce.
- Dopo le modifiche: `npx prettier --write src/app`, `npx ng test --watch=false`, `npx ng build`.
  Il budget degli stili per componente è 4 kB — le sezioni più grandi vanno estratte in componenti.
- I dati manuali (`src/app/core/data/*.ts`) si modificano solo quando i fatti sono cambiati; ogni
  voce `status: 'event'` in `character-sources.ts` deve avere `until` (lo controlla un test).
- Verifica le modifiche nel browser (Playwright, modalità demo) e descrivi all'utente cosa è stato
  verificato sulla demo e cosa no (API reale).
