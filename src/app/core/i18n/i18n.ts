import { signal } from '@angular/core';

/** UI languages. Italian is the source language: its texts are the translation keys. */
export type Lang = 'it' | 'en';

export const LANGS: readonly Lang[] = ['it', 'en'];

const STORAGE_KEY = 'msf.lang';

const current = signal<Lang>('it');

/** English dictionary, loaded on first use (a separate chunk, so Italian users never fetch it). */
let EN: Record<string, string> = {};
let loading: Promise<void> | undefined;

function loadEnglish(): Promise<void> {
  return (loading ??= import('./en').then((m) => {
    EN = m.EN;
    englishTexts = undefined;
  }));
}

/** The active language (a signal: reading it inside `computed`/templates tracks it). */
export const lang = current.asReadonly();

/** BCP 47 locale for `Intl` and Angular pipes. */
export function locale(): string {
  return current() === 'en' ? 'en-US' : 'it-IT';
}

/** Keys looked up in English without a translation (dev aid: `window.__i18nMissing`). */
const missing = new Set<string>();
/** English texts: already translated (e.g. built with `t` and shown through the pipe). */
let englishTexts: Set<string> | undefined;

/**
 * Translates an Italian source text into the active language; `{name}` placeholders are filled
 * from `params`. Texts without a translation stay Italian.
 */
export function t(text: string, params?: Record<string, string | number>): string {
  let out = text;
  if (current() === 'en') {
    const en = EN[text];
    if (en !== undefined) out = en;
    else if (
      text.trim() &&
      !missing.has(text) &&
      !(englishTexts ??= new Set(Object.values(EN))).has(text)
    ) {
      missing.add(text);
      (globalThis as { __i18nMissing?: Set<string> }).__i18nMissing = missing;
    }
  }
  return params
    ? out.replace(/\{(\w+)\}/g, (m, k: string) => (k in params ? String(params[k]) : m))
    : out;
}

/** `one` for 1, `many` otherwise, both translated; `{n}` is filled with the count. */
export function tPlural(n: number, one: string, many: string): string {
  return t(n === 1 ? one : many, { n });
}

/** Switches the language; English waits for its dictionary so no Italian flashes in between. */
export async function setLang(value: Lang): Promise<void> {
  if (value === 'en') await loadEnglish();
  current.set(value);
  try {
    localStorage.setItem(STORAGE_KEY, value);
  } catch {
    // storage unavailable — the choice lasts for this visit
  }
  if (typeof document !== 'undefined') document.documentElement.lang = value;
}

/** Stored choice, else the browser language (Italian browsers → it, others → en). */
export function initLang(): Promise<void> {
  let stored: string | null = null;
  try {
    stored = localStorage.getItem(STORAGE_KEY);
  } catch {
    stored = null;
  }
  const browser = typeof navigator !== 'undefined' ? navigator.language.toLowerCase() : 'it';
  const value: Lang =
    stored === 'it' || stored === 'en' ? stored : browser.startsWith('it') ? 'it' : 'en';
  return setLang(value);
}

/**
 * A label map whose values read translated (`MODE_LABELS.war` → "Guerra" / "War"). Lookups
 * happen at read time, so `computed`s and templates follow language changes.
 */
export function translated<T extends Record<string, string>>(labels: T): T {
  return new Proxy(labels, {
    get: (target, key) => {
      const value = Reflect.get(target, key);
      return typeof value === 'string' ? t(value) : value;
    },
  });
}
