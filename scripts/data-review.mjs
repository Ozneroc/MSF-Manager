#!/usr/bin/env node
/**
 * Data review — the first step of every data update (see docs/knowledge-base.md,
 * "Procedura di aggiornamento"). Prints what in the hand-maintained data is out of date:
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
  'gennaio',
  'febbraio',
  'marzo',
  'aprile',
  'maggio',
  'giugno',
  'luglio',
  'agosto',
  'settembre',
  'ottobre',
  'novembre',
  'dicembre',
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

/** "4 novembre 2026" → "2026-11-04". */
function parseAsOfDate(text) {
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
const kbAsOf = parseAsOfDate(/\*\*Aggiornato al: ([^*]+)\*\*/.exec(kb)?.[1]);

console.log(`# Revisione dei dati manuali — oggi ${today}`);

section('Date «aggiornato al» (più vecchie di 14 giorni = da aggiornare)');
const dates = [
  ['known-meta.ts (team)', meta.KNOWN_META_AS_OF],
  ['character-sources.ts (fonti)', sources.CHARACTER_SOURCES_AS_OF],
  ['war-meta.ts (Guerra)', war.WAR_META_AS_OF],
  ['team-guides.ts (guide team)', guides.TEAM_GUIDES_AS_OF],
  ['docs/knowledge-base.md', kbAsOf ? `${kbAsOf}` : undefined],
];
let oldest = today;
for (const [label, text] of dates) {
  const iso = text?.includes('-') ? text : parseAsOfDate(text);
  if (!iso) {
    line(`${label}: nessuna data`);
    continue;
  }
  if (iso < oldest) oldest = iso;
  const age = daysBetween(iso, today);
  line(`${label.padEnd(32)} ${iso}  (${age} giorni)${age > STALE_DAYS ? '  ← SUPERATO' : ''}`);
}

const all = sources.CHARACTER_SOURCES;
const overdue = all
  .filter((s) => s.until && s.until < today)
  .sort((a, b) => a.until.localeCompare(b.until));
const settled = overdue.filter((s) => s.afterUntil && s.afterUntil !== 'expired');
const unsure = overdue.filter((s) => !settled.includes(s));
const row = (s, extra) =>
  line(`${s.until}  ${s.name.padEnd(26)} ${extra}  | ${s.next ?? ''}`.slice(0, 160));

section('Scaduti, stato incerto — l\'app mostra «verifica nel gioco» (cerca queste scadenze)');
if (!unsure.length) line('nessuno');
for (const s of unsure) row(s, `${s.status} → expired`);

section('Scaduti, l\'app è passata a uno stato certo (cambialo nei dati dopo la conferma)');
if (!settled.length) line('nessuno');
for (const s of settled) row(s, `${s.status} → ${s.afterUntil}`);

section(`Finestre che si chiudono entro ${SOON_DAYS} giorni`);
const soon = all
  .filter((s) => s.until && s.until >= today && daysBetween(today, s.until) <= SOON_DAYS)
  .sort((a, b) => a.until.localeCompare(b.until));
if (!soon.length) line('nessuna');
for (const s of soon) row(s, s.status);

section('Fonti senza dati (`unknown`) — verifica con il pulsante «Find» o nei nuovi post');
const unknown = all.filter((s) => s.status === 'unknown');
line(unknown.map((s) => s.name).join(', ') || 'nessuna');

section('Calendario nella base di conoscenza — righe passate (conferma o sposta nello storico)');
// Only the table of what is ahead; past rows live under "### Passati".
const calendar = kb.split('\n## Calendario')[1]?.split(/\n##+ /)[0] ?? '';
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
if (!pastRows) line('nessuna');

section('Da cercare (solo snippet — le pagine del gioco non sono raggiungibili dalla sessione)');
const from = new Date(`${oldest}T12:00:00`);
const posts = [];
for (let d = new Date(from); localDate(d) <= today; d.setDate(d.getDate() + 1)) {
  posts.push(`blog-update-${d.getMonth() + 1}-${d.getDate()}-${String(d.getFullYear()).slice(2)}`);
}
line(`marvelstrikeforce.com/en/updates/<post>: ${posts.join(', ')}`);
line('node scripts/read-posts.mjs index <categoria> — elenco dei post (ambiente «MSF-Manager»)');
line('regole della stagione di Guerra, nuovi personaggi/team, fine degli eventi della lista sopra, Crucible, raid');

section('Numeri');
const byStatus = {};
for (const s of all) byStatus[s.status] = (byStatus[s.status] ?? 0) + 1;
line(`fonti: ${all.length} (${Object.entries(byStatus).map(([k, v]) => `${k} ${v}`).join(', ')})`);
line(`team della meta: ${meta.KNOWN_META.length}, difese di Guerra con counter: ${war.WAR_DEFENSES.length}, personaggi chiave: ${keys.KEY_CHARACTERS.length}, guide dei team: ${guides.TEAM_GUIDES.length}`);
const guided = new Set(guides.TEAM_GUIDES.map((g) => g.team));
const noGuide = meta.KNOWN_META.filter((t) => !guided.has(t.name)).map((t) => t.name);
line(`team della meta senza guida: ${noGuide.join(', ') || 'nessuno'}`);
const oldGuides = guides.TEAM_GUIDES.filter((g) => daysBetween(g.checked, today) > 30).map((g) => g.team);
line(`guide verificate più di 30 giorni fa: ${oldGuides.join(', ') || 'nessuna'}`);
console.log(
  '\nPoi: cerca, correggi i dati (character-sources, known-meta, war-meta, key-characters),\n' +
    'aggiorna le date «aggiornato al», aggiungi i fatti alla base di conoscenza, prettier + test + build.',
);
