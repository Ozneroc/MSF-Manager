import { Observable } from 'rxjs';
import {
  EventChallenge,
  CharacterInfo,
  CharacterInstance,
  CharacterKit,
  CharacterPotential,
  EventInfo,
  InventoryItem,
  ItemCharacterInfo,
  ItemQuantity,
  LevelXp,
  PlayerCard,
  PotentialTarget,
  RaidInfo,
  ShardDrops,
  SquadsInfo,
  TeamOrder,
  TeamTab,
  UpgradeData,
} from '../models';

/**
 * Single seam between the app and the MSF API.
 *
 * Stores depend only on this abstraction; `SessionMsfDataSource` picks `ApiMsfDataSource`
 * (logged in) or `MockMsfDataSource` (demo). Method names map 1:1 to API routes.
 */
export abstract class MsfDataSource {
  /** GET /player/v1/card */
  abstract getPlayerCard(): Observable<PlayerCard>;

  /** GET /player/v1/roster */
  abstract getRoster(): Observable<CharacterInstance[]>;

  /** GET /game/v1/characters?status=playable */
  abstract getCharacters(): Observable<CharacterInfo[]>;

  /** GET /game/v1/characters?abilityKits=max — ability descriptions (for synergies). */
  abstract getAbilityKits(): Observable<CharacterKit[]>;

  /** GET /player/v1/squads — the player's saved squads per game mode. */
  abstract getSquads(): Observable<SquadsInfo>;

  /** GET /player/v1/events */
  abstract getEvents(): Observable<EventInfo[]>;

  /** GET /game/v1/events — scheduled and running events for everyone, not only the player's. */
  abstract getGameEvents(): Observable<EventInfo[]>;

  /**
   * Where shards drop: campaign nodes, nodes of event campaigns that events link to, and orbs
   * found in those rewards (`/game/v1/episodics/…`, `/game/v1/orbRewards/{id}`).
   */
  abstract getShardDrops(): Observable<ShardDrops>;

  /** GET /player/v1/inventory */
  abstract getInventory(): Observable<ItemQuantity[]>;

  /**
   * GET /player/v1/inventory with item names and icons, each item typed by the `itemType`
   * filters (items in none of them, such as currencies, are OTHER).
   */
  abstract getInventoryDetails(): Observable<InventoryItem[]>;

  /** GET /game/v1/items/{itemId}/characters — who equips an item, at which tiers and slots. */
  abstract getItemCharacters(itemId: string): Observable<ItemCharacterInfo[]>;

  /** GET /game/v1/upgradeData */
  abstract getUpgradeData(): Observable<UpgradeData>;

  /** GET /game/v1/upgradeData/characterLevelTotalXp and …/characterXpCosts */
  abstract getLevelXp(): Observable<LevelXp>;

  /** GET /game/v1/characterInstanceCaps — max gear tier and ability levels per character level. */
  abstract getLevelCaps(): Observable<CharacterInstance[]>;

  /** GET /game/v1/analysis/teamOrder/{tab} — most common saved squads across players. */
  abstract getTeamOrder(tab: TeamTab): Observable<TeamOrder[]>;

  /** GET /game/v1/dds?nodeInfo=part&nodeReqs=full&raidInfo=full — Dark Dimensions, per-node requirements. */
  abstract getDarkDimensions(): Observable<RaidInfo[]>;

  /** GET /game/v1/raids?raidInfo=full&raidDiffs=full — raids and the requirements of each difficulty. */
  abstract getRaids(): Observable<RaidInfo[]>;

  /** GET /game/v1/survivalTowers?nodeInfo=part&nodeReqs=full — floors and their requirements. */
  abstract getSurvivalTowers(): Observable<RaidInfo[]>;

  /** GET /game/v1/pickYourPoisons?nodeInfo=part&nodeReqs=full — rooms and their requirements. */
  abstract getPickYourPoisons(): Observable<RaidInfo[]>;

  /**
   * The missions of running and announced episodic events (Trials, event campaigns, flash and
   * unlock events) with their requirements: `/game/v1/events`, then
   * `/game/v1/episodics/{type}/{id}?nodeReqs=full` for each.
   */
  abstract getEventChallenges(): Observable<EventChallenge[]>;

  /** GET /game/v1/characterInstances/{id} — power at 7★ with max gear/abilities for the level. */
  abstract getPotential(
    characterId: string,
    target: PotentialTarget,
  ): Observable<CharacterPotential>;
}
