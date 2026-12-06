import { t, translated } from '../../core/i18n/i18n';
import { AbilityKey, TeamTab } from '../../core/models';
import { SquadOption, SquadOrigin } from '../../core/state/squads';
import { SynergyLink } from '../../core/state/synergy';

export const MODE_LABELS: Record<TeamTab, string> = translated({
  arena: 'Arena',
  war: 'Guerra',
  raids: 'Raid',
  blitz: 'Blitz',
  tower: 'Torre',
  crucible: 'Crucible',
  roster: 'Roster',
});

export const ORIGIN_LABELS: Record<SquadOrigin, string> = translated({
  meta: 'dalla meta',
  community: 'popolare',
  saved: 'salvata da te',
  team: 'team del gioco',
  synergy: 'da sinergia',
});

export const ORDER_LABELS: Record<SquadOption['order'], string> = translated({
  community: 'Ordine come la maggior parte dei giocatori',
  saved: 'Il tuo ordine dal gioco',
  meta: 'Ordine dalla guida',
  synergy: 'Ordine libero',
});

const ABILITY_LABELS: Record<AbilityKey, string> = translated({
  passive: 'passiva',
  ultimate: 'ultimate',
  special: 'special',
  basic: 'basic',
});

/** "Riot → Toxin: potenzia Symbiote (passiva)" */
export function linkText(link: SynergyLink, nameOf: (id: string) => string): string {
  const from = nameOf(link.from);
  const to = nameOf(link.to);
  const ability = link.ability ? ` (${t(ABILITY_LABELS[link.ability])})` : '';
  switch (link.kind) {
    case 'trait':
      return t('{from} → {to}: potenzia {via}', { from, to, via: link.via ?? '' }) + ability;
    case 'name':
      return t('{from} → {to}: citato esplicitamente', { from, to }) + ability;
    case 'shared':
      return t('{from} + {to}: tratto comune {via}', { from, to, via: link.via ?? '' });
  }
}

/** Known team name, else what the squad is. */
export function squadTitle(option: SquadOption): string {
  if (option.name) return option.name;
  if (option.origins.includes('community')) return t('Squadra popolare tra i giocatori');
  if (option.origins.includes('saved')) return t('La tua squadra');
  return t('Squadra da sinergia');
}
