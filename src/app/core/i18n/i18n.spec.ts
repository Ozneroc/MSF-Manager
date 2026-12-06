import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { EN } from './en';
import { setLang, t, tPlural, translated } from './i18n';

const placeholders = (text: string) => [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();

describe('i18n', () => {
  afterEach(() => setLang('it'));
  beforeEach(() => setLang('en'));

  it('keeps Italian as the source and fills placeholders', async () => {
    await setLang('it');
    expect(t('Mancano {n} shard', { n: 5 })).toBe('Mancano 5 shard');
  });

  it('translates to English and leaves unknown texts as they are', () => {
    expect(t('Mancano {n} shard', { n: 5 })).toBe('5 shards missing');
    expect(t('testo senza traduzione')).toBe('testo senza traduzione');
  });

  it('picks the plural form and translates label maps at read time', async () => {
    const labels = translated({ war: 'Guerra' });
    expect(labels.war).toBe('War');
    await setLang('it');
    expect(labels.war).toBe('Guerra');
    await setLang('en');
    expect(tPlural(1, '{n} personaggio', '{n} personaggi')).toBe('1 character');
    expect(tPlural(3, '{n} personaggio', '{n} personaggi')).toBe('3 characters');
  });

  it('every English text has the same placeholders as its Italian key', () => {
    const broken = Object.entries(EN).filter(
      ([it, en]) => placeholders(it).join() !== placeholders(en).join(),
    );
    expect(broken).toEqual([]);
  });
});
