import { t } from '../../core/i18n/i18n';
import { RosterEntry } from '../../core/models';
import { NextStar } from '../../core/state/farming-calc';
import { ISO_CLASS_LABELS } from '../../core/state/roster.mapper';

type Cell = string | number | undefined;

/**
 * One CSV field. Text a spreadsheet would run as a formula gets a leading apostrophe; quotes
 * wrap whatever would break the row.
 */
function field(value: Cell, separator: string): string {
  if (value === undefined) return '';
  if (typeof value === 'number') return String(value);
  const text = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return text.includes(separator) || /["\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

/**
 * The given characters as CSV, in the given order, with headers in the active language. Build
 * columns stay empty for locked characters, shard columns when there is no star left to earn.
 * `separator`: Excel expects ";" where the comma is the decimal mark (Italian).
 */
export function rosterCsv(
  entries: readonly RosterEntry[],
  next: ReadonlyMap<string, NextStar>,
  separator: string,
): string {
  const header = [
    'ID',
    t('Personaggio'),
    t('Sbloccato'),
    t('Preferito'),
    t('Potenza'),
    t('Livello'),
    t('Stelle gialle'),
    t('Stelle rosse'),
    t('Diamanti'),
    t('Gear tier'),
    t('Pezzi di gear equipaggiati'),
    t('Abilità base'),
    t('Abilità speciale'),
    t('Abilità ultimate'),
    t('Abilità passiva'),
    t('Classe ISO-8'),
    t('Livello ISO-8'),
    t('Matrice ISO-8'),
    t('Shard posseduti'),
    t('Shard per la prossima stella'),
    t('Tratti'),
  ];
  const yesNo = (value: boolean) => (value ? t('Sì') : t('No'));
  const rows = entries.map((e): Cell[] => {
    const built = (value: Cell) => (e.unlocked ? value : undefined);
    const star = next.get(e.id);
    return [
      e.id,
      e.name,
      yesNo(e.unlocked),
      yesNo(e.favorite),
      built(e.power),
      built(e.level),
      built(e.yellowStars),
      built(e.redStars),
      built(e.diamonds),
      built(e.gearTier),
      built(e.gearSlots.filter(Boolean).length),
      built(e.abilities.basic),
      built(e.abilities.special),
      built(e.abilities.ultimate),
      built(e.abilities.passive),
      e.iso.active && ISO_CLASS_LABELS[e.iso.active],
      e.iso.active && e.iso.level,
      e.iso.matrix,
      star?.owned,
      star?.needed,
      e.traits.map((trait) => trait.name ?? trait.id).join(', '),
    ];
  });
  return [header, ...rows]
    .map((row) => row.map((cell) => field(cell, separator)).join(separator))
    .join('\r\n');
}
