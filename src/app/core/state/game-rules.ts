import { AbilityKey, TeamTab } from '../models';
import { translated } from '../i18n/i18n';

/** Current caps per API params (basic/special/ultimate ≤ 8, passive ≤ 6). */
export const ABILITY_MAX: Record<AbilityKey, number> = {
  basic: 8,
  special: 8,
  ultimate: 8,
  passive: 6,
};

export const ABILITY_KEYS: AbilityKey[] = ['basic', 'special', 'ultimate', 'passive'];

export const ABILITY_LABELS: Record<AbilityKey, string> = translated({
  basic: 'Basic',
  special: 'Special',
  ultimate: 'Ultimate',
  passive: 'Passive',
});

export const MAX_YELLOW_STARS = 7;

/**
 * Share of the max power for the player's level from which a 7★ character counts as
 * optimally built: the last few percent (top gear tier, last ability levels) cost far more
 * than they give, so farming can stop there.
 */
export const OPTIMAL_POWER_SHARE = 0.95;

export const MODE_LABELS: Record<TeamTab, string> = translated({
  arena: 'Arena',
  war: 'Guerra',
  raids: 'Raid',
  blitz: 'Blitz',
  tower: 'Torre',
  crucible: 'Crucible',
  roster: 'Roster',
});
