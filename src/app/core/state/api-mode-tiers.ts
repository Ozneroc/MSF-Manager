import { ModeTier } from '../data/mode-requirements';
import { t } from '../i18n/i18n';
import { RaidInfo, RaidNodeInfo, Requirements } from '../models';
import { DEFAULT_SQUAD_SIZE, describeRequirements } from './requirements';
import { isoLabel } from './tier-check';

const DDS_SOURCE = '/game/v1/dds';
const RAIDS_SOURCE = '/game/v1/raids';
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

/**
 * Dark Dimension tiers from the game data: the nodes of each Dark Dimension, grouped when
 * they ask the same, one squad each.
 */
export function ddTiers(dds: RaidInfo[]): ModeTier[] {
  return dds.flatMap((dd) => {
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
          ? [tier(`${dd.id}:${n}`, mode, d.name ?? `D${n}`, d.requirements, DDS_SOURCE)]
          : [],
      );
    }
    return [...groups.values()].map((g, i) => {
      const more = g.names.length - MAX_NAMES;
      const names = g.names.slice(0, MAX_NAMES).join(', ');
      const name = more > 0 ? `${names} +${more}` : names;
      return {
        ...tier(`${dd.id}:${i}`, mode, name, g.req, DDS_SOURCE),
        note: 'In una Dark Dimension ogni personaggio gioca un nodo solo: le squadre dei diversi nodi possono ripetere gli stessi personaggi, scegli tu dove usarli.',
      };
    });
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
export function mergeModeTiers(manual: ModeTier[], dds: RaidInfo[], raids: RaidInfo[]): ModeTier[] {
  const dd = ddTiers(dds);
  const raid = raidTiers(raids);
  const kept = manual.filter((x) => {
    if (dd.length && /dark dimension/i.test(x.mode)) return false;
    if (raid.length && /raid/i.test(x.mode)) return false;
    return true;
  });
  return [...dd, ...raid, ...kept];
}
