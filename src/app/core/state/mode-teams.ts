import { KnownTeam } from '../data/known-meta';
import { ModeTeams } from '../data/mode-teams';
import { RosterEntry } from '../models';
import { TeamMember, nameKey, resolveKnownTeams, resolveName, rosterByName } from './teams-calc';

export interface AdviceTeam {
  name: string;
  members: TeamMember[];
  owned: number;
}

export interface ResolvedModeTeams {
  advice: ModeTeams;
  teams: AdviceTeam[];
  /** Recommended characters: the entry when the game data has it. */
  characters: { name: string; entry?: RosterEntry }[];
}

const ROMAN: Record<string, number> = { V: 5, VI: 6, VII: 7, VIII: 8, IX: 9, X: 10 };

/** The Dark Dimension level a tier or mode name means: "DD8", "Dark Dimension VIII". */
export function ddLevel(text: string): number | undefined {
  const dd = /\bDD\s?(\d+)\b/i.exec(text);
  if (dd) return Number(dd[1]);
  const roman = /dark dimension\s+([IVX]+)\b/i.exec(text);
  return roman ? ROMAN[roman[1].toUpperCase()] : undefined;
}

/** Advice for a Requirements group: its mode name and the names of its tiers. */
export function adviceFor(
  all: ModeTeams[],
  mode: string,
  tierNames: string[],
  /** The group's tiers come from the raids API (their modes are raid names). */
  raid = false,
): ModeTeams[] {
  const levels = new Set(
    [mode, ...tierNames].map(ddLevel).filter((n): n is number => n !== undefined),
  );
  const isDd = /dark dimension/i.test(mode);
  return all.filter((a) => {
    switch (a.scope.kind) {
      case 'dd':
        return isDd && (!levels.size || a.scope.levels.some((l) => levels.has(l)));
      case 'raid':
        return !isDd && (raid || /raid/i.test(mode));
      case 'breaker':
        return /breaker/i.test(mode);
      case 'other':
        return false;
    }
  });
}

/**
 * Teams and characters of an advice resolved against the roster: a team in `known` uses its
 * line-up, any other the best five of the in-game trait with its name.
 */
export function resolveAdvice(
  advice: ModeTeams,
  known: KnownTeam[],
  roster: RosterEntry[],
): ResolvedModeTeams {
  const byKnown = new Map(known.map((t) => [nameKey(t.name), t]));
  const asTeams = advice.teams.map(
    (name): KnownTeam =>
      byKnown.get(nameKey(name)) ?? { name, modes: [], traits: [name], source: advice.source },
  );
  const resolved = new Map(resolveKnownTeams(asTeams, roster).map((r) => [r.team.name, r]));
  const teams = asTeams.map((team) => {
    const members = resolved.get(team.name)?.members ?? [];
    return { name: team.name, members, owned: members.filter((m) => m.owned).length };
  });
  const byName = rosterByName(roster);
  const characters = (advice.characters ?? []).map((name) => ({
    name,
    entry: resolveName(name, byName),
  }));
  return { advice, teams, characters };
}
