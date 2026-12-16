import { KnownTeam } from '../data/known-meta';
import { ModeTeams } from '../data/mode-teams';
import { RosterEntry } from '../models';
import { TeamMember, nameKey, resolveKnownTeams, resolveName, rosterByName } from './teams-calc';

export interface AdviceTeam {
  name: string;
  members: TeamMember[];
  owned: number;
  /** The challenge demands this team (`ModeTeams.required`). */
  required?: boolean;
}

export interface ResolvedModeTeams {
  advice: ModeTeams;
  teams: AdviceTeam[];
  /** Recommended characters: the entry when the game data has it. */
  characters: { name: string; entry?: RosterEntry }[];
}

const ROMAN: Record<string, number> = { V: 5, VI: 6, VII: 7, VIII: 8, IX: 9, X: 10 };

/** How the Modes page groups modes: Dark Dimension, raids, and the trials (everything else). */
export type ModeFamily = 'dd' | 'raid' | 'trials';
export const MODE_FAMILIES: readonly ModeFamily[] = ['dd', 'raid', 'trials'];

/** "Old Man Logan Trials" and "OLD MAN LOGAN": the same challenge, "Trials" aside. */
export function sameChallenge(title: string, mode: string): boolean {
  const key = (s: string) => nameKey(s.replace(/\btrials?\b/gi, ''));
  const a = key(title);
  const b = key(mode);
  return !!a && !!b && (a === b || b.startsWith(a));
}

/**
 * The family of a mode from its name and its tiers' sources: Survival Towers, Pick Your
 * Poison, Breaker and the sagas are trials.
 */
export function modeFamily(mode: string, sources: readonly string[] = []): ModeFamily {
  if (sources.includes('/game/v1/dds') || /dark dimension/i.test(mode)) return 'dd';
  if (sources.includes('/game/v1/raids') || /\braid\b/i.test(mode)) return 'raid';
  return 'trials';
}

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
        return sameChallenge(a.title, mode);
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
  const required = new Set((advice.required ?? []).map(nameKey));
  const names = [
    ...(advice.required ?? []),
    ...advice.teams.filter((n) => !required.has(nameKey(n))),
  ];
  const asTeams = names.map(
    (name): KnownTeam =>
      byKnown.get(nameKey(name)) ?? { name, modes: [], traits: [name], source: advice.source },
  );
  const resolved = new Map(resolveKnownTeams(asTeams, roster).map((r) => [r.team.name, r]));
  const teams = asTeams.map((team, i) => {
    const members = resolved.get(team.name)?.members ?? [];
    return {
      name: team.name,
      members,
      owned: members.filter((m) => m.owned).length,
      ...(required.has(nameKey(names[i])) ? { required: true } : {}),
    };
  });
  const byName = rosterByName(roster);
  const characters = (advice.characters ?? []).map((name) => ({
    name,
    entry: resolveName(name, byName),
  }));
  return { advice, teams, characters };
}
