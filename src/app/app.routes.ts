import { Routes } from '@angular/router';
import { sessionGuard } from './core/auth/session.guard';
import { Shell } from './layout/shell/shell';

export const routes: Routes = [
  {
    path: 'login',
    title: 'Accesso · MSF Assistant',
    loadComponent: () => import('./features/login/login').then((m) => m.Login),
  },
  {
    // OAuth2 redirect registered in the MSF Developer Portal.
    path: 'auth/callback',
    title: 'Accesso · MSF Assistant',
    loadComponent: () =>
      import('./features/auth-callback/auth-callback').then((m) => m.AuthCallback),
  },
  {
    path: '',
    component: Shell,
    canActivate: [sessionGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'today' },
      {
        // Oggi: what to do now, the open tasks and the events.
        path: 'today',
        loadComponent: () => import('./layout/section/section').then((m) => m.Section),
        data: {
          tabs: [
            { path: '/today', label: 'Bacheca' },
            { path: '/today/todo', label: 'Da fare' },
            { path: '/today/events', label: 'Eventi' },
          ],
        },
        children: [
          {
            path: '',
            title: 'Bacheca · MSF Assistant',
            loadComponent: () => import('./features/dashboard/dashboard').then((m) => m.Dashboard),
          },
          {
            path: 'todo',
            title: 'Da fare · MSF Assistant',
            loadComponent: () => import('./features/todo/todo').then((m) => m.Todo),
          },
          {
            path: 'events',
            title: 'Eventi · MSF Assistant',
            loadComponent: () => import('./features/events/events').then((m) => m.Events),
          },
        ],
      },
      {
        // Roster: the characters, the favourites, the charts and the roster analysis.
        path: 'roster',
        loadComponent: () => import('./layout/section/section').then((m) => m.Section),
        data: {
          tabs: [
            { path: '/roster', label: 'Personaggi' },
            { path: '/roster/favorites', label: 'Preferiti' },
            { path: '/roster/charts', label: 'Grafici' },
            { path: '/roster/analysis', label: 'Analisi' },
          ],
        },
        children: [
          {
            path: '',
            title: 'Roster · MSF Assistant',
            loadComponent: () => import('./features/roster/roster').then((m) => m.Roster),
          },
          {
            path: 'favorites',
            title: 'Preferiti · MSF Assistant',
            loadComponent: () => import('./features/favorites/favorites').then((m) => m.Favorites),
          },
          {
            path: 'charts',
            title: 'Grafici · MSF Assistant',
            loadComponent: () => import('./features/charts/charts').then((m) => m.Charts),
          },
          {
            path: 'analysis',
            title: 'Analisi · MSF Assistant',
            loadComponent: () => import('./features/analysis/analysis').then((m) => m.Analysis),
          },
        ],
      },
      {
        // Outside the Roster section: a character page has no tabs.
        path: 'roster/:id',
        title: 'Personaggio · MSF Assistant',
        loadComponent: () =>
          import('./features/character-detail/character-detail').then((m) => m.CharacterDetail),
      },
      {
        // Squadre: the squad assistant, War against the roster, the roster's teams and the meta teams.
        path: 'squads',
        loadComponent: () => import('./layout/section/section').then((m) => m.Section),
        data: {
          tabs: [
            { path: '/squads', label: 'Assistente' },
            { path: '/squads/war', label: 'Guerra' },
            { path: '/squads/roster', label: 'Team dal roster' },
            { path: '/squads/meta', label: 'Team dalla meta' },
          ],
        },
        children: [
          {
            path: '',
            title: 'Squadre · MSF Assistant',
            loadComponent: () => import('./features/squads/squads').then((m) => m.Squads),
          },
          {
            path: 'war',
            title: 'Guerra · MSF Assistant',
            loadComponent: () => import('./features/squads/war/war').then((m) => m.War),
          },
          {
            path: 'roster',
            title: 'Team dal roster · MSF Assistant',
            loadComponent: () =>
              import('./features/squads/roster-teams/roster-teams').then((m) => m.RosterTeams),
          },
          {
            path: 'meta',
            title: 'Team dalla meta · MSF Assistant',
            loadComponent: () => import('./features/teams/teams').then((m) => m.Teams),
          },
        ],
      },
      {
        // Sviluppo: what to farm, the inventory, key characters and whom to unlock.
        path: 'farming',
        loadComponent: () => import('./layout/section/section').then((m) => m.Section),
        data: {
          tabs: [
            { path: '/farming', label: 'Farming' },
            { path: '/farming/key', label: 'Personaggi chiave' },
            { path: '/farming/unlock', label: 'Da sbloccare' },
            { path: '/farming/inventory', label: 'Inventario' },
          ],
        },
        children: [
          {
            path: '',
            title: 'Farming · MSF Assistant',
            loadComponent: () => import('./features/farming/farming').then((m) => m.Farming),
          },
          {
            path: 'key',
            title: 'Personaggi chiave · MSF Assistant',
            loadComponent: () =>
              import('./features/key-characters/key-characters').then((m) => m.KeyCharacters),
          },
          {
            path: 'inventory',
            title: 'Inventario · MSF Assistant',
            loadComponent: () => import('./features/inventory/inventory').then((m) => m.Inventory),
          },
          {
            path: 'unlock',
            title: 'Da sbloccare · MSF Assistant',
            loadComponent: () => import('./features/unlock/unlock').then((m) => m.Unlock),
          },
        ],
      },
      {
        // Modalità: mode requirements and the community's teams for them.
        path: 'modes',
        title: 'Modalità · MSF Assistant',
        loadComponent: () =>
          import('./features/requirements/requirements').then((m) => m.Requirements),
      },
      // Old addresses (bookmarks, earlier links).
      { path: 'dashboard', redirectTo: 'today' },
      { path: 'todo', redirectTo: 'today/todo' },
      { path: 'events', redirectTo: 'today/events' },
      { path: 'charts', redirectTo: 'roster/charts' },
      { path: 'farming/charts', redirectTo: 'roster/charts' },
      { path: 'farming/analysis', redirectTo: 'roster/analysis' },
      { path: 'analysis', redirectTo: 'roster/analysis' },
      { path: 'farming/requirements', redirectTo: 'modes' },
      { path: 'requirements', redirectTo: 'modes' },
      { path: 'inventory', redirectTo: 'farming/inventory' },
      { path: 'teams', redirectTo: 'squads/meta' },
      { path: 'key-characters', redirectTo: 'farming/key' },
      { path: '**', redirectTo: 'today' },
    ],
  },
];
