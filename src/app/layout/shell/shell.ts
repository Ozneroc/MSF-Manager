import { ChangeDetectionStrategy, Component, DOCUMENT, computed, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { FarmingStore } from '../../core/state/farming.store';
import { HistoryStore } from '../../core/state/history.store';
import { InventoryStore } from '../../core/state/inventory.store';
import { PlayerStore } from '../../core/state/player.store';
import { RosterStore } from '../../core/state/roster.store';
import { SquadsStore } from '../../core/state/squads.store';
import { TeamsStore } from '../../core/state/teams.store';
import { CompactNumberPipe } from '../../shared/pipes/compact-number.pipe';
import { Lang, lang, setLang, translated } from '../../core/i18n/i18n';
import { Theme, cycleTheme, theme } from '../../core/theme';
import { Icon, IconName } from '../../shared/ui/icon';
import { TPipe } from '../../core/i18n/t.pipe';
import { SearchButton } from '../search/search-button';

interface NavItem {
  path: string;
  label: string;
}

const THEME_LABELS = translated({
  auto: 'Tema: automatico (chiaro di giorno, scuro di sera)',
  light: 'Tema: chiaro',
  dark: 'Tema: scuro',
});

const THEME_ICONS: Record<Theme, IconName> = {
  auto: 'auto',
  light: 'sun',
  dark: 'moon',
};

@Component({
  selector: 'app-shell',
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    CompactNumberPipe,
    TPipe,
    Icon,
    SearchButton,
  ],
  templateUrl: './shell.html',
  styleUrl: './shell.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Shell {
  protected readonly auth = inject(AuthService);
  protected readonly player = inject(PlayerStore);
  protected readonly lang = lang;
  private readonly router = inject(Router);
  private readonly document = inject(DOCUMENT);
  private readonly roster = inject(RosterStore);
  private readonly farming = inject(FarmingStore);
  private readonly inventory = inject(InventoryStore);
  /** Created with the shell, so a roster snapshot is saved whatever page loads the roster. */
  private readonly history = inject(HistoryStore);
  private readonly teams = inject(TeamsStore);
  private readonly squads = inject(SquadsStore);

  protected readonly nav: NavItem[] = [
    { path: '/today', label: 'Oggi' },
    { path: '/roster', label: 'Roster' },
    { path: '/squads', label: 'Squadre' },
    { path: '/farming', label: 'Sviluppo' },
    { path: '/modes', label: 'Modalità' },
  ];

  protected readonly themeLabel = computed(() => THEME_LABELS[theme()]);
  protected readonly themeIcon = computed(() => THEME_ICONS[theme()]);
  protected readonly cycleTheme = cycleTheme;

  constructor() {
    this.player.load();
  }

  /** Re-fetches player data (cheap thanks to `since`) and revalidates cached game data. */
  protected refresh(): void {
    this.player.refresh();
    this.roster.refresh();
    this.farming.refresh();
    this.inventory.refresh();
    this.teams.refresh();
    this.squads.refresh();
  }

  protected setLang(value: Lang): void {
    void setLang(value);
  }

  protected login(): void {
    void this.auth.login(this.router.url);
  }

  protected async logout(): Promise<void> {
    await this.auth.logout();
    // Full reload so stores loaded for this session are discarded.
    this.document.location.assign('/login');
  }
}
