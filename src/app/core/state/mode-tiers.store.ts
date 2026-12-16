import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, catchError, forkJoin, of } from 'rxjs';
import { MODE_TIERS } from '../data/mode-requirements';
import { MsfDataSource } from '../data/msf-data-source';
import { lang } from '../i18n/i18n';
import { EventChallenge, LoadStatus, RaidInfo } from '../models';
import { mergeModeTiers } from './api-mode-tiers';

/**
 * Mode tiers for the Modes page: Dark Dimensions, raids, towers, Pick Your Poison and the
 * missions of running events (Trials) from the game data, the researched tiers (`MODE_TIERS`) for the rest and whenever the API gives nothing.
 */
@Injectable({ providedIn: 'root' })
export class ModeTiersStore {
  private readonly data = inject(MsfDataSource);
  private readonly _dds = signal<RaidInfo[]>([]);
  private readonly _raids = signal<RaidInfo[]>([]);
  private readonly _towers = signal<RaidInfo[]>([]);
  private readonly _pyps = signal<RaidInfo[]>([]);
  private readonly _challenges = signal<EventChallenge[]>([]);
  private readonly _status = signal<LoadStatus>('idle');

  readonly status = this._status.asReadonly();
  /** True when some tiers come from the API. */
  readonly fromApi = computed(() => this.tiers().some((x) => x.confidence === 'API'));

  readonly tiers = computed(() => {
    lang();
    return mergeModeTiers(
      MODE_TIERS,
      this._dds(),
      this._raids(),
      this._towers(),
      this._pyps(),
      this._challenges(),
    );
  });

  /** Loads once; a failed call leaves the researched tiers in place. */
  load(): void {
    if (this._status() !== 'idle') return;
    this._status.set('loading');
    const safe = <T>(o: Observable<T[]>) => o.pipe(catchError(() => of([] as T[])));
    forkJoin([
      safe(this.data.getDarkDimensions()),
      safe(this.data.getRaids()),
      safe(this.data.getSurvivalTowers()),
      safe(this.data.getPickYourPoisons()),
      safe(this.data.getEventChallenges()),
    ]).subscribe(([dds, raids, towers, pyps, challenges]) => {
      this._challenges.set(challenges);
      this._dds.set(dds);
      this._raids.set(raids);
      this._towers.set(towers);
      this._pyps.set(pyps);
      this._status.set('loaded');
    });
  }
}
