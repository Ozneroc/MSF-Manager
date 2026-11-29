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

/**
 * The squad in the guide's slot order (slots 1…n from `positions`, the rest after them), when
 * the squad has the characters the positions name; otherwise undefined.
 */
export function byPositions(
  members: RosterEntry[],
  positions: string[] | undefined,
): RosterEntry[] | undefined {
  if (!positions?.length) return undefined;
  const picked = positions.map((p) => {
    const options = p.split('|').map((o) => nameKey(o.trim()));
    return members.find((m) => options.includes(nameKey(m.name)));
  });
  const found = picked.filter((m): m is RosterEntry => !!m);
  // Partial positions (e.g. "corner + next to it") must all be there; full ones at least four.
  if (found.length < Math.min(positions.length, 4)) return undefined;
  return [...found, ...members.filter((m) => !found.includes(m))];
}
