import { KnownTeam, TeamTier } from '../data/known-meta';
import { t } from '../i18n/i18n';
import { RosterEntry, TeamTab } from '../models';
import { TIER_WEIGHTS } from './team-plans';
import { isTeamTrait } from './team-traits';
import { MetaTeam, resolveKnownTeams } from './teams-calc';

/** Modes whose team analysis feeds the ranking (the roster tab is not a game mode). */
export const LIVE_TABS: TeamTab[] = ['raids', 'war', 'crucible', 'arena', 'tower', 'blitz'];

/** Squads of a mode looked at, most saved first. */
const TOP = 15;
/** Popular squads outside the research that become teams of their own. */
const TOP_NEW = 5;
/** Members two squads must share to be the same team. */
const SAME_TEAM = 4;
/** Share of the strength that comes from what players use (the rest from the research tier). */
const LIVE_MIX = 0.5;
/** A team the research puts in a mode where players do not use it. */
const UNUSED = 0.3;

/** 1 for the three most saved squads of a mode, 0.75 to the tenth, then 0.5. */
export function rankScore(rank: number): number {
  return rank < 3 ? 1 : rank < 10 ? 0.75 : 0.5;
}

export function tierOf(strength: number): TeamTier {
  return strength >= 0.9 ? 'S' : strength >= 0.7 ? 'A' : 'B';
}

const common = (a: Set<string>, b: string[]) => b.filter((id) => a.has(id)).length;
const sameTeam = (a: Set<string>, b: string[]) =>
  common(a, b) >= Math.min(SAME_TEAM, a.size - 1, b.length - 1);

/** "X-Men" when at least three share a team trait, else "Doom e compagni". */
function nameOf(members: RosterEntry[]): string {
  const counts = new Map<string, number>();
  for (const e of members) {
    for (const tr of e.traits.filter(isTeamTrait)) {
      const name = tr.name ?? tr.id;
      counts.set(name, (counts.get(name) ?? 0) + 1);
    }
  }
  const [best] = [...counts.entries()].sort((a, b) => b[1] - a[1]);
  if (best && best[1] >= 3) return best[0];
  return t('{name} e compagni', { name: members[0]?.name ?? '?' });
}

/**
 * The meta the ranking uses: researched teams with a strength that mixes their tier with how
 * much players save them in each mode now (`/game/v1/analysis/teamOrder`), plus the most
 * saved squads the research does not know yet. Without analysis data the research stands.
 */
export function liveMeta(
  known: KnownTeam[],
  analysis: Partial<Record<TeamTab, MetaTeam[]>>,
  roster: RosterEntry[],
): KnownTeam[] {
  const tabs = LIVE_TABS.filter((tab) => analysis[tab]?.length);
  if (!tabs.length) return known;
  const top = new Map(tabs.map((tab) => [tab, analysis[tab]!.slice(0, TOP)]));
  const matched = new Map(tabs.map((tab) => [tab, new Set<number>()]));

  const resolved = new Map(
    resolveKnownTeams(known, roster).map((r) => [r.team, new Set(r.members.map((m) => m.id))]),
  );
  const teams = known.map((team): KnownTeam => {
    const ids = resolved.get(team);
    if (!ids) return team;
    const popular: { tab: TeamTab; rank: number }[] = [];
    for (const tab of tabs) {
      const rank = top.get(tab)!.findIndex((sq) => sameTeam(ids, sq.members));
      if (rank < 0) continue;
      matched.get(tab)!.add(rank);
      popular.push({ tab, rank });
    }
    // Judged only in the modes the analysis covers and the research or the players put it in.
    const judged = new Set([
      ...team.modes.filter((m) => tabs.includes(m)),
      ...popular.map((p) => p.tab),
    ]);
    if (!judged.size) return team;
    const live = Math.max(
      ...[...judged].map((tab) => {
        const hit = popular.find((p) => p.tab === tab);
        return hit ? rankScore(hit.rank) : UNUSED;
      }),
    );
    const strength = (1 - LIVE_MIX) * TIER_WEIGHTS[team.tier ?? 'A'] + LIVE_MIX * live;
    return {
      ...team,
      modes: [...new Set([...team.modes, ...popular.map((p) => p.tab)])],
      tier: tierOf(strength),
      strength,
      popular: popular.sort((a, b) => a.rank - b.rank),
    };
  });

  // The most saved squads no researched team matches: new teams, merged across modes.
  const byId = new Map(roster.map((e) => [e.id, e]));
  const fresh: {
    ids: Set<string>;
    members: RosterEntry[];
    popular: { tab: TeamTab; rank: number }[];
  }[] = [];
  for (const tab of tabs) {
    top
      .get(tab)!
      .slice(0, TOP_NEW)
      .forEach((sq, rank) => {
        if (matched.get(tab)!.has(rank)) return;
        const members = sq.members.flatMap((id) => (byId.has(id) ? [byId.get(id)!] : []));
        // Squads of characters the game data does not have are left out.
        if (members.length < sq.members.length) return;
        const same = fresh.find((f) => sameTeam(f.ids, sq.members));
        if (same) same.popular.push({ tab, rank });
        else fresh.push({ ids: new Set(sq.members), members, popular: [{ tab, rank }] });
      });
  }
  for (const f of fresh) {
    // Not checked by the research yet: it counts as a B there, so it reaches at most an A.
    const live = Math.max(...f.popular.map((p) => rankScore(p.rank)));
    const strength = (1 - LIVE_MIX) * TIER_WEIGHTS.B + LIVE_MIX * live;
    teams.push({
      name: nameOf(f.members),
      modes: f.popular.map((p) => p.tab),
      tier: tierOf(strength),
      members: f.members.map((e) => e.name),
      source: '/game/v1/analysis/teamOrder',
      strength,
      popular: f.popular.sort((a, b) => a.rank - b.rank),
      origin: 'api',
    });
  }
  return teams;
}
