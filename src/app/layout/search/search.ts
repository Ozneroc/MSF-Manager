import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { Route, Router } from '@angular/router';
import { lang, locale, t, translated } from '../../core/i18n/i18n';
import { TPipe } from '../../core/i18n/t.pipe';
import { TeamTab } from '../../core/models';
import { EVENT_TYPE_LABELS, eventGroup } from '../../core/state/event.utils';
import { INVENTORY_LABELS } from '../../core/state/inventory';
import { InventoryStore } from '../../core/state/inventory.store';
import { MetaStore } from '../../core/state/meta.store';
import { PlayerStore } from '../../core/state/player.store';
import { RosterStore } from '../../core/state/roster.store';
import { SearchEntry, SearchGroup, SearchKind, searchEntries } from '../../core/state/search';
import { Icon } from '../../shared/ui/icon';

const KIND_LABELS: Record<SearchKind, string> = translated({
  page: 'Pagine',
  character: 'Personaggi',
  team: 'Team',
  item: 'Oggetti',
  event: 'Eventi',
});

const MODE_LABELS: Record<TeamTab, string> = translated({
  arena: 'Arena',
  war: 'Guerra',
  raids: 'Raid',
  blitz: 'Blitz',
  tower: 'Torre',
  crucible: 'Crucible',
  roster: 'Roster',
});

/** Sections with sub-pages, named as in the masthead. */
const SECTION_LABELS: Record<string, string> = translated({
  today: 'Oggi',
  roster: 'Roster',
  squads: 'Squadre',
  farming: 'Sviluppo',
});

/** Tabs of the meta teams page a team result can open. */
const TEAM_TABS: TeamTab[] = ['arena', 'war', 'raids', 'blitz', 'tower', 'crucible'];

/** Extra words that find a page (both languages: the search runs on any typed text). */
const PAGE_KEYWORDS: Record<string, string[]> = {
  '/today': ['home', 'dashboard', 'oggi', 'today', 'riepilogo'],
  '/today/todo': ['to do', 'compiti', 'tasks'],
  '/roster': ['personaggi', 'characters'],
  '/roster/favorites': ['favourites', 'favorites', 'livello', 'level', 'xp'],
  '/today/events': ['events', 'calendario', 'calendar'],
  '/squads': ['squad', 'assistant'],
  '/squads/war': ['war', 'alliance war', 'difesa', 'defense'],
  '/squads/meta': ['meta', 'teams'],
  '/farming': ['farm', 'obiettivi', 'goals', 'shards', 'frammenti'],
  '/farming/inventory': ['inventory', 'valute', 'currencies', 'oggetti', 'items', 'gear'],
  '/farming/key': ['key characters'],
  '/farming/unlock': ['unlock', 'bloccati', 'locked'],
  '/roster/analysis': ['analysis', 'iso', 'potenziale', 'potential'],
  '/modes': ['requirements', 'dd', 'dark dimension', 'raid', 'torre', 'tower'],
  '/roster/charts': ['charts', 'andamento', 'progress', 'history'],
};

const TITLE_SUFFIX = ' · MSF Assistant';

/** Pages with a title under the shell, read from the router so new pages are found too. */
function pagesOf(routes: readonly Route[], base = ''): { path: string; title: string }[] {
  return routes.flatMap((route) => {
    if (route.redirectTo || route.path === '**' || route.path?.includes(':')) return [];
    const path = route.path ? `${base}/${route.path}` : base;
    const own =
      typeof route.title === 'string'
        ? [{ path: path || '/', title: route.title.replace(TITLE_SUFFIX, '') }]
        : [];
    return [...own, ...pagesOf(route.children ?? [], path)];
  });
}

/**
 * Global search over pages, characters, teams, items and events. Loaded on first use by
 * `SearchButton`, which calls `open()`.
 */
@Component({
  selector: 'app-search',
  imports: [TPipe, Icon],
  templateUrl: './search.html',
  styleUrl: './search.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Search {
  private readonly router = inject(Router);
  private readonly roster = inject(RosterStore);
  private readonly inventory = inject(InventoryStore);
  private readonly player = inject(PlayerStore);
  private readonly meta = inject(MetaStore);

  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  private readonly input = viewChild.required<ElementRef<HTMLInputElement>>('input');

  protected readonly query = signal('');
  protected readonly active = signal(0);
  protected readonly kindLabels = KIND_LABELS;

  private readonly pages = computed<SearchEntry[]>(() => {
    lang();
    const shell = this.router.config.find((r) => r.path === '' && r.children);
    return pagesOf(shell?.children ?? []).map(({ path, title }) => {
      const section = SECTION_LABELS[path.split('/')[1]];
      return {
        kind: 'page',
        id: path,
        title: t(title),
        detail: section && path.split('/').length > 2 ? section : undefined,
        keywords: PAGE_KEYWORDS[path],
        link: path,
      };
    });
  });

  private readonly entries = computed<SearchEntry[]>(() => {
    lang();
    const characters: SearchEntry[] = this.roster.entries().map((e) => ({
      kind: 'character',
      id: e.id,
      title: e.name,
      detail: e.unlocked
        ? t('G{gear} · liv. {level}', { gear: e.gearTier, level: e.level })
        : t('Da sbloccare'),
      image: e.portrait,
      keywords: e.traits.map((x) => x.name ?? x.id),
      link: `/roster/${e.id}`,
      weight: e.power,
    }));
    const teams: SearchEntry[] = this.meta.known().map((team) => ({
      kind: 'team',
      id: team.name,
      title: team.name,
      detail: team.modes.map((m) => MODE_LABELS[m]).join(' · '),
      keywords: (team.members ?? []).flatMap((m) => m.split('|')),
      link: '/squads/meta',
      query: { tab: team.modes.find((m) => TEAM_TABS.includes(m)) ?? 'arena' },
      weight: team.strength,
    }));
    const items: SearchEntry[] = this.inventory
      .items()
      .filter((x) => x.name)
      .map((x) => ({
        kind: 'item',
        id: x.id,
        title: x.name!,
        detail: `${INVENTORY_LABELS[x.type]} · ${x.quantity.toLocaleString(locale())}`,
        image: x.icon,
        link: '/farming/inventory',
        query: { item: x.id },
        weight: x.quantity,
      }));
    const events: SearchEntry[] = this.player.allEvents().map((e) => ({
      kind: 'event',
      id: e.id,
      title: e.name ?? e.id,
      detail: [EVENT_TYPE_LABELS[e.type], e.subName].filter(Boolean).join(' · '),
      image: e.cardArt,
      link: '/today/events',
      query: { tipo: eventGroup(e.type) },
      weight: e.endTime,
    }));
    return [...this.pages(), ...characters, ...teams, ...items, ...events];
  });

  /** With no query, every page: the search doubles as quick navigation. */
  protected readonly groups = computed<SearchGroup[]>(() =>
    this.query().trim()
      ? searchEntries(this.entries(), this.query())
      : [{ kind: 'page', entries: this.pages() }],
  );

  protected readonly flat = computed(() => this.groups().flatMap((g) => g.entries));

  protected optionId(entry: SearchEntry): string {
    return `search-${entry.kind}-${entry.id}`.replace(/[^\w-]/g, '_');
  }

  protected activeId(): string | null {
    const entry = this.flat()[this.active()];
    return entry ? this.optionId(entry) : null;
  }

  open(): void {
    const dialog = this.dialog().nativeElement;
    if (dialog.open) return;
    this.roster.load();
    this.inventory.load();
    this.query.set('');
    this.active.set(0);
    dialog.showModal();
    this.input().nativeElement.focus();
  }

  protected close(): void {
    this.dialog().nativeElement.close();
  }

  protected onInput(value: string): void {
    this.query.set(value);
    this.active.set(0);
  }

  protected onKey(event: KeyboardEvent): void {
    const count = this.flat().length;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (!count) return;
      const step = event.key === 'ArrowDown' ? 1 : -1;
      this.active.set((this.active() + step + count) % count);
      this.scrollActive();
    } else if (event.key === 'Enter') {
      event.preventDefault();
      const entry = this.flat()[this.active()];
      if (entry) this.go(entry);
    }
  }

  protected go(entry: SearchEntry): void {
    this.close();
    void this.router.navigate([entry.link], { queryParams: entry.query });
  }

  protected hover(entry: SearchEntry): void {
    this.active.set(this.flat().indexOf(entry));
  }

  /** Closes on a click on the backdrop (the dialog element itself, outside the sheet). */
  protected onDialogClick(event: MouseEvent): void {
    if (event.target === this.dialog().nativeElement) this.close();
  }

  private scrollActive(): void {
    const id = this.activeId();
    if (!id) return;
    queueMicrotask(() =>
      this.dialog().nativeElement.querySelector(`#${id}`)?.scrollIntoView({ block: 'nearest' }),
    );
  }
}
