import { Routes } from '@angular/router';
import { MainLayoutComponent } from './layout/main-layout.component';

export const routes: Routes = [
  {
    path: '',
    component: MainLayoutComponent,
    children: [
      { path: '', redirectTo: 'chat', pathMatch: 'full' },
      {
        path: 'chat',
        loadComponent: () => import('./features/chat/chat-page.component').then(m => m.ChatPageComponent)
      },
      {
        path: 'teams',
        loadComponent: () => import('./features/teams/teams-page.component').then(m => m.TeamsPageComponent)
      },
      {
        path: 'calendar',
        loadComponent: () => import('./features/calendar/calendar-page.component').then(m => m.CalendarPageComponent)
      },
      {
        path: 'apps',
        loadComponent: () => import('./features/apps/apps-page.component').then(m => m.AppsPageComponent)
      },
      {
        path: 'genie',
        loadComponent: () => import('./features/genie/genie-page.component').then(m => m.GeniePageComponent)
      },
      {
        path: 'integrations',
        loadComponent: () => import('./features/integrations/integrations-page.component').then(m => m.IntegrationsPageComponent)
      },
      { path: '**', redirectTo: 'chat' }
    ]
  }
];
// Trigger rebuild

