import { Requirements } from './event.model';

/**
 * Mirrors API schemas RaidInfo / NodeInfo / RaidDifficultyInfo (subset), as returned by
 * `/game/v1/dds` and `/game/v1/raids`.
 */
export interface RaidInfo {
  id: string;
  name?: string;
  subName?: string;
  /** Alliance teams (raids). */
  teams?: number;
  maxDifficulty?: number;
  /** Difficulty number (from 1) → difficulty. */
  difficulties?: Record<string, RaidDifficultyInfo>;
  /** roomId → node. */
  rooms?: Record<string, RaidNodeInfo>;
}

export interface RaidDifficultyInfo {
  name?: string;
  requirements?: Requirements;
}

export interface RaidNodeInfo {
  name?: string;
  subName?: string;
  isBoss?: boolean;
  /**
   * Node-specific requirements: one object, or one per difficulty (index 0 = normal,
   * 1…N = difficulties; null = none at that difficulty).
   */
  requirements?: Requirements | (Requirements | null)[];
}
