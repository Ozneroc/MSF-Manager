import { signal } from '@angular/core';

/** `auto` follows the system (light by day, dark by night); the others pin one. */
export type Theme = 'auto' | 'light' | 'dark';

const STORAGE_KEY = 'msf.theme';
const ORDER: readonly Theme[] = ['auto', 'light', 'dark'];

function stored(): Theme {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return value === 'light' || value === 'dark' ? value : 'auto';
  } catch {
    return 'auto';
  }
}

const current = signal<Theme>(stored());

/** The chosen theme (a signal). */
export const theme = current.asReadonly();

function apply(value: Theme): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  if (value === 'auto') root.removeAttribute('data-theme');
  else root.setAttribute('data-theme', value);
}

export function setTheme(value: Theme): void {
  current.set(value);
  apply(value);
  try {
    if (value === 'auto') localStorage.removeItem(STORAGE_KEY);
    else localStorage.setItem(STORAGE_KEY, value);
  } catch {
    // storage unavailable — the choice lasts for this visit
  }
}

/** auto → light → dark → auto. */
export function cycleTheme(): void {
  setTheme(ORDER[(ORDER.indexOf(current()) + 1) % ORDER.length]);
}

/** Applies the stored choice (index.html already does it before first paint). */
export function initTheme(): void {
  apply(current());
}
