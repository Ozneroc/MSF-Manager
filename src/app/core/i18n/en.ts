import EN_DATA from './en-data.json';
import EN_UI from './en-ui.json';

/**
 * English translations keyed by the Italian source text: `en-ui.json` for the interface,
 * `en-data.json` for the manual game data. `npm run i18n:check` lists missing keys.
 */
export const EN: Readonly<Record<string, string>> = { ...EN_DATA, ...EN_UI };
