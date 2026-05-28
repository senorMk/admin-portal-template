import { Routes } from '@angular/router';
import { authGuard } from './core/auth/auth.guard';
import { noAuthGuard } from './core/auth/no-auth.guard';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () =>
      import('./modules/landing/landing.component').then((m) => m.LandingComponent),
  },

  {
    path: '',
    canActivate: [noAuthGuard],
    loadChildren: () =>
      import('./modules/auth/auth.routes').then((m) => m.routes),
  },

  {
    path: 'app',
    canActivate: [authGuard],
    loadChildren: () =>
      import('./modules/secure/secure.routes').then((m) => m.routes),
  },

  { path: '**', redirectTo: '' },
];
