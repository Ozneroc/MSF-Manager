import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import {
  EMPTY,
  Observable,
  catchError,
  forkJoin,
  from,
  map,
  mergeMap,
  of,
  switchMap,
  tap,
  throwError,
  toArray,
} from 'rxjs';
import { ApiCache } from '../../cache/api-cache.service';
import { MSF_CONFIG } from '../../config/msf-config';
import {
  ApiResponse,
  ChapterInfo,
  CharacterInfo,
  CharacterInstance,
  CharacterKit,
  CharacterPotential,
  EpisodicInfo,
  EventChallenge,
  EventInfo,
  INVENTORY_TYPES,
  InventoryItem,
  ItemCharacterInfo,
  InventoryType,
  IndexedCosts,
  ItemObject,
  ItemQuantity,
  OrbDrop,
  LevelXp,
  PlayerCard,
  PotentialTarget,
  RaidInfo,
  ShardDrops,
  SquadsInfo,
  TeamOrder,
  TeamTab,
  UpgradeData,
  itemId,
} from '../../models';
import { MsfDataSource } from '../msf-data-source';
import {
  EpisodicRef,
  allRewards,
  linkedEpisodics,
  nodeDrops,
  orbCandidates,
  orbDrops,
} from './shard-drops';

type QueryParams = Record<string, string>;

/** The spec documents one TeamOrder per tab here; accept arrays too. */
type AllTeamOrders = Partial<Record<TeamTab, TeamOrder | TeamOrder[]>>;

/** Keeps each page well under the API's 472 kB response limit. */
const PAGE_SIZE = 100;
/** Ability descriptions are long, so kit pages are smaller. */
const KIT_PAGE_SIZE = 40;
/** Events carry all their reward tiers. */
const EVENT_PAGE_SIZE = 25;
/** Raids and Dark Dimensions carry every node. */
const RAID_PAGE_SIZE = 5;
/** Game data crawled for shard drops: requests at once, and orbs looked into at most. */
const CRAWL_CONCURRENCY = 3;
const MAX_ORBS = 40;

/** Real MSF API. Auth headers are added by `msfApiInterceptor`, caching by `ApiCache`. */
@Injectable({ providedIn: 'root' })
export class ApiMsfDataSource extends MsfDataSource {
  private readonly http = inject(HttpClient);
  private readonly cache = inject(ApiCache);
  private readonly baseUrl = inject(MSF_CONFIG).apiBaseUrl;

  getPlayerCard(): Observable<PlayerCard> {
    return this.envelope<PlayerCard>('/player/v1/card').pipe(
      tap((res) => this.cache.noteMeta(res.meta)),
      map(({ data, meta }) => ({
        ...data,
        icon: resolveImg(data.icon, meta?.baseImgUrl),
        frame: resolveImg(data.frame, meta?.baseImgUrl),
      })),
    );
  }

  getRoster(): Observable<CharacterInstance[]> {
    return this.cache.playerData('roster', (since) =>
      this.envelope<CharacterInstance[]>('/player/v1/roster', withSince({}, since)),
    );
  }

  getCharacters(): Observable<CharacterInfo[]> {
    // Trimmed to what the UI uses, and paged: all ~400 characters in one response exceed
    // the 472 kB limit (472 RESPONSE_TOO_LARGE).
    return this.cache.gameData('characters', 'chars', () =>
      this.pagedEnvelope<CharacterInfo>('/game/v1/characters', {
        status: 'playable',
        itemFormat: 'id',
        costumes: 'none',
        abilityKits: 'none',
        gearTiers: 'none',
        pieceInfo: 'none',
        starItems: 'full',
      }).pipe(
        map(({ data, meta }) => ({
          meta,
          data: data.map((c) => ({ ...c, portrait: resolveImg(c.portrait, meta?.baseImgUrl) })),
        })),
      ),
    );
  }

  getAbilityKits(): Observable<CharacterKit[]> {
    // Only the top level of each ability, plus how players build each character (ISO-8 class
    // and T4 adoption); the cache keeps just the texts, names, traits and adoption.
    return this.cache.gameData(
      'kits:v2',
      'chars',
      () =>
        this.pagedEnvelope<CharacterInfo>(
          '/game/v1/characters',
          {
            status: 'playable',
            itemFormat: 'id',
            costumes: 'none',
            abilityKits: 'max',
            gearTiers: 'none',
            pieceInfo: 'none',
            starItems: 'none',
            charAdoption: 'full',
          },
          KIT_PAGE_SIZE,
        ).pipe(map(({ data, meta }) => ({ meta, data: data.map(toKit) }))),
      (data) => Array.isArray(data) && data.some((k) => Object.keys(k.texts).length > 0),
    );
  }

  getSquads(): Observable<SquadsInfo> {
    return this.cache.playerData('squads', (since) =>
      this.envelope<SquadsInfo>('/player/v1/squads', withSince({}, since)),
    );
  }

  getEvents(): Observable<EventInfo[]> {
    // Tier rewards (objRewards) let the app spot events that award shards of the player's
    // characters; items as ids keep the response small.
    return this.data<EventInfo[]>('/player/v1/events', {
      itemFormat: 'id',
      pieceInfo: 'none',
      objRewards: 'full',
    });
  }

  getGameEvents(): Observable<EventInfo[]> {
    // Everyone's events (scheduled, running and past), not only those the player qualifies
    // for; item ids keep the reward tiers small.
    return this.cache.gameData(
      'gameEvents:v1',
      'events',
      () =>
        this.pagedEnvelope<EventInfo>(
          '/game/v1/events',
          { itemFormat: 'id', pieceInfo: 'none' },
          EVENT_PAGE_SIZE,
        ),
      (data) => Array.isArray(data),
    );
  }

  getShardDrops(): Observable<ShardDrops> {
    // Campaign nodes for everyone, plus the event campaigns running/scheduled events link to,
    // plus orbs met in those rewards. Large on first read, then cached until nodes change.
    return this.cache.gameData(
      'shardDrops:v1',
      'nodes',
      () =>
        forkJoin({
          characters: this.getCharacters(),
          events: this.getGameEvents().pipe(catchError(() => of([] as EventInfo[]))),
          campaigns: this.pagedEnvelope<EpisodicInfo>('/game/v1/episodics/campaign', {
            itemFormat: 'id',
          }),
        }).pipe(
          switchMap(({ characters, events, campaigns }) => {
            const shardIds = new Set(
              characters.flatMap((c) => {
                const id = itemId(c.starItems?.[0]);
                return id ? [id] : [];
              }),
            );
            const refs: EpisodicRef[] = [
              ...campaigns.data.map((c) => ({ type: 'campaign' as const, id: c.id })),
              ...linkedEpisodics(events),
            ];
            return from(refs).pipe(
              mergeMap(
                (ref) =>
                  this.episodicNodes(ref, {
                    itemFormat: 'id',
                    nodeInfo: 'part',
                    nodeRewards: 'full',
                    pieceInfo: 'none',
                  }).pipe(
                    map((info) => ({ ref, info })),
                    catchError(() => EMPTY),
                  ),
                CRAWL_CONCURRENCY,
              ),
              toArray(),
              switchMap((read) => {
                const nodes = read.flatMap(({ ref, info }) => nodeDrops(info, ref.type, shardIds));
                const orbs = orbCandidates(
                  allRewards(
                    read.map((r) => r.info),
                    events,
                  ),
                ).slice(0, MAX_ORBS);
                return from(orbs).pipe(
                  mergeMap(
                    (id) =>
                      this.orbContents(id, shardIds).pipe(catchError(() => of([] as OrbDrop[]))),
                    CRAWL_CONCURRENCY,
                  ),
                  toArray(),
                  map((found) => ({ meta: campaigns.meta, data: { nodes, orbs: found.flat() } })),
                );
              }),
            );
          }),
        ),
      (data) => data.nodes.length + data.orbs.length > 0,
    );
  }

  getInventory(): Observable<ItemQuantity[]> {
    return this.cache.playerData('inventory', (since) =>
      this.envelope<ItemQuantity[]>('/player/v1/inventory', withSince({ itemFormat: 'id' }, since)),
    );
  }

  getInventoryDetails(): Observable<InventoryItem[]> {
    const path = '/player/v1/inventory';
    // Ids per type are small; the names and icons come once, from the unfiltered list.
    const typed = INVENTORY_TYPES.map((type) =>
      this.pagedEnvelope<ItemQuantity>(path, { itemFormat: 'id', itemType: type }).pipe(
        map((res) => ({ type, ids: res.data.map((q) => itemId(q.item)) })),
      ),
    );
    return forkJoin({
      all: this.pagedEnvelope<ItemQuantity>(path, { itemFormat: 'object', pieceInfo: 'none' }),
      typed: forkJoin(typed),
    }).pipe(
      tap(({ all }) => this.cache.noteMeta(all.meta)),
      map(({ all, typed }) => {
        const typeOf = new Map<string, InventoryType>();
        for (const { type, ids } of typed) for (const id of ids) if (id) typeOf.set(id, type);
        return all.data.flatMap((q): InventoryItem[] => {
          const item = typeof q.item === 'string' ? { id: q.item } : q.item;
          if (!item?.id) return [];
          return [
            {
              ...item,
              icon: resolveImg(item.icon, all.meta?.baseImgUrl),
              quantity: q.quantity ?? 0,
              type: typeOf.get(item.id) ?? 'OTHER',
            },
          ];
        });
      }),
    );
  }

  getItemCharacters(itemId: string): Observable<ItemCharacterInfo[]> {
    return this.cache.gameData(`itemChars:v1:${itemId}`, 'chars', () =>
      this.pagedEnvelope<ItemCharacterInfo>(
        `/game/v1/items/${encodeURIComponent(itemId)}/characters`,
        { charInfo: 'full' },
      ),
    );
  }

  getUpgradeData(): Observable<UpgradeData> {
    // Only the fields the calculator uses, one request each (the whole object is large).
    // Item objects (names, icons) are kept so costs can be labelled; sub-pieces are not needed.
    const params = {
      pieceInfo: 'full',
      pieceDirectCost: 'none',
      pieceFlatCost: 'none',
      subPieceInfo: 'none',
    };
    const field = <K extends keyof UpgradeData>(id: K) =>
      this.envelope<UpgradeData[K]>(`/game/v1/upgradeData/${id}`, params);

    return this.cache.gameData('upgradeData', 'chars', () =>
      forkJoin({
        shards: field('yellowStarTotalShards'),
        stars: field('yellowStarTotalCosts'),
        abilities: field('abilityUpgradeCosts'),
      }).pipe(
        map(({ shards, stars, abilities }): ApiResponse<UpgradeData> => {
          const base = shards.meta?.baseImgUrl;
          return {
            meta: shards.meta,
            data: {
              yellowStarTotalShards: shards.data,
              yellowStarTotalCosts: resolveCostIcons(stars.data, base),
              abilityUpgradeCosts: abilities.data
                ? Object.fromEntries(
                    Object.entries(abilities.data).map(([k, v]) => [k, resolveCostIcons(v, base)]),
                  )
                : undefined,
            },
          };
        }),
      ),
    );
  }

  getDarkDimensions(): Observable<RaidInfo[]> {
    // Nodes only with names and requirements: rewards and maps would exceed the size limit.
    return this.cache.gameData(
      'dds:v1',
      'nodes',
      () =>
        this.pagedEnvelope<RaidInfo>(
          '/game/v1/dds',
          { nodeInfo: 'part', nodeReqs: 'full', raidInfo: 'full' },
          RAID_PAGE_SIZE,
        ),
      (data) => Array.isArray(data) && data.length > 0,
    );
  }

  getSurvivalTowers(): Observable<RaidInfo[]> {
    return this.nodeMaps('towers:v1', '/game/v1/survivalTowers');
  }

  getPickYourPoisons(): Observable<RaidInfo[]> {
    return this.nodeMaps('pyps:v1', '/game/v1/pickYourPoisons');
  }

  /** Maps of nodes with names and requirements only (rewards would exceed the size limit). */
  private nodeMaps(key: string, path: string): Observable<RaidInfo[]> {
    return this.cache.gameData(
      key,
      'nodes',
      () =>
        this.pagedEnvelope<RaidInfo>(
          path,
          { nodeInfo: 'part', nodeReqs: 'full', raidInfo: 'full' },
          RAID_PAGE_SIZE,
        ),
      (data) => Array.isArray(data) && data.length > 0,
    );
  }

  getRaids(): Observable<RaidInfo[]> {
    return this.cache.gameData(
      'raids:v1',
      'nodes',
      () =>
        this.pagedEnvelope<RaidInfo>(
          '/game/v1/raids',
          { nodeInfo: 'none', raidInfo: 'full', raidDiffs: 'full' },
          RAID_PAGE_SIZE,
        ),
      (data) => Array.isArray(data) && data.length > 0,
    );
  }

  getLevelXp(): Observable<LevelXp> {
    const field = <T>(id: string) =>
      this.envelope<T>(`/game/v1/upgradeData/${id}`, {
        // Keeps the modules' names; gear recipes do not apply.
        pieceInfo: 'full',
        pieceDirectCost: 'none',
        pieceFlatCost: 'none',
        subPieceInfo: 'none',
      });
    return this.cache.gameData('levelXp:v2', 'chars', () =>
      forkJoin({
        totals: field<LevelXp['totals']>('characterLevelTotalXp'),
        costs: field<LevelXp['costs']>('characterXpCosts'),
      }).pipe(
        map(({ totals, costs }) => ({
          meta: totals.meta,
          data: { totals: totals.data, costs: costs.data },
        })),
      ),
    );
  }

  getLevelCaps(): Observable<CharacterInstance[]> {
    return this.cache.gameData(
      'levelCaps:v1',
      'chars',
      () => this.envelope<CharacterInstance[]>('/game/v1/characterInstanceCaps'),
      (data) => Array.isArray(data) && data.length > 0,
    );
  }

  getTeamOrder(tab: TeamTab): Observable<TeamOrder[]> {
    // No meta hash tracks this analysis, so it is cached by age only (empty results never).
    // The per-tab route has been seen returning 500 for every tab; on a server error try the
    // all-tabs route, and if that has nothing for this tab either, surface the original error.
    return this.cache
      .gameData(
        `teamOrder:v2:${tab}`,
        null,
        () => this.envelope<TeamOrder[]>(`/game/v1/analysis/teamOrder/${tab}`),
        (orders) => toTeamOrders(orders).length > 0,
      )
      .pipe(
        map(toTeamOrders),
        catchError((error: unknown) => {
          if (!(error instanceof HttpErrorResponse && error.status >= 500)) {
            return throwError(() => error);
          }
          return this.cache
            .gameData(
              'teamOrder:v2:all',
              null,
              () => this.envelope<AllTeamOrders>('/game/v1/analysis/teamOrder'),
              (all) => Object.values(all ?? {}).some((v) => toTeamOrders(v).length > 0),
            )
            .pipe(
              map((all) => toTeamOrders(all?.[tab])),
              switchMap((orders) => (orders.length ? of(orders) : throwError(() => error))),
              catchError(() => throwError(() => error)),
            );
        }),
      );
  }

  getPotential(characterId: string, target: PotentialTarget): Observable<CharacterPotential> {
    // Omitted params default to the max for the level: gear tier, then ability levels.
    const params: QueryParams = {
      yellow: String(target.yellow ?? 7),
      red: String(target.red),
      lang: 'none',
      statsFormat: 'csv',
      itemFormat: 'id',
      traitFormat: 'id',
      charInfo: 'none',
      abilityKits: 'none',
      gearTiers: 'none',
    };
    if (target.level) params['level'] = String(target.level);
    if (target.isoClass) params['iso8'] = `${target.isoClass},max`;
    const yellow = target.yellow && target.yellow !== 7 ? `:y${target.yellow}` : '';
    const key = `potential:v1:${characterId}:${target.level ?? 'cap'}:${target.red}:${target.isoClass ?? '-'}${yellow}`;

    return this.cache
      .gameData(
        key,
        'chars',
        () =>
          this.envelope<CharacterInstance | CharacterInstance[]>(
            `/game/v1/characterInstances/${encodeURIComponent(characterId)}`,
            params,
          ),
        (data) => (toInstance(data)?.power ?? 0) > 0,
      )
      .pipe(
        map((data) => {
          const instance = toInstance(data);
          return {
            power: instance?.power ?? 0,
            level: instance?.level,
            gearTier: instance?.gearTier,
            abilities: {
              basic: instance?.basic ?? 0,
              special: instance?.special ?? 0,
              ultimate: instance?.ultimate ?? 0,
              passive: instance?.passive ?? 0,
            },
          };
        }),
      );
  }

  getEventChallenges(): Observable<EventChallenge[]> {
    const params = { itemFormat: 'id', nodeInfo: 'part', nodeReqs: 'full', pieceInfo: 'none' };
    return this.getGameEvents().pipe(
      switchMap((events) =>
        from(events.flatMap((event) => linkedEpisodics([event]).map((ref) => ({ event, ref })))),
      ),
      mergeMap(
        ({ event, ref }) =>
          this.episodicNodes(ref, params).pipe(
            map((episodic): EventChallenge => ({ event, episodic })),
            catchError(() => EMPTY),
          ),
        CRAWL_CONCURRENCY,
      ),
      toArray(),
    );
  }

  /** One episodic with the node details `params` asks for; by chapter when too large (472). */
  private episodicNodes(
    ref: EpisodicRef,
    params: Record<string, string>,
  ): Observable<EpisodicInfo> {
    const path = `/game/v1/episodics/${ref.type}/${encodeURIComponent(ref.id)}`;
    return this.envelope<EpisodicInfo>(path, params).pipe(
      map((res) => res.data),
      catchError((error: unknown) => {
        if (!(error instanceof HttpErrorResponse) || error.status !== 472) {
          return throwError(() => error);
        }
        return this.envelope<EpisodicInfo>(path, { nodeInfo: 'none' }).pipe(
          switchMap(({ data: info }) =>
            from(Array.from({ length: info.numChapters ?? 0 }, (_, i) => i + 1)).pipe(
              mergeMap(
                (n) =>
                  this.envelope<ChapterInfo>(`${path}/${n}`, params).pipe(
                    map((res) => [String(n), res.data] as const),
                  ),
                CRAWL_CONCURRENCY,
              ),
              toArray(),
              map((chapters) => ({ ...info, chapters: Object.fromEntries(chapters) })),
            ),
          ),
        );
      }),
    );
  }

  /** Shards an orb can give, with the orb's name (NOT_FOUND when the id is not an orb). */
  private orbContents(orbId: string, shardIds: ReadonlySet<string>): Observable<OrbDrop[]> {
    const id = encodeURIComponent(orbId);
    return forkJoin({
      contents: this.envelope<ItemQuantity>(`/game/v1/orbRewards/${id}`, {
        itemFormat: 'id',
        pieceInfo: 'none',
      }),
      item: this.envelope<ItemObject>(`/game/v1/items/${id}`, { pieceInfo: 'none' }).pipe(
        catchError(() => of(undefined)),
      ),
    }).pipe(map(({ contents, item }) => orbDrops(orbId, item?.data.name, contents.data, shardIds)));
  }

  private data<T>(path: string, params?: QueryParams): Observable<T> {
    return this.envelope<T>(path, params).pipe(
      tap((res) => this.cache.noteMeta(res.meta)),
      map((res) => res.data),
    );
  }

  /** Fetches page 1, then the remaining pages (from `meta.perTotal`) in parallel. */
  private pagedEnvelope<T>(
    path: string,
    params: QueryParams,
    perPage = PAGE_SIZE,
  ): Observable<ApiResponse<T[]>> {
    const page = (n: number) =>
      this.envelope<T[]>(path, { ...params, page: String(n), perPage: String(perPage) });
    return page(1).pipe(
      switchMap((first) => {
        const pages = Math.ceil((first.meta?.perTotal ?? 0) / perPage);
        if (pages <= 1) return of(first);
        const rest = Array.from({ length: pages - 1 }, (_, i) => page(i + 2));
        return forkJoin(rest).pipe(
          map((more) => ({
            meta: first.meta,
            data: [first.data, ...more.map((r) => r.data)].flat(),
          })),
        );
      }),
    );
  }

  private envelope<T>(path: string, params?: QueryParams): Observable<ApiResponse<T>> {
    return this.http.get<ApiResponse<T>>(`${this.baseUrl}${path}`, { params });
  }
}

const ABILITY_KEYS = ['basic', 'special', 'ultimate', 'passive'] as const;

/** Description of each ability at its highest level, with name and traits in the same language. */
export function toKit(info: CharacterInfo): CharacterKit {
  const texts: CharacterKit['texts'] = {};
  for (const key of ABILITY_KEYS) {
    const levels = info.abilityKit?.[key]?.levels ?? {};
    const top = Object.keys(levels)
      .map(Number)
      .filter((n) => !Number.isNaN(n))
      .sort((a, b) => b - a)[0];
    const text = top !== undefined ? levels[String(top)]?.description : undefined;
    if (text) texts[key] = text;
  }
  return {
    id: info.id,
    name: info.name,
    traits: (info.traits ?? []).map((t) => (typeof t === 'string' ? { id: t, name: t } : t)),
    texts,
    isoAdoption: shares(info.iso8ClassAdoption),
    t4Adoption: shares(info.abilityAdoption, false),
  };
}

/**
 * Adoption as 0–1 shares. The spec only says "percentages", so values above 1 are read as
 * 0–100. ISO-8 classes are exclusive and are normalised to sum to 1; T4 abilities are not.
 */
export function shares<K extends string>(
  values: Partial<Record<K, number>> | undefined,
  normalise = true,
): Partial<Record<K, number>> | undefined {
  if (!values) return undefined;
  const entries = Object.entries(values).filter(
    (e): e is [string, number] => typeof e[1] === 'number' && e[1] >= 0,
  );
  if (!entries.length) return undefined;
  const scale = entries.some(([, v]) => v > 1) ? 100 : 1;
  const total = entries.reduce((sum, [, v]) => sum + v / scale, 0);
  const divisor = normalise && total > 0 ? total : 1;
  return Object.fromEntries(entries.map(([k, v]) => [k, v / scale / divisor])) as Partial<
    Record<K, number>
  >;
}

function withSince(params: QueryParams, since?: string): QueryParams {
  return since ? { ...params, since } : params;
}

/** Prefixes relative image paths with `meta.baseImgUrl`; absolute URLs pass through. */
export function resolveImg(path: string | undefined, base: string | undefined): string | undefined {
  if (!path || !base || /^https?:\/\//.test(path)) return path;
  return base.replace(/\/+$/, '') + '/' + path.replace(/^\/+/, '');
}

function resolveCostIcons(costs: IndexedCosts | undefined, base: string | undefined) {
  if (!costs) return costs;
  return Object.fromEntries(
    Object.entries(costs).map(([level, list]) => [
      level,
      list.map((cost) =>
        typeof cost.item === 'object'
          ? { ...cost, item: { ...cost.item, icon: resolveImg(cost.item.icon, base) } }
          : cost,
      ),
    ]),
  );
}

/** Accepts one TeamOrder or a list and drops entries without a squad. */
function toTeamOrders(value: TeamOrder | TeamOrder[] | null | undefined): TeamOrder[] {
  const list = Array.isArray(value) ? value : value ? [value] : [];
  return list.filter((o) => Array.isArray(o?.squad) && o.squad.length > 0);
}

/** The instance route returns an array only when a param is "all", which is never sent here. */
function toInstance(data: CharacterInstance | CharacterInstance[] | undefined) {
  return Array.isArray(data) ? data[0] : data;
}
