import { formatDate } from '@angular/common';
import { Pipe, PipeTransform } from '@angular/core';
import { lang } from './i18n';

/** Like `date`, in the active language (`it` or `en`). Impure so it follows language changes. */
@Pipe({ name: 'ldate', pure: false })
export class LDatePipe implements PipeTransform {
  transform(value: string | number | Date | null | undefined, format = 'mediumDate'): string {
    if (value === null || value === undefined || value === '') return '';
    return formatDate(value, format, lang());
  }
}
