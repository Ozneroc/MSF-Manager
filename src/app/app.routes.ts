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
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      {
        path: 'dashboard',
        title: 'Bacheca · MSF Assistant',
        loadComponent: () => import('./features/dashboard/dashboard').then((m) => m.Dashboard),
      },
      {
        path: 'todo',
        title: 'Da fare · MSF Assistant',
        loadComponent: () => import('./features/todo/todo').then((m) => m.Todo),
      },
      {
        path: 'roster',
        title: 'Roster · MSF Assistant',
        loadComponent: () => import('./features/roster/roster').then((m) => m.Roster),
      },
      {
        path: 'roster/:id',
        title: 'Personaggio · MSF Assistant',
        loadComponent: () =>
          import('./features/character-detail/character-detail').then((m) => m.CharacterDetail),
      },
      {
        path: 'events',
        title: 'Eventi · MSF Assistant',
        loadComponent: () => import('./features/events/events').then((m) => m.Events),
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
        // Sviluppo: what to farm, key characters, the roster analysis and the mode requirements.
        path: 'farming',
        loadComponent: () => import('./layout/section/section').then((m) => m.Section),
        data: {
          tabs: [
            { path: '/farming', label: 'Farming' },
            { path: '/farming/inventory', label: 'Inventario' },
            { path: '/farming/key', label: 'Personaggi chiave' },
            { path: '/farming/unlock', label: 'Da sbloccare' },
            { path: '/farming/analysis', label: 'Analisi' },
            { path: '/farming/requirements', label: 'Requisiti' },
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
          {
            path: 'analysis',
            title: 'Analisi · MSF Assistant',
            loadComponent: () => import('./features/analysis/analysis').then((m) => m.Analysis),
          },
          {
            path: 'requirements',
            title: 'Requisiti · MSF Assistant',
            loadComponent: () =>
              import('./features/requirements/requirements').then((m) => m.Requirements),
          },
        ],
      },
      {
        path: 'charts',
        title: 'Grafici · MSF Assistant',
        loadComponent: () => import('./features/charts/charts').then((m) => m.Charts),
      },
      // Old addresses (bookmarks, earlier links).
      { path: 'farming/charts', redirectTo: 'charts' },
      { path: 'inventory', redirectTo: 'farming/inventory' },
      { path: 'teams', redirectTo: 'squads/meta' },
      { path: 'key-characters', redirectTo: 'farming/key' },
      { path: 'analysis', redirectTo: 'farming/analysis' },
      { path: '**', redirectTo: 'dashboard' },
    ],
  },
];
