import { KnownTeam, TeamTier } from '../data/known-meta';
import { MODE_TIERS, ModeTier } from '../data/mode-requirements';
import { RosterEntry, SquadTabs, TeamTab } from '../models';
import { isTeamTrait } from './team-traits';
import { resolveKnownTeams } from './teams-calc';
import { checkTier } from './tier-check';

/** One teammate of a squad: owned or not, ready for the squad's purpose or still to bring up. */
export interface Mate {
  id: string;
  name: string;
  entry?: RosterEntry;
  owned: boolean;
  /** The character the page is about. */
  self: boolean;
  /** Something still to farm on it for this squad (mode tiers only). */
  todo?: boolean;
}

export interface CharacterSquad {
  kind: 'meta' | 'trait' | 'saved' | 'mode';
  name: string;
  /** Mode squads: where the same five play, e.g. Dark Dimension DD5, squad 1. */
  uses?: { mode: string; tier: string; index: number }[];
  tier?: TeamTier;
  modes?: TeamTab[];
  mates: Mate[];
}

const TEAM = 5;

const mate = (e: RosterEntry, selfId: string, todo?: boolean): Mate => ({
  id: e.id,
  name: e.name,
  entry: e,
  owned: e.unlocked,
  self: e.id === selfId,
  todo,
});

/**
 * The squads a character belongs in, with its teammates: researched meta teams listing it,
 * the best five of each of its team traits, the player's saved squads that hold it and the
 * squads the Requirements page builds for each mode.
 */
export function characterSquads(input: {
  entry: RosterEntry;
  roster: RosterEntry[];
  known: KnownTeam[];
  saved?: SquadTabs;
  /** Mode tiers to build squads for (default: the researched ones). */
  tiers?: ModeTier[];
}): CharacterSquad[] {
  const { entry, roster, known } = input;
  const out: CharacterSquad[] = [];
  const names = new Set<string>();

  // Meta teams that list the character.
  for (const { team, members } of resolveKnownTeams(known, roster)) {
    if (!members.some((m) => m.id === entry.id)) continue;
    names.add(team.name.toLowerCase());
    out.push({
      kind: 'meta',
      name: team.name,
      tier: team.tier ?? 'A',
      modes: team.modes,
      mates: members.map((m) => ({
        id: m.id,
        name: m.name,
        entry: m.entry,
        owned: m.owned,
        self: m.id === entry.id,
      })),
    });
  }

  // Its team traits: it plus the strongest four others that share the trait.
  for (const trait of entry.traits.filter(isTeamTrait)) {
    const name = trait.name ?? trait.id;
    if (names.has(name.toLowerCase())) continue;
    const others = roster
      .filter((e) => e.id !== entry.id && e.traits.some((t) => t.id === trait.id))
      .sort((a, b) => Number(b.unlocked) - Number(a.unlocked) || b.power - a.power);
    // Traits on many characters are categories (Hero, Avenger…), not teams.
    if (others.length < 2 || others.length > 19) continue;
    out.push({
      kind: 'trait',
      name,
      mates: [entry, ...others.slice(0, TEAM - 1)].map((e) => mate(e, entry.id)),
    });
  }

  // The player's own squads in the game.
  const byId = new Map(roster.map((e) => [e.id, e]));
  for (const [tab, squads] of Object.entries(input.saved ?? {}) as [TeamTab, string[][]][]) {
    for (const squad of squads) {
      if (!squad.includes(entry.id)) continue;
      out.push({
        kind: 'saved',
        name: tab,
        modes: [tab],
        mates: squad.flatMap((id) => {
          const e = byId.get(id);
          return e ? [mate(e, entry.id)] : [];
        }),
      });
    }
  }

  // Mode tiers: the first squad of each mode that uses it.
  const seen = new Set<string>();
  for (const tier of input.tiers ?? MODE_TIERS) {
    if (seen.has(tier.mode)) continue;
    const status = checkTier(tier, roster);
    const i = status.squads.findIndex((q) => q.slots.some((s) => s?.entry.id === entry.id));
    if (i < 0) continue;
    seen.add(tier.mode);
    const squad = status.squads[i];
    const use = { mode: tier.mode, tier: tier.name, index: i + 1 };
    const ids = squad.slots
      .map((s) => s?.entry.id ?? '')
      .sort()
      .join();
    // The same five in another mode: one card listing every use.
    const same = out.find(
      (x) =>
        x.kind === 'mode' &&
        x.mates
          .map((m) => m.id)
          .sort()
          .join() === ids,
    );
    if (same) {
      same.uses!.push(use);
      continue;
    }
    out.push({
      kind: 'mode',
      name: tier.mode,
      uses: [use],
      mates: squad.slots.flatMap((s) => (s ? [mate(s.entry, entry.id, s.gaps.length > 0)] : [])),
    });
  }
  return out;
}
