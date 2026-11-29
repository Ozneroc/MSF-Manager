# MSF Assistant — instrukcje dla Claude

Pomocnik do Marvel Strike Force (Angular 21, oficjalne MSF API). Użytkownik pisze po polsku.

## Zanim zaczniesz szukać

- **Najpierw przeczytaj [`docs/knowledge-base.md`](docs/knowledge-base.md)** — fakty o grze (zasady,
  meta, źródła postaci, kalendarz), o API, o środowisku i mapa kodu. Szukaj w sieci tylko tego, czego
  tam nie ma albo co jest przeterminowane; po badaniu dopisz wynik do bazy (data, źródło, pewność).
- **Aktualizacja danych** zaczyna się od `npm run data:review` (co się przeterminowało, czego
  szukać); dalej procedura na końcu bazy wiedzy.
- Szczegóły MSF API: [`docs/msf-api.md`](docs/msf-api.md) i lokalna specyfikacja
  [`docs/msf-api-spec.json`](docs/msf-api-spec.json) (strona dokumentacji jest z sesji niedostępna).
- Raporty z badań (z linkami do źródeł): [`reports/`](reports). Notatki robocze `research_notes/`
  są poza gitem.
- Oficjalne wpisy czytaj `node scripts/read-posts.mjs` (środowisko „MSF-Manager”). marvel.church
  zabrania agentom AI (robots.txt) — tylko skrawki z wyszukiwarki, oznaczane 3P. Serwera gry
  (`api.marvelstrikeforce.com`) nie ma — sprawdzaj na danych demo.
- **Baza drużyn**: `src/app/core/data/team-guides.ts` — dopisuj tam wiedzę o drużynach.

## Konwencje

- UI po polsku, kod i komentarze po angielsku; dopasuj się do stylu otoczenia.
- Po zmianach: `npx prettier --write src/app`, `npx ng test --watch=false`, `npx ng build`.
  Budżet stylów komponentu to 4 kB — większe sekcje wydzielaj do komponentów.
- Dane ręczne (`src/app/core/data/*.ts`) zmieniaj tylko, gdy fakty się zmieniły; każdy wpis
  `status: 'event'` w `character-sources.ts` musi mieć `until` (pilnuje test).
- Zmiany sprawdzaj w przeglądarce (Playwright, tryb demo) i opisuj użytkownikowi, co sprawdzono
  na demo, a czego nie (prawdziwe API).
