import { ModeTier } from '../data/mode-requirements';
import { t } from '../i18n/i18n';
import { CharacterFilter, RosterEntry } from '../models';
import { filterFits, filterLimits } from './requirements';
import { MAX_TEAM_TRAIT } from './roster-teams';
import { traitKey } from './roster.mapper';
import { NamedTrait, teamTraits } from './team-traits';

/** One thing a character still lacks for a tier, e.g. gear 15 → 16. */
export interface Gap {
  kind: 'locked' | 'level' | 'gearTier' | 'yellow' | 'red' | 'diamonds' | 'iso';
  from: number;
  to: number;
}

export interface SquadSlot {
  entry: RosterEntry;
  /** Empty when the character already meets the tier. */
  gaps: Gap[];
}

export interface TierSquad {
  /** The team trait the squad is built on, when it is. */
  name?: string;
  /** A null slot is a place no character in the roster can fill. */
  slots: (SquadSlot | null)[];
}

export interface TierStatus {
  tier: ModeTier;
  /** Characters meeting every minimum, strongest first. */
  ready: RosterEntry[];
  /** The squads to field, `count` places in all. */
  squads: TierSquad[];
  /** Squad members still to bring up, with what they lack. */
  toFarm: SquadSlot[];
  /** Characters of the right traits in the roster (all, when the tier asks for none). */
  fitting: number;
  /** Totals over `toFarm`: gear tiers, levels, stars, characters needing ISO-8 work. */
  totals: {
    gearTier: number;
    level: number;
    yellow: number;
    red: number;
    iso: number;
    locked: number;
  };
}

/** Purple L3 → "viola L3": the cumulative ISO level as matrix and level. */
export function isoLabel(level: number): string {
  if (level <= 0) return t('nessuna');
  const matrices = [t('verde'), t('blu'), t('viola'), t('arancione')];
  const m = Math.min(matrices.length - 1, Math.floor((level - 1) / 5));
  return `${matrices[m]} L${level - m * 5}`;
}

function gapsOf(entry: RosterEntry, min: ModeTier['min']): Gap[] {
  if (!entry.unlocked) return [{ kind: 'locked', from: 0, to: 1 }];
  const have: Record<Exclude<Gap['kind'], 'locked'>, number> = {
    level: entry.level,
    gearTier: entry.gearTier,
    yellow: entry.yellowStars,
    red: entry.redStars,
    diamonds: entry.diamonds,
    iso: entry.iso.active ? entry.iso.level : 0,
  };
  return (Object.keys(have) as (keyof typeof have)[]).flatMap((kind) => {
    const need = min[kind];
    return need && have[kind] < need ? [{ kind, from: have[kind], to: need }] : [];
  });
}

/** Rough effort of closing the gaps: a gear tier ≈ 3 points, a star 4, a locked character 25. */
const WEIGHT: Record<Gap['kind'], number> = {
  locked: 25,
  level: 0.2,
  gearTier: 3,
  yellow: 4,
  red: 3,
  diamonds: 6,
  iso: 1,
};
/** The minimums of an API filter, in the tier's terms (a specific ISO-8 class is not checked). */
export const minOf = (f: CharacterFilter): ModeTier['min'] => ({
  level: f.level,
  gearTier: f.gearTier,
  yellow: f.activeYellow,
  red: f.activeRed,
  iso: f.iso8ClassLevel,
});

const effort = (gaps: Gap[]) => gaps.reduce((s, g) => s + WEIGHT[g.kind] * (g.to - g.from), 0);

const SQUAD_SIZE = 5;
/** A team trait needs this many available members to name a squad. */
const MIN_TEAM_CORE = 3;

/**
 * Who is ready for a tier and the squads to field: places filled with ready characters
 * first, then with the cheapest ones to bring up; members of one team trait stay together
 * when at least three of them are available, so squads keep their synergy.
 */
export function checkTier(tier: ModeTier, roster: RosterEntry[]): TierStatus {
  const traits = (tier.anyTraits ?? []).map(traitKey);
  const filters = tier.filters?.length ? tier.filters : undefined;
  const limited = filters ? filters.some(filterLimits) : traits.length > 0;
  const checked = roster.flatMap((entry) => {
    if (!filters) {
      const fits = !traits.length || traits.some((k) => entry.traitKeys.includes(k));
      return fits ? [{ entry, gaps: gapsOf(entry, tier.min) }] : [];
    }
    // The matching filter the character is closest to meeting.
    const options = filters.filter((f) => filterFits(entry, f)).map((f) => gapsOf(entry, minOf(f)));
    if (!options.length) return [];
    return [{ entry, gaps: options.reduce((a, b) => (effort(b) < effort(a) ? b : a)) }];
  });
  const fitting = checked.map((c) => c.entry);
  const ready = checked
    .filter((c) => !c.gaps.length)
    .map((c) => c.entry)
    .sort((a, b) => b.power - a.power);
  // Ready ones strongest first, then the rest cheapest first: the order places are filled in.
  const pool: SquadSlot[] = [
    ...checked.filter((c) => !c.gaps.length).sort((a, b) => b.entry.power - a.entry.power),
    ...checked
      .filter((c) => c.gaps.length)
      .sort((a, b) => effort(a.gaps) - effort(b.gaps) || b.entry.power - a.entry.power),
  ];
  const squads = buildSquads(pool, tier.count, limited ? [] : teamTraits(fitting, MAX_TEAM_TRAIT));
  const toFarm = squads.flatMap((s) => s.slots.filter((x): x is SquadSlot => !!x?.gaps.length));

  const totals = { gearTier: 0, level: 0, yellow: 0, red: 0, iso: 0, locked: 0 };
  for (const c of toFarm) {
    for (const g of c.gaps) {
      if (g.kind === 'iso' || g.kind === 'locked') totals[g.kind] += 1;
      else if (g.kind === 'diamonds') totals.red += g.to - g.from;
      else totals[g.kind] += g.to - g.from;
    }
  }
  return {
    tier,
    ready,
    squads,
    toFarm,
    fitting: fitting.filter((e) => e.unlocked).length,
    totals,
  };
}

function buildSquads(pool: SquadSlot[], count: number, groups: NamedTrait[]): TierSquad[] {
  const order = new Map(pool.map((c, i) => [c.entry.id, i]));
  const used = new Set<string>();
  const squads: TierSquad[] = [];
  for (let left = count; left > 0; left -= SQUAD_SIZE) {
    const size = Math.min(SQUAD_SIZE, left);
    const free = pool.filter((c) => !used.has(c.entry.id));
    // The team whose best available members are the most ready, then the strongest.
    let best: { name: string; members: SquadSlot[]; score: number } | undefined;
    for (const g of groups) {
      const members = g.members
        .filter((e) => order.has(e.id) && !used.has(e.id))
        .map((e) => pool[order.get(e.id)!])
        .sort((a, b) => order.get(a.entry.id)! - order.get(b.entry.id)!)
        .slice(0, size);
      if (members.length < Math.min(MIN_TEAM_CORE, size)) continue;
      const readyCount = members.filter((m) => !m.gaps.length).length;
      const score = readyCount * 1e9 + members.reduce((s, m) => s + m.entry.power, 0);
      if (!best || score > best.score) best = { name: g.name, members, score };
    }
    const members = best ? [...best.members] : [];
    for (const c of free) {
      if (members.length >= size) break;
      if (!members.includes(c)) members.push(c);
    }
    members.forEach((m) => used.add(m.entry.id));
    const slots: (SquadSlot | null)[] = [...members];
    while (slots.length < size) slots.push(null);
    squads.push({ name: best?.name, slots });
  }
  return squads;
}

/** "G15 → G16", "liv. 80 → 95", "ISO blu L2 → viola L3", "bloccato". */
export function gapLabel(g: Gap): string {
  switch (g.kind) {
    case 'locked':
      return t('da sbloccare');
    case 'level':
      return t('liv. {a} → {b}', { a: g.from, b: g.to });
    case 'gearTier':
      return `G${g.from} → G${g.to}`;
    case 'yellow':
      return `${g.from}★ → ${g.to}★`;
    case 'red':
      return t('{a} → {b} rosse', { a: g.from, b: g.to });
    case 'diamonds':
      return t('{a} → {b} diamanti', { a: g.from, b: g.to });
    case 'iso':
      return `ISO ${isoLabel(g.from)} → ${isoLabel(g.to)}`;
  }
}

/** "1 da sbloccare · +8 livelli di gear · ISO-8 su 3 personaggi": all a tier still needs. */
export function farmSummary(s: TierStatus): string {
  const x = s.totals;
  const parts: string[] = [];
  if (x.locked) parts.push(t('{n} da sbloccare', { n: x.locked }));
  if (x.level) parts.push(t('+{n} livelli', { n: x.level }));
  if (x.gearTier) parts.push(t('+{n} livelli di gear', { n: x.gearTier }));
  if (x.yellow) parts.push(t('+{n} stelle gialle', { n: x.yellow }));
  if (x.red) parts.push(t('+{n} stelle rosse o diamanti', { n: x.red }));
  if (x.iso) parts.push(t('ISO-8 su {n} personaggi', { n: x.iso }));
  return parts.join(' · ');
}
