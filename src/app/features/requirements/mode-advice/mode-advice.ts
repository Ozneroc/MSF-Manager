import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ModeTeams } from '../../../core/data/mode-teams';
import { translated } from '../../../core/i18n/i18n';
import { TPipe } from '../../../core/i18n/t.pipe';
import { ResolvedModeTeams } from '../../../core/state/mode-teams';

/** Community-recommended teams and characters for a mode, checked against the roster. */
@Component({
  selector: 'app-mode-advice',
  imports: [TPipe, RouterLink],
  templateUrl: './mode-advice.html',
  styleUrl: './mode-advice.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ModeAdvice {
  readonly items = input.required<ResolvedModeTeams[]>();
  /** Show each item's title (off when the section heading already names it). */
  readonly titles = input(true);

  protected readonly confidenceLabels: Record<ModeTeams['confidence'], string> = translated({
    OFF: 'fonte ufficiale',
    '3P': 'fonte della community',
    STIMA: 'stima',
  });
}
