import { ModeTier } from '../data/mode-requirements';
import { t } from '../i18n/i18n';
import { EventChallenge, RaidInfo, RaidNodeInfo, Requirements } from '../models';
import { DEFAULT_SQUAD_SIZE, describeRequirements } from './requirements';
import { isoLabel } from './tier-check';

const DDS_SOURCE = '/game/v1/dds';
const TOWERS_SOURCE = '/game/v1/survivalTowers';
const PYP_SOURCE = '/game/v1/pickYourPoisons';
const RAIDS_SOURCE = '/game/v1/raids';
const EPISODICS_SOURCE = '/game/v1/episodics';
/** Node names listed in a row before "+n". */
const MAX_NAMES = 3;

/** The requirements of a node at its hardest difficulty (the last one that has any). */
function nodeRequirements(node: RaidNodeInfo): Requirements | undefined {
  const r = node.requirements;
  if (!Array.isArray(r)) return r ?? undefined;
  return [...r].reverse().find((x): x is Requirements => !!x);
}

const hasFilters = (r: Requirements | undefined): r is Requirements =>
  !!r?.anyCharacterFilters?.length;

/** "Eroi · min. G17 · ISO viola L3". */
function text(req: Requirements): string {
  const iso = Math.max(0, ...(req.anyCharacterFilters ?? []).map((f) => f.iso8ClassLevel ?? 0));
  const base = describeRequirements({ ...req, description: undefined });
  return iso ? `${base} · ISO ${isoLabel(iso)}` : base;
}

function tier(id: string, mode: string, name: string, req: Requirements, source: string): ModeTier {
  return {
    id,
    mode,
    name,
    count: req.maxCharacters ?? DEFAULT_SQUAD_SIZE,
    min: {},
    filters: req.anyCharacterFilters,
    text: text(req),
    confidence: 'API',
    source,
  };
}

const DD_NOTE =
  'In una Dark Dimension ogni personaggio gioca un nodo solo: le squadre dei diversi nodi possono ripetere gli stessi personaggi, scegli tu dove usarli.';

/** Dark Dimension tiers from the game data (see `roomTiers`). */
export const ddTiers = (dds: RaidInfo[]) => roomTiers(dds, DDS_SOURCE, DD_NOTE);

/** Survival Tower floors with requirements (see `roomTiers`). */
export const towerTiers = (towers: RaidInfo[]) => roomTiers(towers, TOWERS_SOURCE);

/** Pick Your Poison rooms with requirements (see `roomTiers`). */
export const pypTiers = (maps: RaidInfo[]) => roomTiers(maps, PYP_SOURCE);

/**
 * Tiers from maps of nodes (Dark Dimensions, Survival Towers, Pick Your Poison): the nodes of
 * each map, grouped when they ask the same, one squad each; without node requirements, those
 * of the difficulties.
 */
function roomTiers(maps: RaidInfo[], source: string, note?: string): ModeTier[] {
  return maps.flatMap((dd) => {
    const mode = dd.name ?? dd.id;
    const groups = new Map<string, { req: Requirements; names: string[] }>();
    for (const [roomId, node] of Object.entries(dd.rooms ?? {})) {
      const req = nodeRequirements(node);
      if (!hasFilters(req)) continue;
      const key = JSON.stringify(req.anyCharacterFilters) + (req.maxCharacters ?? '');
      const g = groups.get(key) ?? { req, names: [] };
      groups.set(key, g);
      const name = node.name ?? roomId;
      g.names.push(node.isBoss ? t('{name} (boss)', { name }) : name);
    }
    if (!groups.size) {
      // No node-specific requirements: those of the difficulties, if any.
      return Object.entries(dd.difficulties ?? {}).flatMap(([n, d]) =>
        hasFilters(d.requirements)
          ? [tier(`${dd.id}:${n}`, mode, d.name ?? `D${n}`, d.requirements, source)]
          : [],
      );
    }
    return [...groups.values()].map((g, i) => {
      const more = g.names.length - MAX_NAMES;
      const names = g.names.slice(0, MAX_NAMES).join(', ');
      const name = more > 0 ? `${names} +${more}` : names;
      return {
        ...tier(`${dd.id}:${i}`, mode, name, g.req, source),
        note,
      };
    });
  });
}

// Shown through the `t` pipe; the English is in en-ui.json.
const CHAPTERS_NOTE = 'Nodi come difficoltà-missione; stessi requisiti raggruppati.';

/**
 * Missions of running and announced events (Trials, event campaigns): every node of every
 * chapter, grouped when they ask the same (see `roomTiers`). A node without requirements of
 * its own takes its chapter's, then the event's.
 */
export function episodicTiers(challenges: EventChallenge[]): ModeTier[] {
  return challenges.flatMap(({ event, episodic }) => {
    const chapters = Object.entries(episodic.chapters ?? {});
    const many = chapters.length > 1;
    const rooms: Record<string, RaidNodeInfo> = {};
    for (const [c, chapter] of chapters) {
      for (const [n, node] of Object.entries(chapter.tiers ?? {})) {
        const label = `${c}-${n}`;
        rooms[label] = {
          name: many ? label : (node.name ?? label),
          isBoss: node.isBoss,
          requirements: node.requirements ?? chapter.requirements ?? episodic.requirements,
        };
      }
    }
    const map: RaidInfo = {
      id: `${event.id}:${episodic.id}`,
      name: event.name ?? episodic.name,
      rooms,
    };
    return roomTiers([map], EPISODICS_SOURCE, many ? CHAPTERS_NOTE : undefined);
  });
}

/** Raid tiers from the game data: each difficulty with requirements, one squad. */
export function raidTiers(raids: RaidInfo[]): ModeTier[] {
  return raids.flatMap((raid) =>
    Object.entries(raid.difficulties ?? {})
      .sort(([a], [b]) => Number(a) - Number(b))
      .flatMap(([n, d]) =>
        hasFilters(d.requirements)
          ? [
              tier(
                `${raid.id}:${n}`,
                raid.name ?? raid.id,
                d.name ?? `D${n}`,
                d.requirements,
                RAIDS_SOURCE,
              ),
            ]
          : [],
      ),
  );
}

/**
 * The tiers to show: game data where the API gave it, the researched ones otherwise.
 * API Dark Dimensions replace the researched Dark Dimension tiers, API raids the raid ones.
 */
export function mergeModeTiers(
  manual: ModeTier[],
  dds: RaidInfo[],
  raids: RaidInfo[],
  towers: RaidInfo[] = [],
  pyps: RaidInfo[] = [],
  challenges: EventChallenge[] = [],
): ModeTier[] {
  const dd = ddTiers(dds);
  const raid = raidTiers(raids);
  const others = [...towerTiers(towers), ...pypTiers(pyps), ...episodicTiers(challenges)];
  const kept = manual.filter((x) => {
    if (dd.length && /dark dimension/i.test(x.mode)) return false;
    if (raid.length && /raid/i.test(x.mode)) return false;
    return true;
  });
  return [...dd, ...raid, ...others, ...kept];
}
