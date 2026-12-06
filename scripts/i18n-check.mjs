/**
 * i18n check — lists Italian source texts without an English translation.
 *
 * UI: literals passed to the `t` pipe (`'…' | t`) or to `t('…')` / `tPlural(n, '…', '…')` in
 * src/app. Data: every Italian-looking string in the manual data files (src/app/core/data).
 * Usage: `npm run i18n:check` (exit code 1 when something is missing); `--json` prints the
 * missing keys as a JSON object ready to fill in.
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const app = join(root, 'src/app');
const ui = JSON.parse(readFileSync(join(app, 'core/i18n/en-ui.json'), 'utf8'));
const data = JSON.parse(readFileSync(join(app, 'core/i18n/en-data.json'), 'utf8'));
const json = process.argv.includes('--json');

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.(ts|html)$/.test(name) && !name.endsWith('.spec.ts')) out.push(p);
  }
  return out;
}

const unescape = (s) => s.replace(/\\(.)/g, '$1');
const LIT = String.raw`'((?:[^'\\\n]|\\.)*)'`;
const DLIT = String.raw`"((?:[^"\\\n]|\\.)*)"`;
const patterns = [
  new RegExp(`${LIT}\\s*\\|\\s*t\\b`, 'g'),
  new RegExp(`${DLIT}\\s*\\|\\s*t\\b`, 'g'),
  new RegExp(String.raw`\bt\(\s*${DLIT}`, 'g'),
  new RegExp(String.raw`\bt\(\s*${LIT}`, 'g'),
  new RegExp(String.raw`\btPlural\(\s*[^,]+,\s*${LIT}\s*,\s*${LIT}`, 'g'),
];

const uiKeys = new Map();
for (const file of walk(app)) {
  if (file.includes('/core/data/') || file.includes('/core/i18n/')) continue;
  const src = readFileSync(file, 'utf8');
  const add = (k) => uiKeys.set(unescape(k), file.slice(root.length + 1));
  for (const re of patterns) {
    for (const m of src.matchAll(re)) for (const g of m.slice(1)) if (g) add(g);
  }
  // Label maps wrapped in `translated({…})` and `label: '…'` fields read through `t`.
  for (const block of src.matchAll(/translated\(\{([\s\S]*?)\}\)/g)) {
    for (const m of block[1].matchAll(new RegExp(`:\\s*${LIT}`, 'g'))) add(m[1]);
  }
  for (const m of src.matchAll(new RegExp(`\\blabel: ${LIT}`, 'g'))) add(m[1]);
}

// Data: string literals of the data modules that read as Italian prose.
const ITALIAN =
  /\b(il|lo|la|le|gli|di|del|della|dei|degli|e|è|per|con|non|che|da|dal|dalla|in|un|una|si|sono|al|alla|nel|nella|solo|anche|più|senza|tutti|quando|se|o)\b/i;
// Fields shown to the user whatever their wording (short labels like "Guerra — difesa", "3P").
const SHOWN = new Set(['modes', 'confidence', 'beats', 'weak', 'note']);
const dataKeys = new Map();
const dataDir = join(app, 'core/data');
for (const name of readdirSync(dataDir)) {
  if (!name.endsWith('.ts') || name.endsWith('.spec.ts')) continue;
  const file = join(dataDir, name);
  const sf = ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true);
  const visit = (node, shown = false) => {
    if (ts.isPropertyAssignment(node) && ts.isIdentifier(node.name) && SHOWN.has(node.name.text)) {
      shown = true;
    }
    if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
      const s = node.text;
      if (shown ? s.trim() : /\s/.test(s) && !/^https?:|^\//.test(s) && ITALIAN.test(s)) {
        dataKeys.set(s, `src/app/core/data/${name}`);
      }
    }
    ts.forEachChild(node, (child) => visit(child, shown));
  };
  visit(sf);
}

const missingUi = [...uiKeys].filter(([k]) => !(k in ui) && !(k in data));
const missingData = [...dataKeys].filter(([k]) => !(k in data) && !(k in ui));

if (json) {
  const obj = (list) => Object.fromEntries(list.map(([k]) => [k, '']));
  console.log(JSON.stringify({ ui: obj(missingUi), data: obj(missingData) }, null, 2));
} else {
  console.log(`UI: ${uiKeys.size} texts, ${missingUi.length} without English`);
  for (const [k, f] of missingUi) console.log(`  ${f}: ${k}`);
  console.log(`Data: ${dataKeys.size} texts, ${missingData.length} without English`);
  for (const [k, f] of missingData.slice(0, 40)) console.log(`  ${f}: ${k.slice(0, 100)}`);
  if (missingData.length > 40) console.log(`  … and ${missingData.length - 40} more`);
}
process.exitCode = missingUi.length || missingData.length ? 1 : 0;
