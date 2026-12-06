import {
  ApplicationConfig,
  LOCALE_ID,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { registerLocaleData } from '@angular/common';
import localeIt from '@angular/common/locales/it';
import { TitleStrategy, provideRouter, withComponentInputBinding } from '@angular/router';

import { routes } from './app.routes';
import { provideMsfData } from './core/data/provide-msf-data';
import { initLang } from './core/i18n/i18n';
import { initTheme } from './core/theme';
import { TranslatedTitleStrategy } from './core/i18n/title-strategy';

registerLocaleData(localeIt);

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideAppInitializer(initLang),
    provideAppInitializer(initTheme),
    provideRouter(routes, withComponentInputBinding()),
    { provide: TitleStrategy, useClass: TranslatedTitleStrategy },
    // Default for Angular pipes; texts and dates follow the chosen language via `t` / `ldate`.
    { provide: LOCALE_ID, useValue: 'it' },
    provideMsfData(),
  ],
};
