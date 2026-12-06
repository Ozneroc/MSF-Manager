import { Pipe, PipeTransform } from '@angular/core';
import { locale } from '../../core/i18n/i18n';

const formatters = new Map<string, { compact: Intl.NumberFormat; full: Intl.NumberFormat }>();

function formattersFor(loc: string) {
  let f = formatters.get(loc);
  if (!f) {
    f = {
      compact: new Intl.NumberFormat(loc, { notation: 'compact', maximumFractionDigits: 2 }),
      full: new Intl.NumberFormat(loc),
    };
    formatters.set(loc, f);
  }
  return f;
}

/** Formats a number in the active language's locale. */
export function formatNumber(value: number, mode: 'compact' | 'full' = 'full'): string {
  return formattersFor(locale())[mode].format(value);
}

/** 8 727 400 → "8,73 Mln" / "8.73M"; pass `'full'` for grouped digits. Follows the language. */
@Pipe({ name: 'compactNumber', pure: false })
export class CompactNumberPipe implements PipeTransform {
  transform(value: number | null | undefined, mode: 'compact' | 'full' = 'compact'): string {
    if (value === null || value === undefined) return '–';
    return formatNumber(value, mode);
  }
}
