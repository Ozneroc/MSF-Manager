#!/usr/bin/env node
/**
 * Data review — the first step of every data update (see docs/knowledge-base.md,
 * "Procedura aktualizacji"). Prints what in the hand-maintained data is out of date:
 * "as of" dates, character sources past their `until`, windows closing soon, past calendar
 * rows in the knowledge base, and the blog posts to look for since the last update.
 *
 * Usage: npm run data:review [-- --today=2026-11-12]
 */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const arg = process.argv.find((a) => a.startsWith('--today='));
const today = arg ? arg.slice('--today='.length) : localDate(new Date());
const SOON_DAYS = 14;
const STALE_DAYS = 14;

const MONTHS = [
  'stycznia',
  'lutego',
  'marca',
  'kwietnia',
  'maja',
  'czerwca',
  'lipca',
  'sierpnia',
  'września',
  'października',
  'listopada',
  'grudnia',
];

/** Imports a data file by transpiling it (type-only imports are dropped). */
async function load(file) {
  const source = readFileSync(join(root, file), 'utf8');
  const js = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  return import(`data:text/javascript;charset=utf-8,${encodeURIComponent(js)}`);
}

function localDate(d) {
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

/** "4 listopada 2026" → "2026-11-04". */
function polishDate(text) {
  const m = /(\d{1,2})\s+(\p{L}+)\s+(\d{4})/u.exec(text ?? '');
  const month = m ? MONTHS.indexOf(m[2].toLowerCase()) : -1;
  if (!m || month < 0) return undefined;
  return `${m[3]}-${String(month + 1).padStart(2, '0')}-${m[1].padStart(2, '0')}`;
}

function daysBetween(from, to) {
  return Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000);
}

const section = (title) => console.log(`\n## ${title}`);
const line = (text) => console.log(`  ${text}`);

const [meta, sources, war, keys, guides] = await Promise.all([
  load('src/app/core/data/known-meta.ts'),
  load('src/app/core/data/character-sources.ts'),
  load('src/app/core/data/war-meta.ts'),
  load('src/app/core/data/key-characters.ts'),
  load('src/app/core/data/team-guides.ts'),
]);
const kb = readFileSync(join(root, 'docs/knowledge-base.md'), 'utf8');
const kbAsOf = polishDate(/\*\*Stan: ([^*]+)\*\*/.exec(kb)?.[1]);

console.log(`# Przegląd danych ręcznych — dziś ${today}`);

section('Daty „stan na” (starsze niż 14 dni = do aktualizacji)');
const dates = [
  ['known-meta.ts (drużyny)', meta.KNOWN_META_AS_OF],
  ['character-sources.ts (źródła)', sources.CHARACTER_SOURCES_AS_OF],
  ['war-meta.ts (Wojna)', war.WAR_META_AS_OF],
  ['team-guides.ts (baza drużyn)', guides.TEAM_GUIDES_AS_OF],
  ['docs/knowledge-base.md', kbAsOf ? `${kbAsOf}` : undefined],
];
let oldest = today;
for (const [label, text] of dates) {
  const iso = text?.includes('-') ? text : polishDate(text);
  if (!iso) {
    line(`${label}: brak daty`);
    continue;
  }
  if (iso < oldest) oldest = iso;
  const age = daysBetween(iso, today);
  line(`${label.padEnd(32)} ${iso}  (${age} dni)${age > STALE_DAYS ? '  ← NIEAKTUALNE' : ''}`);
}

const all = sources.CHARACTER_SOURCES;
const overdue = all
  .filter((s) => s.until && s.until < today)
  .sort((a, b) => a.until.localeCompare(b.until));
const settled = overdue.filter((s) => s.afterUntil && s.afterUntil !== 'expired');
const unsure = overdue.filter((s) => !settled.includes(s));
const row = (s, extra) =>
  line(`${s.until}  ${s.name.padEnd(26)} ${extra}  | ${s.next ?? ''}`.slice(0, 160));

section('Po terminie, status niepewny — aplikacja pokazuje „sprawdź w grze” (szukaj tych końców)');
if (!unsure.length) line('brak');
for (const s of unsure) row(s, `${s.status} → expired`);

section('Po terminie, aplikacja przełączyła na pewny status (zmień w danych, gdy potwierdzisz)');
if (!settled.length) line('brak');
for (const s of settled) row(s, `${s.status} → ${s.afterUntil}`);

section(`Okna kończące się w ciągu ${SOON_DAYS} dni`);
const soon = all
  .filter((s) => s.until && s.until >= today && daysBetween(today, s.until) <= SOON_DAYS)
  .sort((a, b) => a.until.localeCompare(b.until));
if (!soon.length) line('brak');
for (const s of soon) row(s, s.status);

section('Źródła bez danych (`unknown`) — sprawdź przyciskiem „Find” albo w nowych wpisach');
const unknown = all.filter((s) => s.status === 'unknown');
line(unknown.map((s) => s.name).join(', ') || 'brak');

section('Kalendarz w bazie wiedzy — minione wiersze (potwierdź albo przenieś do historii)');
// Only the table of what is ahead; past rows live under "### Minione".
const calendar = kb.split('\n## Kalendarz')[1]?.split(/\n##+ /)[0] ?? '';
const year = (kbAsOf ?? today).slice(0, 4);
let pastRows = 0;
for (const row of calendar.split('\n').filter((l) => l.startsWith('| ') && !l.startsWith('| Data'))) {
  const cell = row.split('|')[1];
  const matches = [...cell.matchAll(/(\d{1,2})\.(\d{1,2})(?:\.(\d{4}))?/g)];
  const last = matches.at(-1);
  if (!last) continue;
  const iso = `${last[3] ?? year}-${last[2].padStart(2, '0')}-${last[1].padStart(2, '0')}`;
  if (iso < today) {
    pastRows++;
    line(`${iso}  ${row.split('|')[2]?.trim().slice(0, 110)}`);
  }
}
if (!pastRows) line('brak');

section('Do wyszukania (tylko skrawki — strony gry są z sesji niedostępne)');
const from = new Date(`${oldest}T12:00:00`);
const posts = [];
for (let d = new Date(from); localDate(d) <= today; d.setDate(d.getDate() + 1)) {
  posts.push(`blog-update-${d.getMonth() + 1}-${d.getDate()}-${String(d.getFullYear()).slice(2)}`);
}
line(`marvelstrikeforce.com/en/updates/<wpis>: ${posts.join(', ')}`);
line('node scripts/read-posts.mjs index <katalog> — lista wpisów (środowisko „MSF-Manager”)');
line('reguły sezonu Wojny, nowe postacie/drużyny, końce eventów z listy wyżej, Crucible, rajd');

section('Liczby');
const byStatus = {};
for (const s of all) byStatus[s.status] = (byStatus[s.status] ?? 0) + 1;
line(`źródła: ${all.length} (${Object.entries(byStatus).map(([k, v]) => `${k} ${v}`).join(', ')})`);
line(`drużyny z mety: ${meta.KNOWN_META.length}, obrony Wojny z kontrami: ${war.WAR_DEFENSES.length}, kluczowe postacie: ${keys.KEY_CHARACTERS.length}, poradniki drużyn: ${guides.TEAM_GUIDES.length}`);
const guided = new Set(guides.TEAM_GUIDES.map((g) => g.team));
const noGuide = meta.KNOWN_META.filter((t) => !guided.has(t.name)).map((t) => t.name);
line(`drużyny z mety bez poradnika: ${noGuide.join(', ') || 'brak'}`);
const oldGuides = guides.TEAM_GUIDES.filter((g) => daysBetween(g.checked, today) > 30).map((g) => g.team);
line(`poradniki sprawdzone ponad 30 dni temu: ${oldGuides.join(', ') || 'brak'}`);
console.log(
  '\nDalej: wyszukaj, popraw dane (character-sources, known-meta, war-meta, key-characters),\n' +
    'podnieś daty „stan na”, dopisz fakty do bazy wiedzy, prettier + testy + build.',
);
