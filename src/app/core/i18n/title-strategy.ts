import { Injectable, effect, inject, untracked } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { RouterStateSnapshot, TitleStrategy } from '@angular/router';
import { lang, t } from './i18n';

/** Route titles are Italian source texts; shows them translated and follows language changes. */
@Injectable()
export class TranslatedTitleStrategy extends TitleStrategy {
  private readonly title = inject(Title);
  private source: string | undefined;

  constructor() {
    super();
    effect(() => {
      lang();
      untracked(() => this.apply());
    });
  }

  override updateTitle(snapshot: RouterStateSnapshot): void {
    this.source = this.buildTitle(snapshot);
    this.apply();
  }

  private apply(): void {
    // "Bacheca · MSF Assistant": each part is a separate text.
    if (this.source)
      this.title.setTitle(
        this.source
          .split(' · ')
          .map((part) => t(part))
          .join(' · '),
      );
  }
}
