import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { RosterEntry } from '../../../core/models';
import { CompactNumberPipe } from '../../../shared/pipes/compact-number.pipe';
import { CharacterAvatar } from '../../../shared/ui/character-avatar';
import { GearBadge } from '../../../shared/ui/gear-badge';
import { StarRating } from '../../../shared/ui/star-rating';
import { Icon } from '../../../shared/ui/icon';
import { t } from '../../../core/i18n/i18n';
import { TPipe } from '../../../core/i18n/t.pipe';
import { NextStar } from '../../../core/state/farming-calc';
import { AdvisorStore } from '../../../core/state/advisor.store';
import { SourceLine } from '../../../shared/ui/source-line';

/** One roster row: fixed columns shared with the roster's header. */
@Component({
  selector: 'app-character-card',
  imports: [
    TPipe,
    RouterLink,
    CompactNumberPipe,
    CharacterAvatar,
    GearBadge,
    StarRating,
    Icon,
    SourceLine,
  ],
  templateUrl: './character-card.html',
  styleUrl: './character-card.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CharacterCard {
  private readonly advisor = inject(AdvisorStore);

  readonly entry = input.required<RosterEntry>();
  /** Shards owned / needed for the next star or the unlock (none at max stars). */
  readonly next = input<NextStar>();

  protected readonly shardTitle = computed(() => {
    const n = this.next();
    if (!n) return null;
    const params = { owned: n.owned, needed: n.needed, stars: n.stars };
    return this.entry().unlocked
      ? t('Hai {owned} shard su {needed} per salire a {stars}★', params)
      : t('Hai {owned} shard su {needed} per sbloccarlo ({stars}★)', params);
  });

  /** Where this character's shards come from today. */
  protected readonly source = computed(() => this.advisor.sourceOf(this.entry()));
}
