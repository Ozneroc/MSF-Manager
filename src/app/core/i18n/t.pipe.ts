import { Pipe, PipeTransform } from '@angular/core';
import { t } from './i18n';

/**
 * `{{ 'Bacheca' | t }}` or `{{ 'Mancano {n} shard' | t: { n: 5 } }}`. Impure so it re-runs when
 * the language changes (a cheap map lookup).
 */
@Pipe({ name: 't', pure: false })
export class TPipe implements PipeTransform {
  transform(value: string | null | undefined, params?: Record<string, string | number>): string {
    return value ? t(value, params) : '';
  }
}
