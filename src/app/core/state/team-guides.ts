import { TEAM_GUIDES, TeamGuide } from '../data/team-guides';
import { RosterEntry } from '../models';
import { traitKey } from './roster.mapper';
import { nameKey } from './teams-calc';

const BY_NAME = new Map<string, TeamGuide>(
  TEAM_GUIDES.flatMap((g) => [g.team, ...(g.aliases ?? [])].map((n) => [traitKey(n), g] as const)),
);

/** The guide of a team by its name, a known alias or its trait ("SavageLand"). */
export function guideFor(name: string | undefined, guides?: TeamGuide[]): TeamGuide | undefined {
  if (!name) return undefined;
  if (guides) {
    return guides.find((g) =>
      [g.team, ...(g.aliases ?? [])].some((n) => traitKey(n) === traitKey(name)),
    );
  }
  return BY_NAME.get(traitKey(name));
}

/** A slot the guide leaves open ("*"): any of the remaining members goes there. */
export const ANY_SLOT = '*';

/**
 * The squad in the guide's slot order: named slots get their characters, open slots ("*") and
 * the slots of missing characters take the remaining members in order. Undefined when the squad
 * lacks the characters the positions name (partial positions: all of them; full: at least four).
 */
export function byPositions(
  members: RosterEntry[],
  positions: string[] | undefined,
): RosterEntry[] | undefined {
  if (!positions?.length) return undefined;
  const named = positions.filter((p) => p !== ANY_SLOT);
  const picked = positions.map((p) => {
    if (p === ANY_SLOT) return undefined;
    const options = p.split('|').map((o) => nameKey(o.trim()));
    return members.find((m) => options.includes(nameKey(m.name)));
  });
  const found = picked.filter((m): m is RosterEntry => !!m);
  if (found.length < Math.min(named.length, 4)) return undefined;
  const rest = members.filter((m) => !found.includes(m));
  const slots = picked.map((m) => m ?? rest.shift());
  return [...slots, ...rest].filter((m): m is RosterEntry => !!m);
}
